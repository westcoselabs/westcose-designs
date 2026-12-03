import Image from "next/image";
import capabilities from "@/content/capabilities.json";
import { studioContact } from "@/lib/contact";
import type { ContentCollection } from "@/lib/content/model";
import { serviceRoutes } from "@/lib/interior/routes";

// Older print revisions include a closing sheet with extra editorial fields.
const data: typeof capabilities & {
  process?: { title: string; text: string }[];
  start?: string;
  contact?: string;
  sectors?: string[];
} = capabilities;

/** The print layout and website both read the same structured capability content. */
export function CapabilitiesDeck({ content }: { content: ContentCollection }) {
  const projects = data.projects.flatMap((slug) => {
    const project = content.projects.find((item) => item.slug === slug);
    return project ? [project] : [];
  });
  const footer = (page: number) => (
    <footer className="wi-deck-footer">
      <span>
        WestCose Designs /{" "}
        {data.publication === "approved"
          ? "Studio capabilities"
          : "Private review"}{" "}
        / {data.revision}
      </span>
      <span>{String(page).padStart(2, "0")}</span>
    </footer>
  );
  return (
    <div className="wi-deck" lang="en">
      <section className="wi-deck-page wi-deck-cover">
        <p className="wi-deck-kicker">WestCose Designs / Studio capabilities</p>
        <h1>
          Character.
          <br />
          Clarity.
          <br />
          <span>Craft.</span>
        </h1>
        <p className="wi-deck-intro">{data.intro}</p>
        <p className="wi-deck-kicker">
          Bakersfield, California / Working across the US
        </p>
        {footer(1)}
      </section>
      <section className="wi-deck-page">
        <p className="wi-deck-kicker">The capabilities</p>
        <h2>
          From identity
          <br />
          to everywhere.
        </h2>
        <div className="wi-deck-services">
          {data.groups.map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              {group.services.flatMap((slug) => {
                const service = content.services.find(
                  (item) => item.slug === slug,
                );
                return service
                  ? [
                      <div key={slug}>
                        <h4>
                          <a
                            href={`https://westcosedesigns.com${serviceRoutes[service.slug]}`}
                          >
                            {service.title}
                          </a>
                        </h4>
                        <p>{service.summary}</p>
                      </div>,
                    ]
                  : [];
              })}
            </section>
          ))}
        </div>
        {footer(2)}
      </section>
      {projects.map((project, index) => (
        <section key={project.slug} className="wi-deck-page wi-deck-project">
          <p className="wi-deck-kicker">
            Selected work / {String(index + 1).padStart(2, "0")}
          </p>
          <h2>{project.title}</h2>
          <figure>
            <Image
              src={project.hero.src}
              alt={project.hero.alt}
              width={project.hero.width}
              height={project.hero.height}
              style={{ background: project.surface }}
              unoptimized
              loading="eager"
            />
            <figcaption>{project.hero.caption}</figcaption>
          </figure>
          <p className="wi-deck-summary">{project.summary}</p>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>{project.deliverables.join(" / ")}</dd>
            </div>
          </dl>
          {footer(index + 3)}
        </section>
      ))}
      <section className="wi-deck-page wi-deck-end">
        <p className="wi-deck-kicker">A useful working relationship</p>
        <h2>
          Let’s make
          <br />
          the next thing.
        </h2>
        <div className="wi-deck-process">
          {data.process?.map((step, index) => (
            <div key={step.title}>
              <span>0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
        {data.start && <p>{data.start}</p>}
        <p className="wi-deck-contact">
          <a href={`mailto:${data.contact ?? studioContact.email}`}>{data.contact ?? studioContact.email}</a>
          <br />
          <a href="https://westcosedesigns.com">westcosedesigns.com</a>
        </p>
        {data.sectors?.length ? <p className="wi-deck-kicker">{data.sectors.join(" / ")}</p> : null}
        {footer(projects.length + 3)}
      </section>
    </div>
  );
}
