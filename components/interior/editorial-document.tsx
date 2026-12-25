import { ControlLens } from "@/components/ui/control-lens";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { StructuredData } from "./structured-data";
import { articleStructuredData } from "@/lib/seo/structured-data";
import { AnalyticsPreferences } from "@/components/analytics/analytics-preferences";
import {
  interiorPublicEnabled,
  isIndexableEnvironment,
} from "@/lib/interior/release";
import {
  type EditorialDocument as Document,
  editorialPath,
  readingMinutes,
} from "@/lib/content/editorial-model";
import type { ContentCollection } from "@/lib/content/model";
import { projectUrl, routes, serviceRoutes } from "@/lib/interior/routes";
import { ContentSections } from "./content-sections";
import { Artwork } from "./artwork";
import { PageHeading, ProjectClose, type TicketTrail } from "./primitives";
import { RelatedContent } from "./related-content";
import { InkAtmosphere } from "./motion/ink-atmosphere";
import { Stamp } from "./stamp";
import { emailHref, introCallHref, studioContact } from "@/lib/contact";

const INK_PAGES = new Set(["contact-us", "westcose-labs"]);
const ATMOSPHERE: Record<string, string> = {
  "contact-us": "#f15a17",
  "westcose-labs": "#315b7d",
};

export function EditorialDocument({
  doc,
  content,
  editorials,
}: {
  doc: Document;
  content: ContentCollection;
  editorials: Document[];
}) {
  const hero = content.projects.find(
    (project) => project.slug === doc.heroProject,
  );
  const article = doc.type === "article";
  const industry = doc.type === "industry";
  const contact = doc.slug === "contact-us";
  const studio = doc.slug === "studio";
  const ink = INK_PAGES.has(doc.slug);
  const trail: TicketTrail = article
    ? [{ label: "Insights", href: routes.insights }, { label: doc.title }]
    : industry
      ? [{ label: "Industries", href: "/industries/" }, { label: doc.title }]
      : [{ label: doc.title }];
  const meta = article
    ? undefined
    : industry
      ? "Sector sheet"
      : studio
        ? "Bakersfield, California"
        : undefined;
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(doc.revision));

  return (
    <article
      className={`${ink ? "wi-ink" : "wi-paper"} wi-editorial wi-editorial--${doc.type} wi-editorial--${doc.slug}`}
    >
      <StructuredData data={articleStructuredData(doc)} />
      {article && <span className="wi-progress" data-wi-progress aria-hidden="true" />}
      <div className={`wi-opening-stage${studio ? " wi-paper-grid-stage" : ""}`} data-wi-stage>
        {ink && <InkAtmosphere accent={ATMOSPHERE[doc.slug]} energy={0.85} />}
        {studio && (
          <div className="wi-paper-grid" aria-hidden="true">
            {Array.from({ length: 13 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        )}
        <div className="wi-wrap">
          <div
            className={
              industry
                ? "wi-sector-opening"
                : "wi-editorial-opening"
            }
          >
            <PageHeading ticket={trail} meta={meta} eyebrow={doc.eyebrow} title={doc.title}>
              <p>{doc.summary}</p>
              {contact && (
                <div className="wi-opening-actions">
                  <a className="wi-action" href={emailHref} data-wc-control="primary">
                    <ControlLens />
                    <span>Email the studio</span>
                  </a>
                  <a className="wi-text-link" href={introCallHref}>
                    Arrange an intro call ↗
                  </a>
                  <a className="wi-text-link" href="tel:+16127417277">Call (612) 741-7277</a>
                  <a className="wi-text-link" href="sms:+16127417277">Send a text</a>
                </div>
              )}
            </PageHeading>
            {hero && !article && (
              <div data-wi-drift>
                <Artwork artwork={hero.hero} priority />
              </div>
            )}
            {contact && (
              <div className="wi-contact-stamp" data-wi-opening>
                <Stamp />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="wi-wrap">
        {article && (
          <p className="wi-article-meta">
            WestCose Designs · <time dateTime={doc.revision}>{date}</time> ·{" "}
            {readingMinutes(doc)} min read ·{" "}
            <Link className="wi-text-link" href={routes.insights}>
              All field notes
            </Link>
          </p>
        )}
        {contact && (
          <address className="wi-contact-card">
            <span>WestCose Designs</span>
            <a href={emailHref}>{studioContact.email}</a>
            <span>
              Bakersfield, California / Working with teams across the US
            </span>
            <Link href={routes.brief}>Start a project ↗</Link>
          </address>
        )}
        <div className={article ? "wi-article-layout" : undefined}>
        {article && (
          <nav className="wi-article-contents" aria-label="In this article">
            <p className="wi-eyebrow">In this field note</p>
            {doc.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>
        )}
        <div className={article ? "wi-reading" : undefined} data-wi-reading={article ? "" : undefined}>
          <ContentSections
            sections={doc.sections}
            projects={content.projects}
            path={editorialPath(doc)}
          />
        </div>
        </div>
        {hero && article && (
          <section className="wi-article-evidence">
            <Artwork artwork={hero.hero} />
            <Link className="wi-text-link" href={projectUrl(hero.slug)}>
              Explore {hero.title} ↗
            </Link>
          </section>
        )}
        <RelatedContent
          title="Selected work."
          links={doc.relatedProjects.flatMap((slug) => {
            const project = content.projects.find((item) => item.slug === slug);
            return project
              ? [{ title: project.title, href: projectUrl(slug) }]
              : [];
          })}
        />
        <RelatedContent
          title="Relevant capabilities."
          links={doc.relatedServices.flatMap((slug) => {
            const service = content.services.find((item) => item.slug === slug);
            return service
              ? [{ title: service.title, href: serviceRoutes[slug] }]
              : [];
          })}
        />
        <RelatedContent
          title="From the field notes."
          links={doc.relatedArticles.flatMap((slug) => {
            const entry = editorials.find(
              (item) => item.type === "article" && item.slug === slug,
            );
            return entry
              ? [{ title: entry.title, href: editorialPath(entry) }]
              : [];
          })}
        />
        {doc.slug === "studio" && (
          <nav className="wi-editorial-utility" aria-label="More about the studio">
            <Link href={routes.capabilities}>Explore capabilities ↗</Link>
            <Link href={routes.insights}>Read the field notes ↗</Link>
          </nav>
        )}
        {doc.slug === "privacy-policy" && (
          <AnalyticsPreferences
            enabled={
              interiorPublicEnabled() &&
              isIndexableEnvironment() &&
              process.env.WESTCOSE_ANALYTICS_ENABLED === "1"
            }
          />
        )}
        {doc.slug !== "privacy-policy" && doc.slug !== "shop" && (
          <ProjectClose
            title={
              article
                ? "Put the thinking to work"
                : contact
                  ? "Or send the brief now"
                  : "Let’s make the next thing"
            }
          />
        )}
      </div>
    </article>
  );
}
