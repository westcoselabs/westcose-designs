import fs from "node:fs";
import fixtures from "../content/editorial-fixtures.json";
import projects from "../content/phase5-projects.json";
import services from "../content/phase5-services.json";
import preview from "../content/portfolio-preview.json";
import { reviewIdForSource } from "../lib/content/media-registry";
const ids = new Set<string>();
function visit(value: unknown) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach(visit);
    return;
  }
  const obj = value as Record<string, unknown>;
  if (typeof obj.src === "string" && "width" in obj) {
    const id = reviewIdForSource(obj.src);
    if (id) ids.add(id);
  }
  Object.values(obj).forEach(visit);
}
visit([fixtures, projects, services]);
// Standalone portfolio pieces reference the same private assets by ID.
for (const entry of preview.imports)
  for (const chapter of entry.chapters)
    for (const id of chapter.art) ids.add(id);
for (const entry of [...preview.illustrations, ...preview.pieces])
  for (const id of entry.art) ids.add(id);
for (const flyer of preview.flyers) ids.add(flyer.art);
fs.writeFileSync(
  "content/review-media-catalog.json",
  JSON.stringify(
    [...ids].map((value) => ({ title: value.replaceAll("-", " "), value })),
    null,
    2,
  ) + "\n",
);
