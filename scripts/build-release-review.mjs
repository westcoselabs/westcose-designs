import fs from "node:fs/promises";
import crypto from "node:crypto";

// A read-only decision packet. Publication, migration and operational approvals
// continue to live in their original versioned files, never in generated reports.
const sourceFiles = [
  "seo/migration-map.json",
  "seo/legacy-media-manifest.json",
  "seo/commerce-retirement-2026-11-13.md",
  "content/editorial-fixtures.json",
  "content/phase5-projects.json",
  "content/phase5-services.json",
  "content/editorial-pages.json",
  "content/publication-review.json",
  "content/launch-scope.json",
  "content/portfolio-curation.json",
  "content/proof-media-manifest.json",
  "content/proof-motion-manifest.json",
  "content/capabilities.json",
  "content/capabilities-pdf-manifest.json",
  "content/release-approval.json",
  "lib/interior/routes.ts",
  "scripts/build-release-review.mjs",
  "docs/google-data/westcosedesigns.com-Performance-on-Search-2026-11-13/Pages.csv",
  "docs/google-data/westcosedesigns.com-Performance-on-Search-2026-11-13/Filters.csv",
];
const sources = new Map(
  await Promise.all(
    sourceFiles.map(async (file) => [file, await fs.readFile(file, "utf8")]),
  ),
);
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const sourceHashes = Object.fromEntries(
  [...sources].map(([file, raw]) => [file, hash(raw)]),
);
const output = "output/release";
if (process.argv.includes("--check")) {
  const packet = JSON.parse(
    await fs.readFile(`${output}/review-packet.json`, "utf8"),
  );
  if (JSON.stringify(packet.sourceHashes) !== JSON.stringify(sourceHashes))
    throw Error(
      "Review packet is stale. Run npm run release:review before reviewing decisions.",
    );
  for (const [file, expected] of Object.entries(packet.reportHashes))
    if (hash(await fs.readFile(`${output}/${file}`, "utf8")) !== expected)
      throw Error(
        `Generated report changed: ${file}. Keep owner answers separately, then regenerate.`,
      );
  console.log(
    "Review packet matches the current content, migration map and review tooling.",
  );
  process.exit(0);
}
const json = (file) => JSON.parse(sources.get(file));

// CSV quoting is parsed deliberately: a quoted comma must not shift metrics.
function csv(raw) {
  const rows = [];
  let row = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (char === '"') {
      if (quoted && raw[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (char === "," || char === "\n")) {
      row.push(cell.replace(/\r$/, ""));
      cell = "";
      if (char === "\n") {
        rows.push(row);
        row = [];
      }
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell.replace(/\r$/, ""));
    rows.push(row);
  }
  if (quoted) throw Error("Unterminated quoted CSV field.");
  return rows;
}
const csvFile = sourceFiles.find((file) => file.endsWith("/Pages.csv"));
const [header, ...searchRows] = csv(sources.get(csvFile));
if (header.slice(0, 3).join(",") !== "Top pages,Clicks,Impressions")
  throw Error(
    "Unexpected Search Console columns; review the export before grouping.",
  );
const metrics = new Map();
for (const [url, clickText, impressionText] of searchRows) {
  const parsed = new URL(url);
  if (
    !["westcosedesigns.com", "www.westcosedesigns.com"].includes(
      parsed.hostname,
    )
  )
    throw Error("Unexpected Search Console origin.");
  const clicks = Number(clickText),
    impressions = Number(impressionText);
  if (!Number.isFinite(clicks) || !Number.isFinite(impressions))
    throw Error("Invalid search metrics.");
  const current = metrics.get(parsed.pathname) || {
    clicks: 0,
    impressions: 0,
    observedUrls: [],
  };
  current.clicks += clicks;
  current.impressions += impressions;
  current.observedUrls.push(url);
  metrics.set(parsed.pathname, current);
}
const migration = json("seo/migration-map.json");
const pending = migration.entries.filter(
  (entry) => entry.decision === "pending",
);
let groups = [
  {
    id: "priority-products",
    title: "Products with stronger observed search activity",
    proposal:
      "Decide these first. If returning, keep a useful product-specific page during the shop gap; if permanently retired, record 410. A new-store redirect needs an actual equivalent destination.",
    match: (url, metric) =>
      url.startsWith("/product/") &&
      metric &&
      (metric.clicks > 0 || metric.impressions >= 100),
  },
  {
    id: "other-products",
    title: "Other named products",
    proposal:
      "Name the returning products and permanent retirements. Missing rows in this export do not establish zero traffic, backlinks or customer value.",
    match: (url) => url.startsWith("/product/"),
  },
  {
    id: "collections",
    title: "Dated and named collections",
    proposal:
      "Confirm which collections remain useful archives or will return. Keep their own identity and useful copy; do not redirect every collection to the generic shop page.",
    match: (url) =>
      url.startsWith("/product-category/t-shirts/") &&
      url !== "/product-category/t-shirts/",
  },
  {
    id: "stock-filters",
    title: "Old stock-status filters",
    proposal:
      "Candidate for retirement if the replacement shop will not retain these old filters. Confirm that intent and review target-link evidence before recording removal.",
    match: (url) =>
      [
        "/product-category/in-stock/",
        "/product-category/out-of-stock/",
      ].includes(url),
  },
  {
    id: "departments",
    title: "Shop departments and landing pages",
    proposal:
      "Confirm returning departments and whether each old landing/category URL represents the same page. Only a verified equivalent gets a direct redirect; otherwise prepare useful department-specific copy.",
    match: (url) =>
      ["/hats/", "/tees/"].includes(url) ||
      url.startsWith("/product-category/"),
  },
  {
    id: "tags",
    title: "Legacy tag archives",
    proposal:
      "Decide whether tag browsing returns. Candidate for retirement where it does not; consolidate only to a genuinely equivalent collection. Existing robots blocks and absent export rows do not establish no link value.",
    match: (url) => url.startsWith("/product-tag/"),
  },
  {
    id: "uploads",
    title: "Observed old image URLs",
    proposal:
      "Find the original files and confirm their identity/rights. Prefer preserving the same asset at its existing URL, or a direct redirect to the same image at a stable new URL. Web-search figures do not measure Image search.",
    match: (url) => url.startsWith("/wp-content/uploads/"),
  },
].map((group) => ({ ...group, items: [] }));
for (const entry of pending) {
  const metric = metrics.get(entry.old_url) || null;
  const group = groups.find((candidate) =>
    candidate.match(entry.old_url, metric),
  );
  if (!group) throw Error(`Unclassified migration decision: ${entry.old_url}`);
  group.items.push({ ...entry, search: metric });
}
for (const group of groups) {
  delete group.match;
  group.items.sort(
    (a, b) =>
      (b.search?.clicks || 0) - (a.search?.clicks || 0) ||
      (b.search?.impressions || 0) - (a.search?.impressions || 0) ||
      a.old_url.localeCompare(b.old_url),
  );
}
groups = groups.filter((group) => group.items.length > 0);
const groupedUrls = groups.flatMap((group) =>
  group.items.map((item) => item.old_url),
);
if (new Set(groupedUrls).size !== pending.length)
  throw Error("Migration decisions must appear exactly once.");

const original = json("content/editorial-fixtures.json");
const projectReview = json("content/publication-review.json");
const launchScope = json("content/launch-scope.json");
if (
  JSON.stringify(projectReview.target) !== JSON.stringify(launchScope.projects)
)
  throw Error("Publication review and approved launch scope disagree.");
const retiredCommerce = migration.entries
  .filter(
    (entry) =>
      entry.decision === "gone" &&
      entry.evidence.includes("seo/commerce-retirement-2026-11-13.md"),
  )
  .map((entry) => ({ ...entry, search: metrics.get(entry.old_url) || null }));
const media = [
  ...json("content/proof-media-manifest.json"),
  ...json("content/proof-motion-manifest.json"),
];
const assets = new Map();
const documents = [];
const { serviceRoutes } = await import("../lib/interior/routes.ts");
const documentSets = [
  [
    "content/editorial-fixtures.json",
    [...original.projects, ...original.services],
  ],
  ["content/phase5-projects.json", json("content/phase5-projects.json")],
  ["content/phase5-services.json", json("content/phase5-services.json")],
  ["content/editorial-pages.json", json("content/editorial-pages.json")],
];
function walkAssets(value, pointer, document, collected) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((child, index) =>
      walkAssets(child, `${pointer}/${index}`, document, collected),
    );
    return;
  }
  if (typeof value.src === "string" && "approval" in value) {
    const files = [
      ...new Set([value.src, value.fullSrc, value.smallSrc].filter(Boolean)),
    ];
    const records = files.map((src) => {
      const match = /^\/api\/proof-(media|motion)\/([^/]+)$/.exec(src);
      const manifest = match
        ? media.find((item) => item.file.split("/").pop() === match[2])
        : null;
      if (match && !manifest)
        throw Error(`Missing review manifest entry: ${src}`);
      return { src, manifest: manifest || null };
    });
    let asset = assets.get(value.src);
    if (!asset) {
      asset = { src: value.src, files: records, uses: [] };
      assets.set(value.src, asset);
    }
    // Include all derivative variants even when a reused hero omits small/full.
    for (const file of records)
      if (!asset.files.some((item) => item.src === file.src))
        asset.files.push(file);
    asset.uses.push({
      document: document.key,
      pointer,
      approval: value.approval,
      provenance: value.provenance,
      caption: value.caption || value.alt || "",
    });
    collected.add(value.src);
  }
  for (const [key, child] of Object.entries(value))
    walkAssets(child, `${pointer}/${key}`, document, collected);
}
for (const [file, entries] of documentSets)
  for (const doc of entries) {
    const route =
      doc.type === "project"
        ? `/portfolio/${doc.slug}/`
        : doc.type === "service"
          ? serviceRoutes[doc.slug]
          : doc.type === "industry"
            ? `/industries/${doc.slug}/`
            : doc.type === "article"
              ? `/insights/${doc.slug}/`
              : `/${doc.slug}/`;
    if (!route) throw Error(`Missing review route for ${doc.slug}`);
    const record = {
      key: `${doc.type}/${doc.slug}`,
      title: doc.title,
      path: route,
      source: file,
      publication: doc.publication,
      draft: doc.draft,
      noIndex: doc.seo.noIndex,
      kind: doc.kind,
      role: doc.role,
      deliveryStatus: doc.status,
      note:
        projectReview.projects.find((item) => item.slug === doc.slug)
          ?.nextAction ||
        "Review the complete copy, page relationships and any service promises against actual studio practice.",
      assets: [],
    };
    const collected = new Set();
    walkAssets(doc, "", record, collected);
    record.assets = [...collected];
    documents.push(record);
  }
const checks = json("content/release-approval.json");
const unverifiedAssets = [...assets.values()].filter(
  (asset) =>
    asset.uses.some((use) => use.provenance === "Unverified") ||
    asset.files.some((file) => file.manifest?.provenance === "Unverified"),
);
const held = projectReview.projects.filter(
  (record) => !documents.some((doc) => doc.key === `project/${record.slug}`),
);
const packet = {
  version: 1,
  generatedAt: new Date().toISOString(),
  sourceHashes,
  searchEvidence: {
    file: csvFile,
    filters: csv(
      sources.get(sourceFiles.find((file) => file.endsWith("/Filters.csv"))),
    ).slice(1),
    aggregation:
      "Clicks and impressions sum observed query-string variants by pathname. Absent URLs remain unobserved, not zero. No ranking/CTR averages are inferred.",
  },
  target: launchScope.projects,
  launchScope,
  retiredCommerce,
  preservedMedia: json("seo/legacy-media-manifest.json"),
  counts: {
    pendingUrls: pending.length,
    migrationGroups: groups.length,
    projects: documents.filter((doc) => doc.key.startsWith("project/")).length,
    services: documents.filter((doc) => doc.key.startsWith("service/")).length,
    editorials: documents.filter((doc) => !/^(project|service)\//.test(doc.key))
      .length,
    uniqueAssets: assets.size,
  },
  groups,
  documents,
  assets: [...assets.values()],
  held,
  capabilities: json("content/capabilities.json"),
  pdf: json("content/capabilities-pdf-manifest.json"),
  releaseApproval: checks,
};
const md = (value) =>
  String(value ?? "—")
    .replace(/\|/g, "\\|")
    .replace(/[\r\n]+/g, " ");
const code = (value) => `\`${md(value).replace(/`/g, "'")}\``;
const mediaLink = (src) => {
  const privateAsset = /^\/api\/proof-(media|motion)\/([^/]+)$/.exec(src);
  const file = privateAsset
    ? `content/proof-${privateAsset[1]}/${privateAsset[2]}`
    : src.startsWith("/") && !src.startsWith("//")
      ? `public${src}`
      : null;
  return file
    ? `[${md(src.split("/").at(-1))}](../../${file.split("/").map(encodeURIComponent).join("/")})`
    : code(src);
};
const table = (titles, rows) =>
  [titles, titles.map(() => "---"), ...rows]
    .map((row) => `| ${row.map(md).join(" | ")} |`)
    .join("\n");
const searchLabel = (entry) =>
  entry.search
    ? `${entry.search.clicks} / ${entry.search.impressions}`
    : "Not in supplied export";
const overview =
  [
    "# WestCose — launch decisions",
    `Generated ${packet.generatedAt}. Private review material. This packet does not approve or publish anything.`,
    `The site has ${packet.counts.projects} review projects, ${packet.counts.services} services and ${packet.counts.editorials} editorial/supporting pages. The ${pending.length} pending legacy URLs are grouped below. [Complete URL sheet](migration-decisions.md) · [Content and artwork review](content-review.md) · [Machine-readable packet](review-packet.json).`,
    "## Recorded decisions and remaining review",
    `1. **Portfolio scope confirmed:** launch with ${launchScope.projects.features + launchScope.projects.plates} projects (${launchScope.projects.features} case studies and ${launchScope.projects.plates} visual projects), with nine owner-selected spotlight clients. Med-Ed Angels and KW Investigations are excluded following the authorship correction. Garces stays deferred. Ordering uses iCloud design-file modification dates within spotlight, remaining work and secondary groups. Copy/media approval remains separate.`,
    `2. **Old shop retirement confirmed:** the owner said none of the old products or collections will return. The ${retiredCommerce.length} previously pending commerce URLs now return 410 in the migration configuration. The new-shop information page stays. The two old image URLs are preserved with byte-for-byte copies of the existing public files. See [the decision record](../../seo/commerce-retirement-2026-11-13.md).`,
    `3. **Artwork and copy:** review the exact project roles, captions, credits and selected assets in the content sheet. General permission to show/name clients is already recorded; it does not settle authorship or asset provenance. ${unverifiedAssets.length} selected media items are still marked Unverified; the content sheet identifies each one. The Garces attribution is a separate hold.`,
    "4. **Measurement:** confirm whether launch uses opt-in GA4, Speed Insights, both, or leaves optional measurement off. Configuration is off today; a recorded off decision can satisfy the measurement choice after the privacy notice is reviewed.",
    "5. **Hosted candidate:** connect the intended Vercel account, then review the protected deployment. Sending-domain/inbox configuration, authorized delivery testing, real-device checks and WordPress restore/rollback evidence remain required.",
    "## Remaining URL decisions",
    groups.length
      ? table(
          ["Group", "URLs", "Review focus"],
          groups.map((group) => [
            group.title,
            group.items.length,
            group.proposal,
          ]),
        )
      : `All ${migration.entries.length} known URLs have recorded decisions. Source/target backlinks, Image-search data and URL-level 404 evidence are still needed to establish inventory completeness.`,
    "## Search context for retired products",
    "Supplied export: Web search, last 12 months, captured 13 November 2026. Counts are descriptive evidence, not a recommendation to retire anything. Query-string variants are combined by path. Image-search, backlink-target and URL-level 404 evidence are still missing.",
    table(
      ["Old URL", "Clicks / impressions"],
      retiredCommerce
        .filter(
          (entry) =>
            entry.old_url.startsWith("/product/") &&
            entry.search &&
            (entry.search.clicks > 0 || entry.search.impressions >= 100),
        )
        .sort(
          (a, b) =>
            b.search.clicks - a.search.clicks ||
            b.search.impressions - a.search.impressions,
        )
        .map((entry) => [code(entry.old_url), searchLabel(entry)]),
    ),
    "## Reply format",
    "You can answer in chat: ‘Artwork: [asset names and original/generated/adapted/sourced contribution]; Copy: [reviewed projects and corrections]; Measurement: [choice].’ Omit anything you have not decided. Launch scope and old-shop retirement are already recorded; you do not need to approve them again. Final launch approval comes after the hosted candidate and operational checks.",
    "## Verification still open",
    table(
      ["Evidence", "Recorded status"],
      Object.entries(checks.checks).map(([key, check]) => [
        code(key),
        check.status,
      ]),
    ),
    "Local mobile diagnostics also require follow-up: homepage LCP/contrast review and Game Artwork LCP exceed the recorded gate. The homepage remains locked. See [Phase 7 verification](../../docs/17-westcose-designs-phase7-release-verification.md) and [first hosted preview](../../docs/18-westcose-designs-first-vercel-preview.md).",
    "## Keeping this packet current",
    "Run `npm run release:review` after content or migration edits. Run `npm run release:review -- --check` to detect stale source revisions. Generated files are overwritten; keep answers in chat or a separate dated evidence record, then update the authoritative content/migration files. This tool has no approval-writing or deployment mode.",
  ].join("\n\n") + "\n";
const migrationSheet =
  [
    "# Legacy URL decisions",
    `[Back to launch decisions](owner-review.md). Pending URL decisions: **${pending.length}**. Confirmed retirements and preserved images are listed below. The exact migration map remains authoritative; missing backlink/Image-search/404 evidence still limits inventory completeness.`,
    ...groups.flatMap((group) => [
      `## ${group.title} (${group.items.length})`,
      group.proposal,
      table(
        ["Exact old URL", "Web clicks / impressions", "Recorded decision"],
        group.items.map((entry) => [
          code(entry.old_url),
          searchLabel(entry),
          "Pending",
        ]),
      ),
    ]),
    "## Preserved public images",
    "Both original URLs returned HTTP 200 image/webp and were visually inspected. Their unchanged bytes are retained at the same paths. This preserves existing media links without relisting the retired products.",
    table(
      ["Image", "Existing URL", "Bytes"],
      packet.preservedMedia.map((media) => [
        mediaLink(media.url),
        code(media.url),
        media.bytes,
      ]),
    ),
    "## Confirmed commerce retirements",
    `The following ${retiredCommerce.length} URLs were resolved by the owner's “None” response about returning products/collections. Each now returns 410 in the exact migration map. These are decisions, not proposals.`,
    table(
      ["Exact old URL", "Web clicks / impressions", "Decision"],
      retiredCommerce.map((entry) => [
        code(entry.old_url),
        searchLabel(entry),
        "410 Gone",
      ]),
    ),
    "Evidence: supplied Search Console Pages/Filters CSVs and the versioned migration map. Query variants are retained in review-packet.json. No backlink target export, Image-search export or new-shop URL structure has been inferred.",
  ].join("\n\n") + "\n";
const contentSheet =
  [
    "# Content and artwork review",
    "[Back to launch decisions](owner-review.md). Review the actual private page, then confirm copy/role, selected visuals, caption/credit and publication rights. The JSON packet includes source filenames, exact asset-use pointers and derivative manifest records. A provenance label is not a rights approval. Preview paths below are relative to the local or future authenticated host; they are not public pages.",
    "## Deferred work and attribution review",
    ...held.map((record) => `**${record.title}:** ${record.nextAction}`),
    "**Kern Energy:** the selected images remain Unverified; confirm the contribution and any generated/adapted/sourced material, plus whether these are concepts or final deliverables. Do not remove the concept qualification without evidence.",
    "**Proformance:** confirm the client spelling and relationship to the older Performance Diesel board before reusing that board. **WestCose World:** retain separate Original/Generated/Adapted/Sourced credits and distinguish promotional artwork from gameplay capture.",
    "## Provenance questions to resolve",
    "For each selected asset below, identify the original, generated, adapted or sourced contribution and the right to publish it. Include third-party credits or license evidence where applicable. These flags describe incomplete provenance records; they do not assert that the work is not yours.",
    table(
      ["Asset", "Projects using it", "Recorded caption / context"],
      unverifiedAssets.map((asset) => [
        mediaLink(asset.src),
        [
          ...new Set(
            asset.uses
              .filter((use) => use.document.startsWith("project/"))
              .map(
                (use) =>
                  documents.find((doc) => doc.key === use.document)?.title ||
                  use.document,
              ),
          ),
        ].join(", "),
        [...new Set(asset.uses.map((use) => use.caption).filter(Boolean))].join(
          " · ",
        ),
      ]),
    ),
    "## Projects",
    table(
      [
        "Project / preview path",
        "Role / current delivery status",
        "Review focus",
      ],
      documents
        .filter((doc) => doc.key.startsWith("project/"))
        .map((doc) => [
          `${doc.title} — ${code(doc.path)}`,
          `${doc.role}; ${doc.deliveryStatus}`,
          doc.note,
        ]),
    ),
    "## Services and supporting pages",
    table(
      ["Page", "Preview path", "Publication"],
      documents
        .filter((doc) => !doc.key.startsWith("project/"))
        .map((doc) => [
          doc.title,
          code(doc.path),
          `${doc.publication}; ${doc.draft ? "draft" : "not draft"}; ${doc.noIndex ? "noindex" : "index requested"}`,
        ]),
    ),
    "## Selected media — review once, verify every use",
    `There are ${assets.size} distinct primary media URLs across these documents. Full/small derivatives are grouped with their primary image. The shared-use list prevents approval in one project from silently approving unrelated copy elsewhere. Private derivatives require approval in both the document and the manifest before promotion.`,
    table(
      [
        "Asset",
        "Provenance in uses",
        "Used by",
        "Current use / manifest approvals",
      ],
      [...assets.values()].map((asset) => [
        mediaLink(asset.src),
        [
          ...new Set(asset.uses.map((use) => use.provenance || "Unspecified")),
        ].join(", "),
        [...new Set(asset.uses.map((use) => use.document))].join(", "),
        `${[...new Set(asset.uses.map((use) => use.approval))].join(", ")} / ${[...new Set(asset.files.map((file) => file.manifest?.approval || "existing public asset; review in context"))].join(", ")}`,
      ]),
    ),
    "## Capabilities and release evidence",
    `Capabilities copy: **${packet.capabilities.publication}**. PDF: **${packet.pdf.publication}**, [six-page review edition](../pdf/westcose-capabilities-review.pdf). Regenerate after approved copy/media changes; the release gate checks source hashes and PDF bytes.`,
    "Client naming permission is already recorded in publication-review.json. Asset provenance, each document's publication state and operational release evidence remain separate. Editing generated reports cannot publish a page or satisfy the release gate.",
  ].join("\n\n") + "\n";
const reports = {
  "owner-review.md": overview,
  "migration-decisions.md": migrationSheet,
  "content-review.md": contentSheet,
};
packet.reportHashes = Object.fromEntries(
  Object.entries(reports).map(([file, raw]) => [file, hash(raw)]),
);
await fs.mkdir(output, { recursive: true });
for (const [file, raw] of Object.entries(reports))
  await fs.writeFile(`${output}/${file}`, raw);
await fs.writeFile(
  `${output}/review-packet.json`,
  JSON.stringify(packet, null, 2) + "\n",
);
console.log(
  `Review packet: ${pending.length} URLs in ${groups.length} groups; ${documents.length} documents; ${assets.size} shared media items. No source approvals changed. See ${output}/owner-review.md.`,
);
