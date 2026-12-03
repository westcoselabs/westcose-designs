import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentProject } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { ContentProject } from "@/components/interior/content-project";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getContentProject((await params).slug);
  return project ? contentMetadata(project) : { title: "Project not found" };
}
export default async function ProjectPage({ params }: Props) {
  const project = await getContentProject((await params).slug);
  if (!project) notFound();
  return (
    <ContentProject
      project={project}
    />
  );
}
