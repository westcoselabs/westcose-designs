// Stills of the finished scene: what shows while it loads, and for anyone who has asked for less motion.
// Run from the repo root after changing road.js: node design/page-concepts/assets/web/drive/bake-poster.mjs
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const root = process.cwd(), out = "design/page-concepts/assets/web/drive/";
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", webp: "image/webp", woff2: "font/woff2", glb: "model/gltf-binary" };
const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split("?")[0])), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": types[q.url.split("?")[0].split(".").pop()] || "application/octet-stream" }); r.end(d); })).listen(0);
await new Promise(ok => server.once("listening", ok));
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [name, options] of [["wide", { viewport: { width: 1700, height: 900 } }], ["tall", { viewport: { width: 412, height: 720 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }]]) {
  const page = await (await browser.newContext(options)).newPage(); await page.goto(`http://localhost:${server.address().port}/design/page-concepts/web-design-d.html`);
  await page.waitForFunction(() => document.documentElement.dataset.drive === "loaded", null, { timeout: 60000 });
  for (const [shot, at] of [["start", 0], ["exit", 1]]) {
    const data = await page.evaluate(async at => { const d = window.__drive; d.jump(at ? d.exitAt + 50 : 0); await new Promise(r => setTimeout(r, 1500)); d.repaint(); return document.querySelector(".drive canvas").toDataURL("image/webp", .8); }, at);
    const bytes = Buffer.from(data.split(",")[1], "base64"); fs.writeFileSync(`${out}${shot}-${name}.webp`, bytes); console.log(shot, name, (bytes.length / 1024).toFixed(0) + " KB");
  }
}
await browser.close(); server.close();
