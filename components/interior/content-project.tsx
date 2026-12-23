import type { ContentProject as Project, ContentSection } from "@/lib/content/model";
import { briefUrl, projectUrl, routes, serviceLabels } from "@/lib/interior/routes";
import { Artwork } from "./artwork";
import { JobTicket, Action } from "./primitives";
import { ContentSections } from "./content-sections";
import { StructuredData } from "./structured-data";
import { contentStructuredData } from "@/lib/seo/structured-data";

export function ContentProject({project, contactHref}: {project: Project; contactHref?: string}) {
  const service = project.close.service;
  const inquiry = contactHref ?? briefUrl(service, project.slug);
  const action = service === "illustration" ? "Start an illustration project"
    : service === "apparel-merchandise" ? "Start an apparel project"
    : service === "print-design" ? "Start a print project" : "Start a project";
  const chapters: ContentSection[] = [...project.sections];
  if (project.gallery.length) chapters.push({
    id: "applications", type: "gallery", title: "Applications",
    items: project.gallery.map(artwork => ({title: artwork.caption, artwork})),
  });
  return <article className="brand-story wi-paper" data-project-kind={project.kind} data-project-composition={project.openingDevice}>
    <StructuredData data={contentStructuredData(project)} />
    <div className="brand-story__wrap">
      <JobTicket trail={[{label:"Work",href:routes.work},{label:project.title}]} />
      <header className="brand-story__opening">
        <div>
          <h1 className="brand-story__client" tabIndex={-1}>{project.client} · {serviceLabels[project.services[0]]}</h1>
          <p className="brand-story__title">{project.title}</p>
        </div>
        <p className="brand-story__role">{project.role}</p>
      </header>
      <div id="project-artwork" className="brand-story__hero" style={{background:project.surface}}><Artwork artwork={project.hero} priority /></div>
      <p className="brand-story__summary">{project.summary}</p>
      {chapters.length > 0 && <nav className="brand-story__contents" aria-label="Project chapters">{chapters.map(s => <a href={"#"+s.id} key={s.id}>{s.title.replace(/\.$/,"")}</a>)}</nav>}
      <ContentSections sections={chapters} projects={[]} path={projectUrl(project.slug)} />
      <footer className="brand-story__end"><p>{project.deliverables.join(" · ")}</p><Action href={inquiry}>{action}</Action></footer>
    </div>
  </article>;
}
