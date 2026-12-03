import "server-only";
import { cache } from "react";
import data from "@/content/editorial-pages.json";
import { editorialSchema } from "./editorial-model";
import { canPublishDocument } from "./publication";
import { contentIsPreview, getContent } from "./repository";

export const getEditorialContent = cache(async () => {
  const preview = await contentIsPreview();
  const { projects } = await getContent();
  return data
    .map((value) => editorialSchema.parse(value))
    .filter((doc) => {
      if (!preview && !canPublishDocument(doc)) return false;
      if (
        doc.heroProject &&
        !projects.some((project) => project.slug === doc.heroProject)
      )
        return false;
      return (
        doc.type !== "industry" ||
        doc.relatedProjects.filter((slug) =>
          projects.some((project) => project.slug === slug),
        ).length >= doc.proofProjectMinimum
      );
    });
});
