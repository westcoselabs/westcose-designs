import fs from "node:fs/promises";
const source = JSON.parse(
  await fs.readFile("seo/source-sitemaps-2026-11-13.json", "utf8"),
);
const paths = new Set(
  source.files
    .flatMap((file) => [file.url, ...file.locations])
    .map((url) => new URL(url).pathname),
);
const search = await fs.readFile(
  "docs/google-data/westcosedesigns.com-Performance-on-Search-2026-11-13/Pages.csv",
  "utf8",
);
for (const match of search.matchAll(/https:\/\/westcosedesigns\.com[^,\s"]*/g))
  paths.add(new URL(match[0]).pathname);
for (const path of [
  "/work/",
  "/contact/",
  "/wp-sitemap.xml",
  "/author/admin/",
  "/product/marlboro/",
  "/services/logo-design/",
  "/services/illustration/",
  "/services/web-interface/",
  "/professional-graphic-design-with-west-cose-designs/",
  "/creating-custom-illustration-designs-for-streetwear-brands-in-adobe-fresco/",
])
  paths.add(path);
const redirects = {
  "/work/": "/portfolio/",
  "/contact/": "/contact-us/",
  "/graphic-design-articles/": "/services/",
  "/category/graphic-design/": "/services/",
  "/category/illustrations/": "/illustration-design/",
  "/professional-graphic-design-with-west-cose-designs/": "/services/",
  "/creating-custom-illustration-designs-for-streetwear-brands-in-adobe-fresco/": "/illustration-design/",
  "/product/website-design/": "/website-design/",
  "/services/logo-design/": "/logo-design/",
  "/services/illustration/": "/illustration-design/",
  "/services/web-interface/": "/website-design/",
};
const preserve = new Set([
  "/",
  "/portfolio/",
  "/logo-design/",
  "/illustration-design/",
  "/website-design/",
  "/contact-us/",
  "/privacy-policy/",
  "/shop/",
]);
const gone = new Set([
  "/cart/",
  "/checkout/",
  "/my-account/",
  "/wishlist/",
  "/product/marlboro/",
]);
const missing = new Set(["/layout_tag/light/", "/author/admin/"]);
const entries = [...paths].sort().map((old_url) => {
  let decision = "pending",
    status = null,
    destination = null,
    reason =
      "Confirm returning/retired status and a relevant destination; do not infer from traffic.";
  if (preserve.has(old_url)) {
    decision = "preserve";
    status = 200;
    reason = "Preserved canonical URL in the owner-approved migration plan.";
  } else if (redirects[old_url] || /sitemap.*\.xml$/.test(old_url)) {
    decision = "redirect";
    status = 301;
    destination = redirects[old_url] || "/sitemap.xml";
    reason =
      "Equivalent destination in the migration plan, or canonical sitemap replacement.";
  } else if (gone.has(old_url)) {
    decision = "gone";
    status = 410;
    reason =
      "Retired checkout/account utility or explicitly excluded Marlboro product.";
  } else if (missing.has(old_url)) {
    decision = "not-found";
    status = 404;
    reason = "Unused theme/author archive.";
  } else if (old_url === "/return-policy/") {
    decision = "hold";
    status = 200;
    reason =
      "Preserve past-order support; no new return terms or policy promises.";
  } else if (old_url.startsWith("/wp-content/"))
    reason =
      "Verify image/download identity, source rights and historical links before preservation or equivalent redirect.";
  return {
    old_url,
    decision,
    status,
    destination,
    evidence:
      "seo/legacy-url-inventory.md; seo/source-sitemaps-2026-11-13.json; Search Console Pages.csv",
    verified_at: source.capturedAt,
    reason,
    ...(decision === "hold"
      ? {
          title: "Help with an earlier order",
          description:
            "The store on this website has closed. For help with an earlier WestCose order, contact the studio with your order reference. The studio can check the details and the terms that applied to your purchase.",
        }
      : {}),
  };
});
const file = "seo/migration-map.json";
try {
  await fs.access(file);
  throw Error(
    "Inventory already exists. Reconcile it manually; do not overwrite reviewed decisions.",
  );
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
await fs.writeFile(
  file,
  JSON.stringify(
    { version: 1, origin: "https://westcosedesigns.com", entries },
    null,
    2,
  ) + "\n",
);
console.log(
  `${entries.length} exact URL records; ${entries.filter((row) => row.decision === "pending").length} require decisions.`,
);
