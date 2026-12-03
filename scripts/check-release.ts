import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { projectSchema, serviceSchema } from "../lib/content/model";
import { editorialSchema } from "../lib/content/editorial-model";
import { releaseProblems } from "../lib/release/readiness";
import approval from "../content/release-approval.json";
import original from "../content/editorial-fixtures.json";
import extraProjects from "../content/phase5-projects.json";
import extraServices from "../content/phase5-services.json";
import editorialData from "../content/editorial-pages.json";
import capabilities from "../content/capabilities.json";
import pdf from "../content/capabilities-pdf-manifest.json";
import migration from "../seo/migration-map.json";
import legacyMedia from "../seo/legacy-media-manifest.json";

const requested =
  process.env.WESTCOSE_INTERIOR_PUBLIC === "1" ||
  process.env.SITE_INDEXABLE === "1";
async function main() {
  // Ordinary preview builds remain usable while release decisions are being resolved.
  if (process.argv.includes("--build") && !requested) {
    console.log("Private build: public release and indexing remain off.");
    return;
  }
  const collection = {
    projects: [...original.projects, ...extraProjects].map((value) =>
      projectSchema.parse(value),
    ),
    services: [...original.services, ...extraServices].map((value) =>
      serviceSchema.parse(value),
    ),
  };
  const editorials = editorialData.map((value) => editorialSchema.parse(value));
  const problems = releaseProblems(
    collection,
    editorials,
    capabilities,
    approval,
    migration.entries,
  );
  const environment = Object.fromEntries(
    ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL"].map((key) => [
      key,
      Boolean(process.env[key]?.trim()),
    ]),
  );
  for (const [key, present] of Object.entries(environment))
    if (!present) problems.push(`Missing delivery environment: ${key}`);
  if (
    process.env.WESTCOSE_ANALYTICS_ENABLED === "1" &&
    !/^G-[A-Z0-9]+$/.test(process.env.GA4_MEASUREMENT_ID || "") &&
    process.env.WESTCOSE_SPEED_INSIGHTS !== "1"
  )
    problems.push(
      "Analytics is enabled without a valid GA4 measurement ID or Speed Insights.",
    );
  if (
    requested &&
    (process.env.WESTCOSE_INTERIOR_PREVIEW === "1" ||
      process.env.VERCEL_ENV === "preview")
  )
    problems.push(
      "Public release/indexing cannot be enabled in a preview environment.",
    );
  if (requested && process.env.WESTCOSE_INTERIOR_PUBLIC !== "1")
    problems.push(
      "Indexing cannot be enabled without the approved complete interior release.",
    );
  if (
    !["local", "fixtures"].includes(
      process.env.WESTCOSE_CONTENT_SOURCE || "local",
    )
  )
    problems.push(
      "Phase 7 release verification supports the approved local content source; CMS migration is Phase 9.",
    );
  const hash = async (file: string) =>
    crypto
      .createHash("sha256")
      .update(await fs.readFile(file))
      .digest("hex");
  for (const [file, expected] of Object.entries(pdf.sourceHashes)) {
    // The capabilities document is tied to the exact reviewed content revision.
    try {
      if ((await hash(file)) !== expected)
        problems.push(`Stale capabilities PDF source: ${file}`);
    } catch {
      problems.push(`Missing capabilities source: ${file}`);
    }
  }
  try {
    if ((await hash(pdf.file)) !== pdf.sha256)
      problems.push("Capabilities PDF bytes do not match the manifest.");
  } catch {
    problems.push("Capabilities PDF is missing.");
  }
  if (pdf.publication !== "approved")
    problems.push("The generated capabilities PDF is still a review edition.");
  for (const media of legacyMedia) {
    if (
      !/^\/wp-content\/uploads\/\d{4}\/\d{2}\/[a-zA-Z0-9._-]+$/.test(
        media.url,
      ) ||
      media.url.includes("..")
    ) {
      problems.push(`Invalid legacy media path: ${media.url}`);
      continue;
    }
    const entry = migration.entries.find((item) => item.old_url === media.url);
    if (entry?.decision !== "preserve" || entry.status !== 200)
      problems.push(
        `Legacy image is not mapped for preservation: ${media.url}`,
      );
    try {
      if ((await hash(`public${media.url}`)) !== media.sha256)
        problems.push(`Legacy image bytes changed: ${media.url}`);
    } catch {
      problems.push(`Preserved legacy image is missing: ${media.url}`);
    }
  }
  for (const entry of migration.entries)
    if (
      entry.decision === "preserve" &&
      entry.old_url.startsWith("/wp-content/uploads/") &&
      !legacyMedia.some((media) => media.url === entry.old_url)
    )
      problems.push(
        `Preserved legacy image lacks source evidence: ${entry.old_url}`,
      );
  async function inspectAssets(node: unknown): Promise<void> {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const child of node) await inspectAssets(child);
      return;
    }
    const object = node as Record<string, unknown>;
    if ("approval" in object)
      for (const key of ["src", "fullSrc", "smallSrc"]) {
        const src = object[key];
        if (
          typeof src === "string" &&
          src.startsWith("/") &&
          !src.startsWith("/api/")
        ) {
          const root = path.resolve("public"),
            file = path.resolve(root, src.slice(1));
          if (!file.startsWith(root + path.sep))
            problems.push(`Media leaves public root: ${src}`);
          else
            try {
              await fs.access(file);
            } catch {
              problems.push(`Published media file missing: ${src}`);
            }
        }
      }
    for (const value of Object.values(object)) await inspectAssets(value);
  }
  await inspectAssets([collection, editorials]);
  const report = {
    checkedAt: new Date().toISOString(),
    ready: problems.length === 0,
    counts: {
      projects: collection.projects.length,
      services: collection.services.length,
      editorialPages: editorials.length,
      migrationUrls: migration.entries.length,
      pendingMigration: migration.entries.filter(
        (row) => row.decision === "pending",
      ).length,
    },
    deliveryEnvironmentPresent: environment,
    blockers: [...new Set(problems)],
  };
  await fs.mkdir("output/release", { recursive: true });
  await fs.writeFile(
    "output/release/readiness.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  await fs.writeFile(
    "output/release/readiness.md",
    `# Release readiness\n\nChecked ${report.checkedAt}. ${report.ready ? "Ready for the recorded cutover." : "Not ready for public cutover."}\n\n${report.blockers.map((item) => `- ${item}`).join("\n")}\n`,
  );
  console.log(
    `${report.ready ? "READY" : "NOT READY"}: ${report.blockers.length} release blockers. See output/release/readiness.md. No approval or environment value was changed.`,
  );
  if (!report.ready) process.exitCode = 1;
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Release verification failed",
  );
  process.exitCode = 1;
});
