import { notFound } from "next/navigation";
import { ContentProject } from "@/components/interior/content-project";
import { projectUrl } from "@/lib/interior/routes";
import { projects, pageMeta, Trail } from "./catalog";

export type ProjectProps = {params:Promise<{slug:string}>};
export function getProject(slug:string) {
  return projects.find(item=>item.slug===slug.replace(/^(?:\(\.\))+/,"")) ?? notFound();
}
export async function projectMetadata({params}:ProjectProps) {
  const p=getProject((await params).slug);
  return pageMeta(projectUrl(p.slug), p.title+" · "+p.role, p.summary, p.hero.src);
}
export function ProjectStory({project}:{project:(typeof projects)[number]}) {
  return <>
    <Trail path={projectUrl(project.slug)} project={project.title} />
    <ContentProject project={project} contactHref="/contact-us/" />
  </>;
}
