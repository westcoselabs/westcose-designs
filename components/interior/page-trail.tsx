import { getContent } from "@/lib/content/repository";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialPath } from "@/lib/content/editorial-model";
import { projectUrl, serviceRoutes } from "@/lib/interior/routes";
import { absoluteUrl } from "@/lib/seo/site";
import { StructuredData } from "./structured-data";

const hubs = new Map([
  ["/services/", "Services"],
  ["/portfolio/", "Work"],
  ["/insights/", "Field notes"],
  ["/industries/", "Industries"],
  ["/capabilities/", "Capabilities"],
  ["/start-a-project/", "Start a project"],
]);

/** Use server-resolved public content, independent of the address bar and filter parameters. */
export async function PageTrail({ path }: { path: string }) {
  if (!path || path === "/") return null;
  const [{ projects, services }, editorial] = await Promise.all([
    getContent(),
    getEditorialContent(),
  ]);
  const service = services.find((s) => serviceRoutes[s.slug] === path);
  const project = projects.find((p) => projectUrl(p.slug) === path);
  const doc = editorial.find((d) => editorialPath(d) === path);
  const name = service?.title ?? project?.title ?? doc?.title ?? hubs.get(path);
  if (!name) return null;
  const parent = service
    ? "/services/"
    : project
      ? "/portfolio/"
      : doc?.type === "industry"
        ? "/industries/"
        : doc?.type === "article"
          ? "/insights/"
          : undefined;
  const trail = [["Home", "/"]];
  if (parent) trail.push([hubs.get(parent)!, parent]);
  trail.push([name, path]);
  return (
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map(([name, href], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: absoluteUrl(href),
        })),
      }}
    />
  );
}
