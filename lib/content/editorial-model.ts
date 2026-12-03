import { z } from "zod";
import {
  publicationSchema,
  slugSchema,
  serviceSlugSchema,
  sectionSchema,
  seoSchema,
} from "./model";

export const editorialSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["industry", "article", "page"]),
  slug: slugSchema,
  title: z.string().min(1),
  eyebrow: z.string().min(1),
  summary: z.string().min(1),
  publication: publicationSchema,
  draft: z.boolean(),
  revision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: seoSchema,
  heroProject: slugSchema.optional(),
  proofProjectMinimum: z.number().int().min(1).max(2).default(2),
  sections: z.array(sectionSchema).min(1),
  relatedProjects: z.array(slugSchema).default([]),
  relatedServices: z.array(serviceSlugSchema).default([]),
  relatedArticles: z.array(slugSchema).default([]),
});
export type EditorialDocument = z.infer<typeof editorialSchema>;
export function editorialPath(doc: Pick<EditorialDocument, "type" | "slug">) {
  return doc.type === "industry"
    ? `/industries/${doc.slug}/`
    : doc.type === "article"
      ? `/insights/${doc.slug}/`
      : `/${doc.slug}/`;
}
export function readingMinutes(doc: EditorialDocument) {
  const text = doc.sections.flatMap((section) =>
    section.type === "story"
      ? [section.title, ...section.paragraphs]
      : [section.title, section.description || ""],
  );
  return Math.max(1, Math.ceil(text.join(" ").split(/\s+/).length / 200));
}
