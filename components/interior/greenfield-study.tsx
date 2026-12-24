import type { ContentProject } from "@/lib/content/model";
import { projectUrl, briefUrl, routes } from "@/lib/interior/routes";
import { contentStructuredData } from "@/lib/seo/structured-data";
import { StructuredData } from "./structured-data";
import { JobTicket, Action } from "./primitives";
import { StudyArtwork } from "./study-artwork";
import "@/styles/greenfield.css";

export function GreenfieldStudy({project, siblings}: {project: ContentProject; siblings: ContentProject[]}) {
  const chapters = project.sections.filter(s => s.type === "gallery");
  return <article className="brand-story wi-paper gf-study" data-study={project.slug}>
    <StructuredData data={contentStructuredData(project)} />
    <div className="brand-story__wrap">
      <JobTicket trail={[{label:"Work", href:routes.work}, {label:project.title}]} />
      <header className="gf-opening wi-case-opening">
        <div>
          <span className="gf-kicker">{project.client}</span>
          <h1 tabIndex={-1}>{project.title}</h1>
          <strong>{project.role}</strong>
          <p>{project.summary}</p>
        </div>
        <StudyArtwork art={project.hero} hero/>
      </header>
      <nav className="brand-story__contents" aria-label="Project chapters">
        {chapters.map(s => <a href={"#"+s.id} key={s.id}>{s.title}</a>)}
      </nav>
      {chapters.map((chapter,index) =>
        <section className="gf-section" key={chapter.id} id={chapter.id}>
          <header>
            <span className="gf-kicker">{String(index + 1).padStart(2,"0")} / {String(chapters.length).padStart(2,"0")}</span>
            <h2>{chapter.title}</h2>
            <p>{chapter.description}</p>
          </header>
          <div className="gf-grid" data-count={chapter.items.length}>
            {chapter.items.map(item => <div key={item.title} id={item.anchor}>
              <StudyArtwork art={item.artwork} anchor={item.anchor}/>
            </div>)}
          </div>
        </section>)}
      {siblings.length > 0 && <nav className="gf-related" aria-label="Related Greenfield projects"
        id={project.slug === "greenfield" ? "identity-family" : undefined}>
        <h2>More from Greenfield</h2>
        {siblings.map(item => <a href={projectUrl(item.slug)} key={item.slug}>
          <strong>{item.title}</strong><span>{item.role}</span><span aria-hidden>↗</span>
        </a>)}
      </nav>}
      <footer className="brand-story__end">
        <p>{project.deliverables.join(" · ")}</p>
        <Action href={briefUrl(project.close.service,project.slug)}>Start a project</Action>
      </footer>
    </div>
  </article>;
}
