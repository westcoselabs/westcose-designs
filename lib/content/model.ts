import { z } from "zod";
import { serviceRoutes } from "../interior/routes";
import { canPublishDocument } from "./publication";
import { curateProjects } from "./curation";
export { canPublishDocument } from "./publication";

const text = z.string().trim().min(1).max(8000);
export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
export const publicationSchema = z.enum(["draft", "review", "approved"]);
export const serviceSlugSchema = z.enum(
  Object.keys(serviceRoutes) as [
    keyof typeof serviceRoutes,
    ...(keyof typeof serviceRoutes)[],
  ],
);
export const linkSchema = z.object({
  label: text,
  href: z
    .string()
    .max(2048)
    .refine((value) => {
      if (/^#[a-z0-9-]+$/.test(value)) return true;
      if (/^\/(?!\/)[a-z0-9/?=&%._-]*$/i.test(value) && !value.includes(".."))
        return true;
      try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password;
      } catch {
        return false;
      }
    }, "Use a relative site path, an anchor, or an HTTPS link."),
});
export const artworkSchema = z.object({
  src: text,
  fullSrc: text.optional(),
  smallSrc: text.optional(),
  alt: text,
  caption: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  inspectDetail: z.boolean().optional(),
  fit: z.enum(["contain", "cover"]).optional(),
  provenance: z.enum([
    "Original",
    "Generated",
    "Adapted",
    "Sourced",
    "Unverified",
  ]),
  approval: publicationSchema,
});
const heading = { title: text, description: text.optional() };
const base = { id: slugSchema, ...heading };
const step = z.object({
  label: text,
  title: text,
  description: text,
  artwork: artworkSchema,
});
const note = z.object({ title: text, text });
const motion = z.object({
  src: text,
  approval: publicationSchema,
  credit: text,
});
export const sectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("story"),
    ...base,
    paragraphs: z.array(text).min(1),
    credit: text.optional(),
    action: linkSchema.optional(),
    share: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("steps"),
    ...base,
    label: text,
    steps: z.array(step).min(1).max(10),
    notes: z.array(note).optional(),
    tone: z.enum(["paper", "ink"]).optional(),
    viewer: z.object({ poster: artworkSchema, motion }).optional(),
    comparison: z
      .object({
        first: z.object({ label: text, artwork: artworkSchema }),
        second: z.object({ label: text, artwork: artworkSchema }),
        description: text,
      })
      .optional(),
  }),
  z.object({
    type: z.literal("gallery"),
    ...base,
    items: z
        .array(z.object({ title: text, artwork: artworkSchema, anchor: slugSchema.optional() }))
      .min(1)
      .max(30),
  }),
  z.object({
    type: z.literal("deliverables"),
    ...base,
    items: z.array(z.object({ title: text, description: text })).min(1),
  }),
  z.object({
    type: z.literal("process"),
    ...base,
    items: z.array(z.object({ title: text, description: text })).min(1),
  }),
  z.object({
    type: z.literal("faq"),
    ...base,
    items: z.array(z.object({ question: text, answer: text })).min(1),
  }),
  z.object({
    type: z.literal("relatedProject"),
    ...base,
    project: slugSchema,
    label: text,
  }),
  z.object({ type: z.literal("media"), ...base, artwork: artworkSchema }),
  z.object({ type: z.literal("printStudy"), ...base, artwork: artworkSchema }),
  z.object({
    type: z.literal("graphics"),
    ...base,
    artwork: artworkSchema,
    noteTitle: text,
    paragraphs: z.array(text).min(1),
    detail: artworkSchema,
    wide: artworkSchema,
  }),
  z.object({
    type: z.literal("reel"),
    ...base,
    poster: artworkSchema,
    motion,
    chapters: z
      .array(z.object({ time: z.number().min(0), label: text }))
      .max(10),
  }),
  z.object({
    type: z.literal("credits"),
    ...base,
    items: z
      .array(
        z.object({ title: text, text, links: z.array(linkSchema).optional() }),
      )
      .min(1),
  }),
]);
export const seoSchema = z.object({
  title: text.optional(),
  description: text.optional(),
  noIndex: z.boolean().default(false),
  image: artworkSchema.optional(),
});
const common = {
  id: text,
  slug: slugSchema,
  title: text,
  summary: text,
  hero: artworkSchema,
  publication: publicationSchema,
  draft: z.boolean(),
  updatedAt: z.string().datetime().optional(),
  seo: seoSchema,
  opening: z.object({
    eyebrow: text,
    title: text,
    intro: text,
    action: linkSchema.optional(),
    note: text.optional(),
  }),
  sections: z.array(sectionSchema).max(30),
  close: z.object({ title: text, service: serviceSlugSchema.optional() }),
};
export const projectSchema = z
  .object({
    ...common,
    type: z.literal("project"),
    client: text,
    kind: z.enum(["feature", "plate"]),
    role: text,
    deliverables: z.array(text).min(1),
    status: text,
    services: z.array(serviceSlugSchema).min(1),
    industry: slugSchema,
    audiences: z.array(slugSchema).default([]),
    gallery: z.array(artworkSchema),
    surface: z.string().regex(/^#[0-9a-f]{6}$/i),
    openingDevice: z.enum([
      "district",
      "world",
      "plate",
      "editorial",
      "poster",
      "collection",
      "product",
      "trade",
    ]),
    relatedProjects: z.array(slugSchema).default([]),
  })
  .refine(
    (value) => value.kind !== "feature" || value.sections.length > 0,
    "A feature needs a story section.",
  );
export const serviceSchema = z.object({
  ...common,
  type: z.literal("service"),
  slug: serviceSlugSchema,
  relatedServices: z.array(serviceSlugSchema).default([]),
  composition: z.enum(["split", "ink", "sheet"]).default("split"),
});
export const contentDocumentSchema = z.union([projectSchema, serviceSchema]);
export type ContentProject = z.infer<typeof projectSchema>;
export type ContentService = z.infer<typeof serviceSchema>;
export type ContentDocument = z.infer<typeof contentDocumentSchema>;
export type ContentSection = z.infer<typeof sectionSchema>;
export type ContentCollection = {
  projects: ContentProject[];
  services: ContentService[];
  issues?: { id: string; message: string }[];
};

export function visibleContent(
  collection: ContentCollection,
  preview: boolean,
): ContentCollection {
  return {
    projects: curateProjects(
      collection.projects.filter((item) => preview || canPublishDocument(item)),
    ),
    services: collection.services.filter(
      (item) => preview || canPublishDocument(item),
    ),
    ...(preview && collection.issues?.length
      ? { issues: collection.issues }
      : {}),
  };
}

/** Only card fields cross the portfolio's client boundary. */
export function projectCard(project: ContentProject) {
  const {
    slug,
    title,
    client,
    kind,
    summary,
    role,
    deliverables,
    status,
    services,
    industry,
    audiences,
    hero,
    publication,
    surface,
  } = project;
  return {
    slug,
    title,
    client,
    kind,
    summary,
    role,
    deliverables,
    status,
    services,
    industry,
    audiences,
    hero,
    gallery: [],
    publication,
    surface,
  };
}
