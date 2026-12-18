import { TransitionLink as Link } from "@/components/navigation/page-transition";
import Image from "next/image";
import { getContent } from "@/lib/content/repository";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialPath, readingMinutes } from "@/lib/content/editorial-model";
import { PageHeading, ProjectClose } from "@/components/interior/primitives";
export const metadata = {
  title: "Design Field Notes",
  description:
    "Practical notes on identity, apparel artwork, packaging and game assets, grounded in WestCose projects.",
  alternates: { canonical: "/insights/" },
};
export default async function InsightsPage() {
  const articles = (await getEditorialContent()).filter(
    (doc) => doc.type === "article",
  );
  const featured = articles[0];
  const hero = (await getContent()).projects.find(project => project.slug === featured?.heroProject)?.hero;
  return (
    <div className="wi-paper wi-insights-page">
      <div className="wi-wrap">
        <PageHeading
          ticket={[{ label: "Insights" }]}
          meta={`${articles.length} field notes`}
          eyebrow="WestCose / Field notes"
          title={"Thinking behind\nthe work"}
        >
          <p>
            Practical decisions, drawn from real projects. A closer look at how
            artwork becomes something useful.
          </p>
        </PageHeading>
        {featured && <Link className="wi-feature-note" href={editorialPath(featured)}>
          {hero && <div className="wi-feature-note__art"><Image src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} sizes="(max-width: 760px) 90vw, 50vw" unoptimized /></div>}
          <div><p className="wi-eyebrow">Featured field note · {readingMinutes(featured)} min read</p><h2>{featured.title}</h2><p>{featured.summary}</p><span className="wi-text-link">Read the field note ↗</span></div>
        </Link>}
        <div className="wi-notes-index">
          {articles.slice(1).map((doc, index) => (
            <Link href={editorialPath(doc)} key={doc.id}>
              <span className="wi-index-number">0{index + 2}</span>
              <div>
                <p className="wi-eyebrow">
                  {doc.eyebrow.replace("Field notes / ", "")} ·{" "}
                  {readingMinutes(doc)} min read
                </p>
                <h2>{doc.title}</h2>
                <p>{doc.summary}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <ProjectClose title="Bring a question. We’ll start there" />
      </div>
    </div>
  );
}
