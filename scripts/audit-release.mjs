import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const output = "scrollcraft/builds/interiors/qa/phase7";
await fs.mkdir(output, { recursive: true });
const socket = net.createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
await new Promise((resolve) => socket.close(resolve));
const base = `http://127.0.0.1:${port}`;
const credentials = { username: "release-audit", password: "local-check-only" };
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      SITE_INDEXABLE: "0",
      WESTCOSE_INTERIOR_PUBLIC: "0",
      WESTCOSE_INTERIOR_PREVIEW: "1",
      WESTCOSE_PREVIEW_USER: credentials.username,
      WESTCOSE_PREVIEW_PASSWORD: credentials.password,
      WESTCOSE_ANALYTICS_ENABLED: "0",
    },
  },
);
let log = "";
child.stdout.on("data", (data) => {
  log += data;
});
child.stderr.on("data", (data) => {
  log += data;
});
let browser;
const results = [];
const requestedRoute = process.argv.includes("--route")
  ? process.argv[process.argv.indexOf("--route") + 1]
  : null;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null)
      throw Error(`Production audit server exited before startup: ${log}`);
    try {
      await fetch(base);
      ready = true;
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  if (!ready) throw Error(`Production audit server did not start: ${log}`);
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const samples = [
    "/",
    "/portfolio/",
    "/services/game-artwork/",
    "/portfolio/westcose-world/",
    "/portfolio/greenfield/",
    "/start-a-project/",
  ];
  if (requestedRoute && !samples.includes(requestedRoute))
    throw Error("Choose one of the configured audit routes.");
  for (const route of requestedRoute ? [requestedRoute] : samples) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
      httpCredentials: credentials,
    });
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send("Network.enable");
    await session.send("Network.setCacheDisabled", { cacheDisabled: true });
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.__releaseVitals = {
        lcp: null,
        cls: 0,
        longTasks: 0,
        longTaskDuration: 0,
        sessionStart: 0,
        lastShift: 0,
        sessionValue: 0,
      };
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) {
          window.__releaseVitals.lcp = item.startTime;
          window.__releaseVitals.lcpElement = item.element?.tagName;
          window.__releaseVitals.lcpUrl = item.url
            ? new URL(item.url).pathname
            : null;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) {
          if (item.hadRecentInput) continue;
          const v = window.__releaseVitals;
          if (
            item.startTime - v.lastShift > 1000 ||
            item.startTime - v.sessionStart > 5000
          ) {
            v.sessionStart = item.startTime;
            v.sessionValue = 0;
          }
          v.lastShift = item.startTime;
          v.sessionValue += item.value;
          v.cls = Math.max(v.cls, v.sessionValue);
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) {
          window.__releaseVitals.longTasks++;
          window.__releaseVitals.longTaskDuration += item.duration;
        }
      }).observe({ type: "longtask", buffered: true });
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(base + route, {
      waitUntil: "load",
      timeout: 60000,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2500);
    const metrics = await page.evaluate(() => ({
      ...window.__releaseVitals,
      transferBytes: performance
        .getEntriesByType("resource")
        .reduce((sum, item) => sum + item.transferSize, 0),
      scriptBytes: performance
        .getEntriesByType("resource")
        .filter((item) => item.initiatorType === "script")
        .reduce((sum, item) => sum + item.transferSize, 0),
      eagerMotion: performance
        .getEntriesByType("resource")
        .filter((item) => /pier-sign\.glb|world-reel\.mp4/.test(item.name))
        .map((item) => new URL(item.name).pathname),
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    // Measure first, then run axe so its analysis work cannot contaminate the timing sample.
    await session.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const accessibility = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    const item = {
      route,
      status: response.status(),
      metrics,
      errors,
      violations: accessibility.violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        targets: nodes.map((node) => node.target),
      })),
      targets: {
        lcp: metrics.lcp !== null && metrics.lcp <= 2500,
        cls: metrics.cls <= 0.1,
      },
    };
    results.push(item);
    await page.screenshot({
      path: `${output}/${route === "/" ? "home" : route.replaceAll("/", "-")}.png`,
    });
    console.log(
      `${route} LCP ${Math.round(metrics.lcp || 0)}ms; CLS ${metrics.cls.toFixed(3)}; axe ${item.violations.length}; overflow ${metrics.overflow}`,
    );
    await context.close();
  }
  const report = {
    checkedAt: new Date().toISOString(),
    conditions: {
      build: "optimized Next production, authenticated local preview",
      browser: "installed Chrome headless",
      browserVersion: browser.version(),
      viewport: "390x844",
      network:
        "1.6 Mbps down / 750 Kbps up / 150ms latency; cold browser cache",
      cpu: "4x slowdown",
      samplesPerRoute: 1,
      note: "Diagnostic lab samples, not field CWV/INP certification. No remote TLS/CDN or real-phone claims.",
    },
    results,
  };
  await fs.writeFile(
    `${output}/production-audit${requestedRoute ? "-" + requestedRoute.split("/").filter(Boolean).join("-") : ""}.json`,
    JSON.stringify(report, null, 2) + "\n",
  );
  if (
    results.some(
      (item) =>
        item.status !== 200 ||
        item.errors.length ||
        item.violations.length ||
        item.metrics.overflow ||
        item.metrics.eagerMotion.length ||
        !item.targets.lcp ||
        !item.targets.cls,
    )
  )
    process.exitCode = 1;
} finally {
  await browser?.close();
  if (child.exitCode === null) {
    const closed = once(child, "exit");
    child.kill();
    await closed;
  }
}
