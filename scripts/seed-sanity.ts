import fs from "node:fs/promises";
import { createClient } from "@sanity/client";
import { createSeedDocuments } from "../lib/content/seed";
try {
  process.loadEnvFile(".env.local");
} catch {
  /* Environment may already be supplied by the shell. */
}
async function main() {
  const documents = createSeedDocuments();
  const dir = "scrollcraft/builds/interiors/qa/cms";
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    `${dir}/seed.ndjson`,
    documents.map((doc) => JSON.stringify(doc)).join("\n") + "\n",
  );
  console.log(
    `Prepared ${documents.length} draft-only documents at ${dir}/seed.ndjson. No images are uploaded.`,
  );
  if (!process.argv.includes("--apply")) return;
  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET;
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!projectId || !dataset || !token)
    throw new Error(
      "Applying the seed requires SANITY_PROJECT_ID, SANITY_DATASET and a server-only SANITY_API_WRITE_TOKEN.",
    );
  const client = createClient({
    projectId,
    dataset,
    token,
    apiVersion: "2026-11-01",
    useCdn: false,
  });
  const allIds = documents.flatMap((doc) => [
    String(doc._id),
    String(doc._id).replace(/^drafts\./, ""),
  ]);
  const existing = new Set(
    await client.fetch<string[]>(
      "*[_id in $ids]._id",
      { ids: allIds },
      { perspective: "raw" },
    ),
  );
  const pending = documents.filter(
    (doc) =>
      !existing.has(String(doc._id)) &&
      !existing.has(String(doc._id).replace(/^drafts\./, "")),
  );
  if (!pending.length) {
    console.log("All seed documents already exist; nothing changed.");
    return;
  }
  let transaction = client.transaction();
  for (const doc of pending)
    transaction = transaction.createIfNotExists(
      doc as { _id: string; _type: string },
    );
  await transaction.commit();
  console.log(
    `Created ${pending.length} drafts; existing drafts and published documents were preserved.`,
  );
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Seed failed");
  process.exitCode = 1;
});
