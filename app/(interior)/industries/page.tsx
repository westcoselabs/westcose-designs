import { TransitionLink as Link } from "@/components/navigation/page-transition";
import Image from "next/image";
import { getContent } from "@/lib/content/repository";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialPath } from "@/lib/content/editorial-model";
import { PageHeading, ProjectClose } from "@/components/interior/primitives";
export const metadata = {
  title: "Design for Schools, Trade & Consumer Brands",
  description:
    "Explore WestCose design work and practical buying guidance for education, industrial and consumer businesses.",
  alternates: { canonical: "/industries/" },
};
export default async function IndustriesPage() {
  const docs = (await getEditorialContent()).filter(
    (doc) => doc.type === "industry",
  );
  const { projects } = await getContent();
  return (
    <div className="wi-ink">
      <div className="wi-wrap">
        <PageHeading
          ticket={[{ label: "Industries" }]}
          meta={`${docs.length} sectors`}
          eyebrow="Work in context"
          title={"Different worlds.\nConsidered design"}
        >
          <p>
            The audience and the application change the work. Explore the
            projects and decisions relevant to your organization.
          </p>
        </PageHeading>
        <div className="wi-sector-index">
          {docs.map((doc, index) => {
            const project = projects.find(item => item.slug === doc.heroProject);
            return <Link href={editorialPath(doc)} key={doc.id}>
              {project && <div className="wi-sector-index__art" style={{ background: project.surface }}><Image src={project.hero.smallSrc || project.hero.src} alt={project.hero.alt} width={project.hero.width} height={project.hero.height} sizes="(max-width: 760px) 90vw, 45vw" unoptimized /></div>}
              <div>
                <span className="wi-index-number">0{index + 1}</span>
                <p className="wi-eyebrow">{doc.eyebrow}</p>
                <h2>{doc.title}</h2>
                <p>{doc.summary}</p>
              </div>
                <span className="wi-text-link">Explore the sector ↗</span>
            </Link>
          })}
        </div>
        <ProjectClose />
      </div>
    </div>
  );
}
