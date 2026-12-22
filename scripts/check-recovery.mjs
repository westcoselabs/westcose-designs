import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { createHash } from "node:crypto";

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const { origin, entries } = read("seo/migration-map.json");
const root = process.argv[2] ?? "http://127.0.0.1:3406";
const base = new URL(root);
assert(
  !base.username && !base.password && base.pathname === "/" && !base.search,
);
assert(
  ["127.0.0.1", "localhost", "westcosedesigns.com"].includes(base.hostname) ||
    base.hostname.endsWith(".vercel.app"),
);
const isLive = base.origin === origin;
const selection = read("recovery/selection.json");
const expected = [
  "/",
  "/portfolio/",
  "/logo-design/",
  "/illustration-design/",
  "/services/",
  "/website-design/",
  "/privacy-policy/",
  "/contact-us/",
  "/shop/",
  ...selection.projects.map((p) => "/portfolio/" + p + "/"),
];
const urls = new Set(expected);
assert.equal(urls.size, 36);
const count = new Map();
const media = new Set();
const titles = new Set(),
  descriptions = new Set();
const problems = [];
const local = base.hostname === "127.0.0.1" || base.hostname === "localhost";
const get = async (path, method = "GET") => {
  const res = await fetch(new URL(path, base), {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  if ([401, 403].includes(res.status))
    throw Error(
      "Protected deployment. Use the Vercel team session for staging checks.",
    );
  return res;
};
async function batch(items, action) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: local ? 6 : 3 }, async () => {
      while (queue.length) {
        const item = queue.shift();
        try {
          await action(item);
        } catch (e) {
          problems.push(
            (item.old_url ?? item) + ": " + e.message.slice(0, 175),
          );
        }
      }
    }),
  );
}
const sitemap = await get("/sitemap.xml");
assert.equal(sitemap.status, 200);
assert.match(sitemap.headers.get("content-type") ?? "", /xml/i);
const xml = await sitemap.text();
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.equal(locs.length, 36);
assert.deepEqual(new Set(locs), new Set(expected.map((p) => origin + p)));
const robotResponse = await get("/robots.txt");
assert.equal(robotResponse.status, 200);
const robots = await robotResponse.text();
assert(
  robots.includes("Sitemap: " + origin + "/sitemap.xml") &&
    !/Disallow:\s*\//i.test(robots),
);
assert.equal(new Set(entries.map((row) => row.old_url)).size, entries.length);
await batch(entries, async (row) => {
  const res = await get(row.old_url);
  assert.equal(res.status, row.status);
  if (row.destination) {
    const dest = new URL(res.headers.get("location"), base);
    assert.equal(dest.pathname, row.destination);
    assert.equal(dest.host, base.host);
    assert(urls.has(dest.pathname) || dest.pathname === "/sitemap.xml");
  }
  count.set(row.status, (count.get(row.status) ?? 0) + 1);
  await res.body?.cancel();
});
for (const row of read("seo/legacy-media-manifest.json")) {
  const file = await get(row.url);
  assert.equal(
    createHash("sha256")
      .update(Buffer.from(await file.arrayBuffer()))
      .digest("hex"),
    row.sha256,
  );
}
await batch([...expected, "/return-policy/"], async (path) => {
  const res = await get(path);
  assert.equal(res.status, 200);
  const html = await res.text();
  const excluded = path === "/return-policy/";
  if (isLive)
    assert.equal(
      /noindex/i.test(res.headers.get("x-robots-tag") || ""),
      excluded,
    );
  assert.equal(
    /<meta name="robots" content="[^"]*noindex/.test(html),
    excluded,
  );
  assert.equal(
    html.match(/<h1\b/g)?.length,
    1,
    "one heading per standalone page",
  );
  // Keep local search copy in the visible eyebrow and protect the display copy.
  const eyebrow =
    path === "/portfolio/"
      ? "pf-kicker"
      : path.startsWith("/portfolio/")
        ? "brand-story__client"
        : "rc-label";
  assert.equal(
    html.match(/<h1\b[^>]*\bclass="([^"]+)"/)?.[1],
    eyebrow,
    "use the small eyebrow for the primary heading",
  );
  assert.equal(
    html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],
    origin + path,
  );
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert(
    title &&
      description &&
      !titles.has(title) &&
      !descriptions.has(description),
    "missing or duplicate title or description",
  );
  titles.add(title);
  descriptions.add(description);
  assert(
    !/\/api\/proof-|hello@westcosedesigns|Unverified|[A-Z]:\\\\Users/.test(
      html,
    ),
    "private content",
  );
  assert(
    html.includes("mailto:westcose.co@gmail.com") &&
      html.includes("sms:+16127417277") &&
      html.includes("tel:+16127417277"),
  );
  const scripts = [
    ...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
  ].map((m) => JSON.parse(m[1]));
  const types = scripts.map((s) => s["@type"]);
  assert(types.includes("Organization"));
  if (path !== "/") assert(types.includes("BreadcrumbList"));
  if (path.startsWith("/portfolio/") && path !== "/portfolio/")
    assert(types.includes("CreativeWork"));
  if (
    ["/logo-design/", "/website-design/", "/illustration-design/"].includes(
      path,
    )
  )
    assert(types.includes("Service"));
  for (const m of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    const url = new URL(m[1], base);
    if (!url.pathname.startsWith("/work-media/"))
      assert(
        urls.has(url.pathname) || url.pathname === "/return-policy/",
        "Unexpected internal link " + m[1],
      );
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g))
    assert(m[0].includes('alt="'), "missing alt attribute");
  for (const m of html.matchAll(
    /(?:src|srcSet)="(\/(?:experience|work-media|brand|wp-content)\/[^"]+)"/gi,
  ))
    media.add(m[1]);
  if (path === "/portfolio/")
    for (const slug of selection.projects)
      assert(
        html.includes('href="/portfolio/' + slug + '/"'),
        "orphan " + slug,
      );
});
for (const path of [
  "/unknown-retired-article/",
  "/portfolio/med-ed-angels/",
  "/portfolio/garces-high-school/",
  "/portfolio/mnt-surf-bear/",
  "/api/proof-media/mnt-golf.webp",
  "/cgi-sys/suspendedpage.cgi",
]) {
  const res = await get(path);
  assert.equal(res.status, 404, path);
  await res.body?.cancel();
}
const alias = await get("/work?service=logo-design");
assert.equal(alias.status, 301);
assert.equal(
  new URL(alias.headers.get("location"), base).href,
  base.origin + "/portfolio/?service=logo-design",
);
if (isLive) {
  for (const [path, target] of [
    ["/", "/"],
    ["/website-design/", "/website-design/"],
    ["/work?service=logo-design", "/portfolio/?service=logo-design"],
    ["/services/logo-design/", "/logo-design/"],
  ]) {
    const r = await fetch("https://www.westcosedesigns.com" + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    assert([301, 308].includes(r.status), "www redirect for " + path);
    assert.equal(r.headers.get("location"), origin + target);
    await r.body?.cancel();
  }
}
if (local) {
  // Simulate the external Host and scheme forwarded by the production edge.
  function atDomain(host, path, scheme = "https") {
    return new Promise((resolve, reject) => {
      http
        .get(
          new URL(path, base),
          { headers: { host, "x-forwarded-proto": scheme } },
          (r) => {
            r.resume();
            resolve(r);
          },
        )
        .on("error", reject);
    });
  }
  for (const path of [...expected, "/sitemap.xml", "/robots.txt"]) {
    const prod = await atDomain("westcosedesigns.com", path);
    assert.equal(prod.statusCode, 200, path);
    assert(!/noindex/.test(prod.headers["x-robots-tag"] ?? ""), path);
  }
  for (const [host, path, protocol, target] of [
    [
      "www.westcosedesigns.com",
      "/work?service=logo-design",
      "https",
      "/portfolio/?service=logo-design",
    ],
    [
      "www.westcosedesigns.com",
      "/website-design/",
      "https",
      "/website-design/",
    ],
    ["westcosedesigns.com", "/logo-design", "http", "/logo-design/"],
  ]) {
    const r = await atDomain(host, path, protocol);
    assert([301, 308].includes(r.statusCode));
    assert.equal(r.headers.location, origin + target);
  }
}
// Include video, alternate artwork and other lazy assets absent from HTML
// when a copy of the matching release is available for the live check.
if (local || (isLive && fs.existsSync("output/recovery/candidate.txt"))) {
  const dir = fs.readFileSync("output/recovery/candidate.txt", "utf8").trim();
  const files = fs.readdirSync(dir + "/public/work-media");
  assert.equal(files.length, selection.derivatives);
  for (const file of files) media.add("/work-media/" + file);
}
await batch(media, async (path) => {
  const r = await get(path, "HEAD");
  assert.equal(r.status, 200);
  assert(!/text\/html/.test(r.headers.get("content-type")));
});
console.log({
  base: base.origin,
  mapped: Object.fromEntries(count),
  sitemap: locs.length,
  uniqueTitles: titles.size,
  descriptions: descriptions.size,
  media: media.size,
  failures: problems.length,
});
if (problems.length) {
  console.error(problems.slice(0, 12));
  process.exitCode = 1;
}
