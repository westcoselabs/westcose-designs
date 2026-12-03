import { Fragment } from "react";
import { EditorialLines } from "./lines";
import type { ContentProject, ContentSection } from "@/lib/content/model";
import { Artwork } from "./artwork";
import { ArtworkSteps } from "./artwork-steps";
import { Annotations } from "./annotations";
import { Action } from "./primitives";
import { ShareLink } from "./share-link";
import { WorldReel } from "./world-reel";
import { RequestedViewer } from "./requested-viewer";
import { PrintStudy } from "./print-study";
import { projectUrl } from "@/lib/interior/routes";
import { ProcessSequence } from "./process-sequence";

export { EditorialLines } from "./lines";
function SectionHeading({
  section,
}: {
  section: { title: string; description?: string };
}) {
  return (
    <div className="wi-section-title">
      <h2>
        <EditorialLines text={section.title} />
      </h2>
      {section.description && <p>{section.description}</p>}
    </div>
  );
}

export function ContentSections({
  sections,
  projects,
  path,
  service = false,
}: {
  sections: ContentSection[];
  projects: ContentProject[];
  path: string;
  service?: boolean;
}) {
  return sections.map((section) => {
    let content;
    switch (section.type) {
      case "story":
        content = (
          <section id={section.id} className="wi-story wi-story--margin">
            <h2>
              <EditorialLines text={section.title} />
            </h2>
            <div>
              {section.paragraphs.map((p, index) => (
                <p key={index}>{p}</p>
              ))}
              {section.credit && <p className="wi-credit">{section.credit}</p>}
              {section.share && <ShareLink path={path} />}
              {section.action && (
                <Action
                  href={section.action.href}
                  secondary
                  external={section.action.href.startsWith("https:")}
                >
                  {section.action.label}
                </Action>
              )}
            </div>
          </section>
        );
        break;
      case "steps":
        content = (
          <section
            id={section.id}
            className={section.tone === "ink" ? "wi-brand-demo" : "wi-section"}
          >
            <SectionHeading section={section} />
            <ArtworkSteps
              label={section.label}
              steps={section.steps}
              comparison={section.comparison}
            />
            {section.notes && <Annotations notes={section.notes} />}
            {section.viewer && (
              <RequestedViewer
                poster={section.viewer.poster}
                src={section.viewer.motion.src}
                credit={section.viewer.motion.credit}
              />
            )}
            <ShareLink
              path={`${path}#${section.id}`}
              label="Copy section link"
            />
          </section>
        );
        break;
      case "gallery":
        content = (
          <section id={section.id} className="wi-section">
            <SectionHeading section={section} />
            <div className="wi-school-gallery">
              {section.items.map((item, index) => (
                <div key={index}>
                  <Artwork
                    artwork={item.artwork}
                    sizes="(max-width: 760px) 90vw, 30vw"
                  />
                  <h3>{item.title}</h3>
                </div>
              ))}
            </div>
          </section>
        );
        break;
      case "deliverables":
        content = (
          <section id={section.id} className="wi-section">
            <SectionHeading section={section} />
            <dl className="wi-deliverables">
              {section.items.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>{item.description}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
        break;
      case "process":
        content = (
          <section id={section.id} className="wi-section">
            <SectionHeading section={section} />
            {path === "/process/" ? <ProcessSequence id={section.id} items={section.items} /> : <ol className="wi-process-list">
              {section.items.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>}
          </section>
        );
        break;
      case "faq":
        content = (
          <section id={section.id} className="wi-section wi-faq">
            <h2>
              <EditorialLines text={section.title} />
            </h2>
            {section.items.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </section>
        );
        break;
      case "relatedProject": {
        const related = sections.filter(item => item.type === "relatedProject");
        if (service && related.length > 1) {
          if (section.id !== related[0].id) return null;
          content = <section id={section.id} className="wi-section wi-service-evidence" aria-label="Selected projects">
            {related.map((entry, index) => {
              const project = projects.find(item => item.slug === entry.project);
              return project ? <div key={entry.id} id={index ? entry.id : undefined} className={index === 0 ? "wi-service-evidence__lead" : "wi-service-evidence__support"}>
                <Artwork artwork={project.hero} surface={project.surface} sizes={index === 0 ? "(max-width: 760px) 90vw, 60vw" : "(max-width: 760px) 90vw, 35vw"} />
                <div><p className="wi-eyebrow">{index === 0 ? "Selected work" : "Also in the collection"}</p><h2><EditorialLines text={entry.title} /></h2>{entry.description && <p>{entry.description}</p>}<Action href={projectUrl(project.slug)} secondary>{entry.label}</Action></div>
              </div> : null;
            })}
          </section>;
          break;
        }
        const project = projects.find((item) => item.slug === section.project);
        if (!project) return null;
        content = (
          <section id={section.id} className="wi-section wi-brand-case">
            <Artwork artwork={project.hero} surface={project.surface} />
            <div>
              <h2>
                <EditorialLines text={section.title} />
              </h2>
              {section.description && <p>{section.description}</p>}
              <Action href={projectUrl(project.slug)} secondary>
                {section.label}
              </Action>
            </div>
          </section>
        );
        break;
      }
      case "media":
        content = (
          <section id={section.id} className="wi-section">
            <SectionHeading section={section} />
            <Artwork artwork={section.artwork} />
          </section>
        );
        break;
      case "printStudy":
        content = (
          <section
            id={section.id}
            className="wi-section wi-print-study-section"
          >
            <SectionHeading section={section} />
            <PrintStudy artwork={section.artwork} />
            <ShareLink
              path={`${path}#${section.id}`}
              label="Copy section link"
            />
          </section>
        );
        break;
      case "graphics":
        content = (
          <section id={section.id} className="wi-section">
            <SectionHeading section={section} />
            <div className="wi-art-and-note">
              <Artwork artwork={section.artwork} />
              <div>
                <h3>{section.noteTitle}</h3>
                {section.paragraphs.map((p, index) => (
                  <p key={index}>{p}</p>
                ))}
                <Artwork artwork={section.detail} />
              </div>
            </div>
            <Artwork className="wi-wide-art" artwork={section.wide} />
          </section>
        );
        break;
      case "reel":
        content = (
          <section id={section.id} className="wi-section">
            <h2>
              <EditorialLines text={section.title} />
            </h2>
            <WorldReel
              poster={section.poster}
              src={section.motion.src}
              credit={section.motion.credit}
              chapters={section.chapters}
            />
          </section>
        );
        break;
      case "credits":
        content = (
          <section id={section.id} className="wi-credits">
            <h2>
              <EditorialLines text={section.title} />
            </h2>
            <dl>
              {section.items.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>
                    {item.text}
                    {item.links?.length ? (
                      <span className="wi-credit-links">
                        {item.links.map((link) => (
                          <a key={link.href} href={link.href}>
                            {link.label}
                          </a>
                        ))}
                      </span>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
            <ShareLink path={path} />
          </section>
        );
        break;
    }
    if (service)
      return section.type === "steps" && section.tone === "ink" ? (
        <div key={section.id} className="wi-ink">
          <div className="wi-wrap">{content}</div>
        </div>
      ) : (
        <div key={section.id} className="wi-wrap">
          {content}
        </div>
      );
    return <Fragment key={section.id}>{content}</Fragment>;
  });
}
