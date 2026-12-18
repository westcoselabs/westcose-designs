import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioExperience } from "@/components/interior/studio/studio-experience";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialMetadata } from "@/lib/content/editorial-metadata";
import "@/components/interior/service-designs/service-fonts.css";
import "@/components/interior/studio/studio.css";

async function studioDocument() {
  const pages = await getEditorialContent();
  return pages.find(page => page.type === "page" && page.slug === "studio");
}

export async function generateMetadata(): Promise<Metadata> {
  const studio = await studioDocument();
  return studio ? {
    ...editorialMetadata(studio),
    icons: { icon: "/brand/westcose-monogram.svg" },
  } : {};
}

export default async function StudioPage() {
  const studio = await studioDocument();
  if (!studio) notFound();
  return <StudioExperience />;
}
