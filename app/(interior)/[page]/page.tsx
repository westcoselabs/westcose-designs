import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getContent, getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { ContentService } from "@/components/interior/content-service";
import { IllustrationService } from "@/components/interior/ink-flow/illustration-service";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialMetadata } from "@/lib/content/editorial-metadata";
import { EditorialDocument } from "@/components/interior/editorial-document";
const legacyServices = {
  "logo-design": "logo-design",
  "illustration-design": "illustration",
  "website-design": "web-interface",
} as const;
type Props = { params: Promise<{ page: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  if (Object.hasOwn(legacyServices, page)) {
    const service = await getContentService(
      legacyServices[page as keyof typeof legacyServices],
    );
    return service ? contentMetadata(service) : {};
  }
  const doc = (await getEditorialContent()).find(
    (item) => item.type === "page" && item.slug === page,
  );
  return doc ? editorialMetadata(doc) : {};
}
export default async function SupportingPage({ params }: Props) {
  const { page } = await params;
  if (page === "work") redirect("/portfolio/");
  if (page === "contact") redirect("/contact-us/");
  const content = await getContent();
  if (Object.hasOwn(legacyServices, page)) {
    const service = content.services.find(
      (item) =>
        item.slug === legacyServices[page as keyof typeof legacyServices],
    );
    if (!service) notFound();
    if (service.slug === "illustration") {
      const workshop = service.sections.find(section => section.id === "workshop" && section.type === "gallery");
      if (workshop?.type === "gallery") {
        const byTitle = (title: string) => workshop.items.find(item => item.title === title)?.artwork;
        const line = byTitle("Vector linework"), color = byTitle("Character color"), tee = byTitle("On a shirt");
        if (line && color && tee) return <IllustrationService service={service}
          media={{final: service.hero, line, color, tee}} hasMnt={content.projects.some(project => project.slug === "mnt")}
          hasStudioPortfolio={content.projects.some(project => project.slug === "westcose-illustration")} />;
      }
    }
    return (
      <ContentService
        service={service}
        projects={content.projects}
        services={content.services}
      />
    );
  }
  const editorials = await getEditorialContent();
  const doc = editorials.find(
    (item) => item.type === "page" && item.slug === page,
  );
  if (!doc) notFound();
  return (
    <EditorialDocument doc={doc} content={content} editorials={editorials} />
  );
}
