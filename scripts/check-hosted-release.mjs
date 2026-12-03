import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const input = process.argv.slice(2);
const value = (flag) => input[input.indexOf(flag) + 1];
if (!input.includes("--url") || !input.includes("--mode"))
  throw Error(
    "Use --url https://your-deployment --mode preview|public. Preview credentials come only from WESTCOSE_PREVIEW_USER/PASSWORD.",
  );
const url = new URL(value("--url")),
  mode = value("--mode");
if (
  url.protocol !== "https:" ||
  url.username ||
  url.password ||
  !["preview", "public"].includes(mode)
)
  throw Error("Use an HTTPS URL without credentials and preview/public mode.");
const base = url.origin;
const headers = {};
if (mode === "preview") {
  if (
    !process.env.WESTCOSE_PREVIEW_USER ||
    !process.env.WESTCOSE_PREVIEW_PASSWORD
  )
    throw Error("Preview credentials are missing from the environment.");
  headers.Authorization = `Basic ${Buffer.from(`${process.env.WESTCOSE_PREVIEW_USER}:${process.env.WESTCOSE_PREVIEW_PASSWORD}`).toString("base64")}`;
}
const checks = [];
async function get(path, auth = true) {
  return fetch(base + path, {
    headers: auth ? headers : {},
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
}
function check(name, passed) {
  checks.push({ name, passed });
}
const legacyMedia = JSON.parse(
  await fs.readFile("seo/legacy-media-manifest.json", "utf8"),
);
for (const media of legacyMedia) {
  if (mode === "preview")
    check(
      `${media.url} requires authentication`,
      (await get(media.url, false)).status === 401,
    );
  const response = await get(media.url);
  check(
    `${media.url} original image status/type`,
    response.status === 200 &&
      (response.headers.get("content-type") || "").includes("image/webp"),
  );
  check(
    `${media.url} unchanged bytes`,
    createHash("sha256")
      .update(Buffer.from(await response.arrayBuffer()))
      .digest("hex") === media.sha256,
  );
}
for (const path of [
  "/",
  "/portfolio/",
  "/start-a-project/",
  "/api/capabilities/",
]) {
  const anonymous = await get(path, false);
  if (mode === "preview")
    check(`Preview denies anonymous ${path}`, anonymous.status === 401);
  const response = mode === "preview" ? await get(path) : anonymous;
  check(`${path} returns 200`, response.status === 200);
  check(
    `${path} HSTS`,
    /max-age=\d+/.test(response.headers.get("strict-transport-security") || ""),
  );
  check(
    `${path} nosniff`,
    response.headers.get("x-content-type-options") === "nosniff",
  );
  if (mode === "preview")
    check(
      `${path} excluded from indexing`,
      /noindex/.test(response.headers.get("x-robots-tag") || ""),
    );
  else if (path !== "/api/capabilities/")
    check(
      `${path} permits indexing`,
      !/noindex/.test(response.headers.get("x-robots-tag") || ""),
    );
}
const sitemap = await get("/sitemap.xml");
const xml = await sitemap.text();
check(
  "Canonical sitemap returns XML",
  sitemap.status === 200 && xml.includes("<urlset"),
);
check(
  "Sitemap excludes preview paths",
  !xml.includes("/api/proof-") && !xml.includes("/preview/"),
);
if (mode === "public")
  check(
    "Sitemap includes approved portfolio",
    xml.includes("https://westcosedesigns.com/portfolio/"),
  );
const robots = await (await get("/robots.txt")).text();
check(
  "Robots agrees with deployment mode",
  mode === "preview"
    ? /Disallow: \/(?:\r?\n|$)/.test(robots)
    : !/Disallow: \/(?:\r?\n|$)/.test(robots),
);
if (mode === "public") {
  const migration = JSON.parse(
    await fs.readFile("seo/migration-map.json", "utf8"),
  );
  for (const entry of migration.entries.filter(
    (row) => row.decision !== "pending",
  )) {
    const response = await get(entry.old_url);
    check(
      `${entry.old_url} migration status`,
      response.status === entry.status,
    );
    if (entry.decision === "redirect")
      check(
        `${entry.old_url} final destination`,
        new URL(response.headers.get("location") || "/", base).href ===
          new URL(entry.destination, base).href,
      );
  }
  for (const origin of [
    "http://westcosedesigns.com",
    "https://www.westcosedesigns.com",
    "http://www.westcosedesigns.com",
  ]) {
    const response = await fetch(origin + "/work", {
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    check(
      `${origin}/work canonical redirect`,
      [301, 308].includes(response.status) &&
        response.headers.get("location") ===
          "https://westcosedesigns.com/portfolio/",
    );
  }
}
await fs.mkdir("output/release", { recursive: true });
await fs.writeFile(
  `output/release/hosted-${mode}.json`,
  JSON.stringify(
    { checkedAt: new Date().toISOString(), origin: base, mode, checks },
    null,
    2,
  ) + "\n",
);
console.log(
  `${checks.filter((check) => check.passed).length}/${checks.length} hosted checks passed. No deployment, configuration or delivery action was performed.`,
);
if (checks.some((check) => !check.passed)) process.exitCode = 1;
