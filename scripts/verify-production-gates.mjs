import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { encodeSignatureHeader } from "@sanity/webhook";

const result = [];
async function run(port, env, check) {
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
      env: {
        ...process.env,
        NODE_ENV: "production",
        SITE_INDEXABLE: "0",
        WESTCOSE_INTERIOR_PREVIEW: "0",
        WESTCOSE_INTERIOR_PUBLIC: "0",
        WESTCOSE_ANALYTICS_ENABLED: "0",
        VERCEL_ENV: "production",
        ...env,
      },
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let output = "";
  child.stdout.on("data", (data) => {
    output += data;
  });
  child.stderr.on("data", (data) => {
    output += data;
  });
  try {
    const base = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 100; i++) {
      if (child.exitCode !== null)
        throw new Error(`Production server exited before startup: ${output}`);
      try {
        await fetch(base);
        ready = true;
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }
    assert(ready, output);
    await check(base);
  } finally {
    if (child.exitCode === null) {
      const closed = new Promise((resolve) => child.once("exit", resolve));
      child.kill();
      await closed;
    }
  }
}
await run(3012, {}, async (base) => {
  for (const route of [
    "/portfolio/",
    "/portfolio/greenfield/",
    "/services/brand-identity/",
    "/api/proof-media/greenfield-seal.webp",
    "/api/proof-motion/pier-sign.glb",
    "/preview/?type=project&slug=greenfield",
    "/logo-design/",
    "/industries/education/",
    "/insights/building-a-school-identity-family/",
    "/capabilities/",
    "/capabilities/?format=print",
    "/api/capabilities/",
    "/api/proof-media/lafferty-hats.webp",
  ])
    assert.equal((await fetch(base + route)).status, 404, route);
  assert.equal((await fetch(base)).status, 200);
  result.push(
    "Production defaults: homepage available; proof routes, model and artwork return 404.",
  );
});
await run(
  3013,
  {
    WESTCOSE_INTERIOR_PREVIEW: "1",
    WESTCOSE_PREVIEW_USER: "test-review",
    WESTCOSE_PREVIEW_PASSWORD: "local-gate-test-only",
    SANITY_PREVIEW_SECRET: "local-editorial-test-secret-at-least-32-chars",
    SANITY_REVALIDATE_SECRET: "local-webhook-test-secret-at-least-32-chars",
    SANITY_PROJECT_ID: "testproject",
    SANITY_DATASET: "editorial",
  },
  async (base) => {
    for (const route of [
      "/",
      "/portfolio/",
      "/industries/education/",
      "/insights/",
      "/api/capabilities/",
      "/api/proof-media/greenfield-seal.webp",
      "/api/proof-motion/pier-sign.glb",
    ])
      assert.equal((await fetch(base + route)).status, 401, route);
    const headers = {
      Authorization: `Basic ${Buffer.from("test-review:local-gate-test-only").toString("base64")}`,
    };
    const response = await fetch(base + "/portfolio/", { headers });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.equal(
      response.headers.get("strict-transport-security"),
      "max-age=31536000",
    );
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.match(
      response.headers.get("content-security-policy"),
      /object-src 'none'/,
    );
    const html = await response.text();
    assert(!html.includes("iCloudDrive"));
    assert(!html.includes("sourceHash"));
    const image = await fetch(base + "/api/proof-media/greenfield-seal.webp", {
      headers,
    });
    assert.equal(image.status, 200);
    assert.match(image.headers.get("cache-control"), /private/);
    const skills = await fetch(base + "/capabilities/", { headers });
    assert.equal(skills.status, 200);
    assert.match(skills.headers.get("x-robots-tag"), /noindex/);
    const retiredDeck = await fetch(base + "/api/capabilities/", { headers });
    assert.equal(retiredDeck.status, 410);
    assert.match(retiredDeck.headers.get("cache-control"), /no-store/);
    assert.match(retiredDeck.headers.get("x-robots-tag"), /noindex/);
    assert.match(await retiredDeck.text(), /\/capabilities\//);
    const sitemap = await (
      await fetch(base + "/sitemap.xml", { headers })
    ).text();
    assert(!sitemap.includes("/portfolio/"));
    assert(!sitemap.includes("/industries/"));
    assert(!sitemap.includes("/insights/"));
    assert(!sitemap.includes("/capabilities/"));
    const migration = JSON.parse(
      await fs.readFile("seo/migration-map.json", "utf8"),
    );
    const legacyMedia = JSON.parse(
      await fs.readFile("seo/legacy-media-manifest.json", "utf8"),
    );
    for (const media of legacyMedia) {
      const anonymous = await fetch(base + media.url, { redirect: "manual" });
      assert.equal(anonymous.status, 401, `${media.url} preview access`);
      const response = await fetch(base + media.url, {
        headers,
        redirect: "manual",
      });
      assert.equal(response.status, 200, media.url);
      assert.match(response.headers.get("content-type") || "", /image\/webp/);
      assert.equal(
        createHash("sha256")
          .update(Buffer.from(await response.arrayBuffer()))
          .digest("hex"),
        media.sha256,
        `${media.url} unchanged bytes`,
      );
    }
    for (const entry of migration.entries.filter((row) =>
      ["redirect", "gone", "not-found", "hold"].includes(row.decision),
    )) {
      for (const route of new Set([
        entry.old_url,
        entry.old_url.replace(/\/$/, "") || "/",
      ])) {
        const migrated = await fetch(base + route, {
          headers,
          redirect: "manual",
        });
        if (entry.decision === "redirect") {
          assert.equal(migrated.status, entry.status, route);
          assert.equal(
            new URL(migrated.headers.get("location"), base).pathname,
            entry.destination,
            route,
          );
          const destination = await fetch(base + entry.destination, {
            headers,
            redirect: "manual",
          });
          assert.equal(
            destination.status,
            200,
            `${route} destination must resolve without another redirect`,
          );
        } else if (entry.decision === "hold" && !route.endsWith("/")) {
          assert.equal(migrated.status, 308, route);
        } else assert.equal(migrated.status, entry.status, route);
      }
    }
    const crossSite = await fetch(base + "/api/contact/", {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        Origin: "https://unrelated.example",
      },
      body: "{}",
    });
    assert.equal(crossSite.status, 403);
    const invalidOrigin = await fetch(base + "/api/cms/preview/", {
      method: "POST",
      headers,
      body: "type=project&slug=greenfield",
    });
    assert.equal(invalidOrigin.status, 403);
    const invalidSecret = await fetch(base + "/api/cms/preview/", {
      method: "POST",
      headers: { ...headers, Origin: base },
      body: "type=project&slug=greenfield&secret=incorrect",
    });
    assert.equal(invalidSecret.status, 401);
    const previewResponse = await fetch(base + "/api/cms/preview/", {
      method: "POST",
      redirect: "manual",
      headers: { ...headers, Origin: base },
      body: new URLSearchParams({
        type: "project",
        slug: "greenfield",
        secret: "local-editorial-test-secret-at-least-32-chars",
      }),
    });
    assert.equal(previewResponse.status, 303);
    assert.equal(
      new URL(previewResponse.headers.get("location")).pathname,
      "/portfolio/greenfield/",
    );
    assert.match(
      previewResponse.headers.get("set-cookie"),
      /westcose_editor_preview=/,
    );
    const payload = JSON.stringify({
      projectId: "testproject",
      dataset: "editorial",
      id: "project-greenfield",
      type: "project",
      beforeSlug: "former-name",
      afterSlug: "greenfield",
    });
    const webhook = await fetch(base + "/api/cms/revalidate/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "sanity-webhook-signature": await encodeSignatureHeader(
          payload,
          Date.now(),
          "local-webhook-test-secret-at-least-32-chars",
        ),
      },
      body: payload,
    });
    assert.equal(webhook.status, 200);
    const unsigned = await fetch(base + "/api/cms/revalidate/", {
      method: "POST",
      body: payload,
    });
    assert.equal(unsigned.status, 401);
    result.push(
      "Protected preview: authentication required for pages and media; authenticated preview works; private paths omitted; proofs excluded from sitemap.",
      "Editorial preview: same-origin POST and secret required, session cookie issued, target constrained. Signed CMS webhook accepted without Basic authentication; unsigned payload rejected.",
      "Release checks: security headers present; decided migration URLs and slash variants match; redirect destinations resolve directly; cross-site contact rejected.",
    );
  },
);
await fs.mkdir("scrollcraft/builds/interiors/qa", { recursive: true });
await fs.writeFile(
  "scrollcraft/builds/interiors/qa/production-gates.json",
  JSON.stringify(result, null, 2),
);
console.log(result.join("\n"));
