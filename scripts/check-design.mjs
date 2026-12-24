/** Read-only smoke test. Use the private local build, its protected deployment, or the actual domain. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const site = fs.readFileSync("output/recovery/design.txt", "utf8").trim();
const read = (name) => JSON.parse(fs.readFileSync(name, "utf8"));
const { paths, files } = read(path.join(site, "..", "manifest.json"));
const { origin, entries } = read("seo/migration-map.json");
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3419").origin;
const isPublic = base === origin;
const cloud =
  /^https:\/\/westcose-designs-[a-z0-9]{9}-westcoselabs\.vercel\.app$/.test(
    base,
  );
const local = /^http:\/\/127\.0\.0\.1:\d+$/.test(base);
assert(cloud || local || isPublic);
const staged = process.argv.includes("--staged-production");
assert(
  !staged || cloud,
  "Staging checks require this project’s protected deployment URL",
);
const rehearsal = process.argv.includes("--local-production");
assert(!rehearsal || local, "A local rehearsal must stay on loopback");
const productionBuild = staged || isPublic || rehearsal;
const headers = {};
if (!isPublic && !rehearsal) {
  const {
    WESTCOSE_PREVIEW_USER: user,
    WESTCOSE_PREVIEW_PASSWORD: password,
    VERCEL_OIDC_TOKEN: token,
  } = process.env;
  if (!staged) {
    assert(user && password);
    headers.authorization =
      "Basic " + Buffer.from(user + ":" + password).toString("base64");
  }
  if (cloud) {
    const automation = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    assert(token || automation);
    if (automation) headers["x-vercel-protection-bypass"] = automation;
    else headers["x-vercel-trusted-oidc-idp-token"] = token;
  }
}
const get = (p, method = "GET") => {
  const url = new URL(p, base);
  assert.equal(url.origin, base);
  return fetch(url, {
    headers,
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
  });
};
const issues = [],
  titles = new Set(),
  descriptions = new Set(),
  media = new Set(),
  incoming = new Set(),
  outgoing = new Map(),
  external = new Set(),
  summaries = [];
const failures = (p, reason) => issues.push(p + " " + reason);
const batch = async (items, action) => {
  const q = [...items];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (q.length) {
        const item = q.shift();
        try {
          await action(item);
        } catch (e) {
          failures(item.old_url ?? item, e.message.slice(0, 170));
        }
      }
    }),
  );
};
if (!isPublic && !rehearsal) {
  const r = await fetch(base + "/portfolio/", { redirect: "manual" });
  assert(cloud ? [302, 401, 403].includes(r.status) : r.status === 401);
  await r.body?.cancel();
}
const sitemap = await get("/sitemap.xml");
assert.equal(sitemap.status, 200);
const xml = await sitemap.text();
const links = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
assert.equal(links.length, new Set(links).size, "Duplicate sitemap locations");
assert.deepEqual(
  new Set(links),
  new Set((productionBuild ? paths : ["/"]).map((p) => origin + p)),
);
const robotsResponse = await get("/robots.txt");
assert.equal(robotsResponse.status, 200);
const robots = await robotsResponse.text();
assert(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
assert.equal(/Disallow: \/(?:\r?\n|$)/.test(robots), !productionBuild);
await batch(paths, async (p) => {
  const res = await get(p);
  assert.equal(res.status, 200);
  const html = await res.text();
  if (p === "/") {
    // The homepage is generated at build time. Runtime-only flags can leave
    // visitors with the single-page fallback even when all routes return 200.
    for (const target of ["/shop/", "/website-design/", "/portfolio/", "/contact-us/", "/start-a-project/"]) {
      assert(html.includes('href="' + target + '"'), "missing homepage link " + target);
    }
  }
  assert.equal(
    (res.headers.get("x-robots-tag") ?? "").includes("noindex"),
    !isPublic,
  );
  if (productionBuild)
    assert(!/<meta name="robots" content="[^"]*noindex/.test(html));
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!title || titles.has(title)) failures(p, "title missing or duplicated");
  if (!desc || descriptions.has(desc))
    failures(p, "description missing or duplicated");
  titles.add(title);
  descriptions.add(desc);
  assert.equal(
    html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],
    origin + p,
  );
  const h1 = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
  assert.equal(h1.length, 1, "one H1 per page");
  const heading = h1[0][1].replace(/<[^>]+>/g, "").trim();
  assert(heading.length > 2);
  const schema = [
    ...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
  ].map((m) => JSON.parse(m[1])["@type"]);
  if (!schema.includes("Organization")) failures(p, "missing Organization");
  if (p !== "/" && !schema.includes("BreadcrumbList"))
    failures(p, "missing breadcrumbs");
  if (/^\/portfolio\/.+/.test(p) && !schema.includes("CreativeWork"))
    failures(p, "missing CreativeWork");
  if (
    (/^\/services\/.+/.test(p) ||
      ["/website-design/", "/illustration-design/", "/logo-design/"].includes(
        p,
      )) &&
    !schema.includes("Service")
  )
    failures(p, "missing Service");
  if (/\/api\/proof-|hello@westcosedesigns|[\w-]+:\\\\Users/.test(html))
    failures(p, "private reference");
  for (const value of [
    "mailto:westcose.co@gmail.com",
    "tel:+16127417277",
    "sms:+16127417277",
  ])
    if (!html.includes(value)) failures(p, "missing " + value.split(":")[0]);
  const destinations = new Set();
  outgoing.set(p, destinations);
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const url = new URL(m[1], origin + p);
    if (!url.href.startsWith("https://") && !m[1].startsWith("/")) continue;
    if (url.origin !== origin) {
      external.add(url.origin + url.pathname);
      continue;
    }
    incoming.add(url.pathname);
    if (paths.includes(url.pathname)) destinations.add(url.pathname);
    if (
      !paths.includes(url.pathname) &&
      url.pathname !== "/return-policy/" &&
      !files["public" + url.pathname]
    )
      failures(p, "unknown link " + url.pathname);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g))
    if (!m[0].includes('alt="')) failures(p, "missing alt");
  for (const m of html.matchAll(
    /(?:src|srcSet|poster)="(\/(?:design-media|work-media|experience|brand|wp-content|website-design\/media)\/[^" ]+)"/gi,
  ))
    media.add(m[1]);
  summaries.push({
    p,
    title,
    description: desc,
    heading,
    schema,
    htmlBytes: Buffer.byteLength(html),
  });
});
await batch(entries, async (row) => {
  const res = await get(row.old_url);
  assert.equal(res.status, row.status);
  if (row.destination)
    assert.equal(
      new URL(res.headers.get("location"), base).href,
      base + row.destination,
    );
  await res.body?.cancel();
});
await batch(
  entries.filter((row) => row.status === 301),
  async (row) => {
    const query = "?utm_source=release-check";
    const short = row.old_url.replace(/\/$/, "");
    const res = await get(short + query);
    assert.equal(res.status, 301);
    assert.equal(
      new URL(res.headers.get("location"), base).href,
      base + row.destination.replace(/(?=#|$)/, query),
    );
    await res.body?.cancel();
  },
);
const scope = read("content/launch-scope.json");
const excluded = [...scope.deferredProjects, ...scope.excludedProjects].map(
  (slug) => "/portfolio/" + slug + "/",
);
for (const p of [
  ...excluded,
  "/cgi-sys/suspendedpage.cgi",
  "/preview/",
  "/api/proof-media/mnt-golf.webp",
  "/api/proof-motion/pier-sign.glb",
]) {
  const r = await get(p);
  if (r.status !== 404) failures(p, "unexpected " + r.status);
  await r.body?.cancel();
}
if (local || process.argv.includes("--all-media"))
  for (const f of Object.keys(files))
    if (/^public\/(work-media|design-media)\//.test(f)) media.add(f.slice(6));
await batch(media, async (p) => {
  const r = await get(p, "HEAD");
  if (
    r.status !== 200 ||
    /text\/html/.test(r.headers.get("content-type") ?? "")
  )
    failures(p, "asset status " + r.status);
});
// A group of pages can link to one another without any path from the homepage.
const reachable = new Set(["/"]);
for (const source of reachable)
  for (const target of outgoing.get(source) ?? []) reachable.add(target);
const orphans = paths.filter((p) => !reachable.has(p));
const results = {
  base,
  pages: summaries.length,
  links: incoming.size,
  mapped: entries.length,
  media: media.size,
  titles: titles.size,
  descriptions: descriptions.size,
  reachable: reachable.size,
  orphans,
  failures: issues.length,
};
fs.writeFileSync(
  path.join(
    site,
    "..",
    rehearsal
      ? "simulation-check.json"
      : isPublic
        ? "public-check.json"
        : staged
          ? "staged-check.json"
          : cloud
            ? "hosted-check.json"
            : "local-check.json",
  ),
  JSON.stringify(
    { results, issues, summaries, external: [...external] },
    null,
    2,
  ),
);
console.log(results, issues.slice(0, 15));
if (issues.length || orphans.length) process.exitCode = 1;
