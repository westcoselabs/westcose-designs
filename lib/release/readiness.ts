import { canPublishDocument } from "../content/publication";
import { releaseApproved, type ReleaseApproval } from "./approval";
import type { ContentCollection } from "../content/model";
import type { EditorialDocument } from "../content/editorial-model";
import { publicRoutes } from "../content/public-routes";
import launchScope from "../../content/launch-scope.json";

export type MigrationRecord = {
  old_url: string;
  decision: string;
  status: number | null;
  destination: string | null;
  evidence: string;
  verified_at: string;
  title?: string;
  description?: string;
};
export function migrationProblems(
  entries: MigrationRecord[],
  destinations: Set<string>,
) {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const source = entry.old_url.replace(/\/$/, "") || "/";
    if (seen.has(source)) problems.push(`Duplicate source: ${entry.old_url}`);
    seen.add(source);
    if (
      !entry.old_url.startsWith("/") ||
      entry.old_url.startsWith("//") ||
      /[?#\\]/.test(entry.old_url)
    )
      problems.push(`Invalid source: ${entry.old_url}`);
    if (entry.decision === "pending")
      problems.push(`Unresolved migration: ${entry.old_url}`);
    if (!entry.evidence || !Number.isFinite(Date.parse(entry.verified_at)))
      problems.push(`Missing migration evidence: ${entry.old_url}`);
    const expected: Record<string, number[]> = {
      preserve: [200],
      hold: [200],
      redirect: [301, 308],
      gone: [410],
      "not-found": [404],
    };
    if (
      entry.decision !== "pending" &&
      !expected[entry.decision]?.includes(entry.status || 0)
    )
      problems.push(`Invalid decision/status: ${entry.old_url}`);
    if (entry.decision === "hold" && (!entry.title || !entry.description))
      problems.push(`Holding page needs its own useful copy: ${entry.old_url}`);
    if (entry.decision === "redirect") {
      const target = entry.destination?.split("#")[0];
      if (!target || !destinations.has(target))
        problems.push(
          `Unverified redirect destination: ${entry.old_url} → ${target}`,
        );
      if (target && (target.replace(/\/$/, "") || "/") === source)
        problems.push(`Self redirect: ${entry.old_url}`);
      if (
        entries.some(
          (other) => other.old_url === target && other.decision === "redirect",
        )
      )
        problems.push(`Redirect chain: ${entry.old_url}`);
    }
  }
  return problems;
}
export function releaseProblems(
  collection: ContentCollection,
  editorials: EditorialDocument[],
  capabilities: {
    publication: string;
    projects: string[];
    groups: { services: string[] }[];
  },
  approval: ReleaseApproval,
  entries: MigrationRecord[],
) {
  const problems: string[] = [];
  if (!releaseApproved(approval)) {
    problems.push("Final release approval is pending.");
    for (const [name, check] of Object.entries(approval.checks))
      if (check.status !== "passed" || !check.evidence)
        problems.push(`Release evidence pending: ${name}`);
  }
  for (const doc of [
    ...collection.projects,
    ...collection.services,
    ...editorials,
  ]) {
    if (!canPublishDocument(doc))
      problems.push(`Unapproved copy or media: ${doc.type}/${doc.slug}`);
    if (doc.seo.noIndex)
      problems.push(
        `Launch document still marked noindex: ${doc.type}/${doc.slug}`,
      );
  }
  if (
    collection.projects.filter((p) => p.kind === "feature").length !==
      launchScope.projects.features ||
    collection.projects.filter((p) => p.kind === "plate").length !==
      launchScope.projects.plates
  )
    problems.push(
      `Launch scope requires ${launchScope.projects.features} features and ${launchScope.projects.plates} visual projects.`,
    );
  for (const slug of launchScope.deferredProjects)
    if (collection.projects.some((project) => project.slug === slug))
      problems.push(
        `Deferred project must remain outside this launch: ${slug}`,
      );
  for (const slug of launchScope.excludedProjects)
    if (collection.projects.some((project) => project.slug === slug))
      problems.push(
        `Excluded project must not be attributed to WestCose: ${slug}`,
      );
  if (collection.services.length !== launchScope.services)
    problems.push(`Launch scope requires ${launchScope.services} services.`);
  if (capabilities.publication !== "approved")
    problems.push("Capabilities page publication is not approved.");
  const approvedProjectSlugs = new Set(
    collection.projects.filter(canPublishDocument).map((p) => p.slug),
  );
  const approvedServiceSlugs = new Set<string>(
    collection.services.filter(canPublishDocument).map((s) => s.slug),
  );
  for (const slug of capabilities.projects)
    if (!approvedProjectSlugs.has(slug))
      problems.push(`Capabilities references unapproved project: ${slug}`);
  for (const group of capabilities.groups)
    for (const slug of group.services)
      if (!approvedServiceSlugs.has(slug))
        problems.push(`Capabilities references unapproved service: ${slug}`);
  const destinations = new Set([
    ...publicRoutes(
      collection,
      editorials,
      capabilities.publication === "approved",
    ),
    "/sitemap.xml",
  ]);
  problems.push(...migrationProblems(entries, destinations));
  return problems;
}
