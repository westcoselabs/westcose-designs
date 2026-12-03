import { getEditorialContent } from "@/lib/content/editorial";
import { editorialPath } from "@/lib/content/editorial-model";
import type { ServiceSlug } from "@/lib/interior/routes";
import { RelatedContent } from "./related-content";
import { getContent } from "@/lib/content/repository";
import { serviceRoutes } from "@/lib/interior/routes";
export async function EditorialConnections({
  project,
  service,
}: {
  project?: string;
  service?: ServiceSlug;
}) {
  const docs = (await getEditorialContent()).filter(
    (doc) =>
      doc.type !== "page" &&
      ((project && doc.relatedProjects.includes(project)) ||
        (service && doc.relatedServices.includes(service))),
  );
  const content = await getContent();
  const work = content.projects.find((item) => item.slug === project);
  const services = work
    ? content.services.filter((item) => work.services.includes(item.slug))
    : [];
  return (
    <>
      <RelatedContent
        title="Capabilities in this project."
        links={services.map((item) => ({
          title: item.title,
          href: serviceRoutes[item.slug],
        }))}
      />
      <RelatedContent
        title="More context for the work."
        links={docs
          .slice(0, 4)
          .map((doc) => ({ title: doc.title, href: editorialPath(doc) }))}
      />
    </>
  );
}
