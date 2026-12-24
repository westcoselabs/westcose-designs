import {
  defineArrayMember,
  defineField,
  defineType,
  type FieldDefinition,
} from "sanity";
import { serviceRoutes } from "../../lib/interior/routes";
import catalog from "../../content/review-media-catalog.json";

const requiredText = (name: string, title: string, multiline = false) =>
  defineField({
    name,
    title,
    type: multiline ? "text" : "string",
    validation: (r) => r.required(),
  });
const copy = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    of: [{ type: "text" }],
    validation: (r) => r.required().min(1),
  });
const image = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "artwork",
    validation: (r) => r.required(),
  });
const items = (type: string, title = "Items") =>
  defineField({
    name: "items",
    title,
    type: "array",
    of: [{ type }],
    validation: (r) => r.required().min(1),
  });
const serviceOptions = Object.keys(serviceRoutes).map((value) => ({
  title: value.replaceAll("-", " "),
  value,
}));
const publication = (name = "publication") =>
  defineField({
    name,
    title: name === "approval" ? "Asset approval" : "Editorial approval",
    type: "string",
    initialValue: "draft",
    options: {
      list: [
        { title: "Draft", value: "draft" },
        { title: "Ready for review", value: "review" },
        { title: "Approved for publication", value: "approved" },
      ],
      layout: "radio",
    },
    validation: (r) => r.required(),
  });
const base: FieldDefinition[] = [
  defineField({
    name: "id",
    title: "Section anchor",
    type: "string",
    description:
      "Stable lower-case anchor, for example identity-family. Keep it when editing the title.",
    validation: (r) => r.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  }),
  requiredText("title", "Heading (line breaks are supported)", true),
  defineField({ name: "description", title: "Introduction", type: "text" }),
];
const section = (name: string, title: string, fields: FieldDefinition[]) =>
  defineType({
    name,
    title,
    type: "object",
    fields: [...base, ...fields],
    preview: {
      select: { title: "title" },
      prepare: ({ title: value }) => ({
        title: value || title,
        subtitle: title,
      }),
    },
  });

const artwork = defineType({
  name: "artwork",
  title: "Artwork",
  type: "object",
  fields: [
    publication("approval"),
    defineField({
      name: "source",
      title: "Artwork source",
      type: "string",
      initialValue: "review",
      options: {
        list: [
          { title: "Protected review library", value: "review" },
          { title: "Approved public Sanity image", value: "sanity" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "reviewId",
      title: "Review artwork",
      type: "string",
      options: { list: catalog },
      hidden: ({ parent }) => parent?.source !== "review",
      validation: (r) =>
        r.custom((value, context) =>
          (context.parent as { source?: string })?.source === "review" && !value
            ? "Select review artwork."
            : true,
        ),
    }),
    defineField({
      name: "image",
      title: "Approved public image",
      type: "image",
      description:
        "Uploads are publicly accessible on Sanity’s CDN. Upload only assets already approved for public distribution. Keep private review artwork in the review library.",
      hidden: ({ parent }) =>
        parent?.source !== "sanity" || parent?.approval !== "approved",
      validation: (r) =>
        r.custom((value, context) =>
          (context.parent as { source?: string })?.source === "sanity" &&
          !value?.asset
            ? "Approve this asset, then choose its public image."
            : true,
        ),
    }),
    requiredText("alt", "Alt text"),
    requiredText("caption", "Caption and attribution", true),
    defineField({
      name: "provenance",
      title: "Provenance",
      type: "string",
      options: { list: ["Original", "Generated", "Adapted", "Sourced"] },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "fit",
      title: "Artwork fit",
      type: "string",
      initialValue: "contain",
      options: { list: ["contain", "cover"] },
    }),
  ],
  preview: { select: { title: "alt", subtitle: "approval", media: "image" } },
});
const link = defineType({
  name: "editorialLink",
  title: "Link",
  type: "object",
  fields: [
    requiredText("label", "Label"),
    defineField({
      name: "href",
      title: "Destination",
      type: "string",
      description:
        "Canonical relative path with trailing slash, section anchor, or HTTPS URL.",
      validation: (r) =>
        r
          .required()
          .custom((value) =>
            !value ||
            (/^(?:\/(?!\/)[a-z0-9/?=&%._-]*|#[a-z0-9-]+|https:\/\/[^\s]+)$/i.test(
              value,
            ) &&
              !value.includes(".."))
              ? true
              : "Use a relative path, anchor or HTTPS URL.",
          ),
    }),
  ],
});
const motion = defineType({
  name: "reviewMotion",
  title: "Protected motion asset",
  type: "object",
  fields: [
    defineField({
      name: "reviewId",
      title: "Asset",
      type: "string",
      options: {
        list: [
          { title: "Pier sign model", value: "pier-sign" },
          { title: "World artwork reel", value: "world-reel" },
        ],
      },
      validation: (r) => r.required(),
    }),
    requiredText("credit", "Caption and credits", true),
  ],
  description:
    "Review only. Public media delivery and approval are a separate release step.",
});
const pair = defineType({
  name: "editorialPair",
  title: "Item",
  type: "object",
  fields: [
    requiredText("title", "Title"),
    requiredText("description", "Description", true),
  ],
});
const sections = [
  section("story", "Story", [
    copy("paragraphs", "Paragraphs"),
    defineField({ name: "credit", title: "Credit", type: "text" }),
    defineField({ name: "action", title: "Action", type: "editorialLink" }),
    defineField({
      name: "share",
      title: "Show copy-link action",
      type: "boolean",
    }),
  ]),
  section("steps", "Artwork demonstration", [
    requiredText("label", "Accessible demonstration label"),
    defineField({
      name: "steps",
      type: "array",
      of: [{ type: "artworkStep" }],
      validation: (r) => r.required().min(1).max(10),
    }),
    defineField({
      name: "notes",
      title: "Annotations",
      type: "array",
      of: [{ type: "annotation" }],
    }),
    defineField({
      name: "tone",
      title: "Surface",
      type: "string",
      options: { list: ["paper", "ink"] },
    }),
    defineField({
      name: "viewer",
      title: "Optional model viewer",
      type: "object",
      fields: [
        image("poster", "Poster"),
        defineField({ name: "motion", type: "reviewMotion" }),
      ],
    }),
  ]),
  section("gallery", "Artwork gallery", [items("galleryItem")]),
  section("deliverables", "Deliverables", [items("editorialPair")]),
  section("process", "Process", [items("editorialPair")]),
  section("faq", "Questions and answers", [items("questionAnswer")]),
  section("relatedProject", "Featured related project", [
    defineField({
      name: "project",
      title: "Project",
      type: "reference",
      to: [{ type: "project" }],
      weak: true,
      validation: (r) => r.required(),
    }),
    requiredText("label", "Link label"),
  ]),
  section("media", "Full artwork", [image("artwork", "Artwork")]),
  section("graphics", "Artwork and application", [
    image("artwork", "Primary artwork"),
    requiredText("noteTitle", "Note heading"),
    copy("paragraphs", "Explanation"),
    image("detail", "Detail"),
    image("wide", "Wide application"),
  ]),
  section("reel", "Artwork reel", [
    image("poster", "Poster"),
    defineField({
      name: "motion",
      type: "reviewMotion",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "chapters",
      title: "Chapters",
      type: "array",
      of: [{ type: "reelChapter" }],
      validation: (r) => r.max(10),
    }),
  ]),
  section("credits", "Credits", [items("credit")]),
];
const common: FieldDefinition[] = [
  requiredText("title", "Title"),
  defineField({
    name: "slug",
    title: "Canonical slug",
    type: "slug",
    options: { source: "title", maxLength: 100 },
    validation: (r) =>
      r
        .required()
        .custom((value) =>
          value?.current && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current)
            ? true
            : "Use a lower-case hyphenated slug.",
        ),
  }),
  publication(),
  requiredText("summary", "Buyer summary", true),
  image("hero", "Hero artwork"),
  defineField({
    name: "opening",
    title: "Opening",
    type: "object",
    fields: [
      requiredText("eyebrow", "Eyebrow"),
      requiredText("title", "Headline (line breaks are supported)", true),
      requiredText("intro", "Introduction", true),
      defineField({
        name: "action",
        title: "Optional action",
        type: "editorialLink",
      }),
      defineField({ name: "note", title: "Optional note", type: "string" }),
    ],
    validation: (r) => r.required(),
  }),
  defineField({
    name: "sections",
    title: "Story sections",
    type: "array",
    of: sections.map((s) => defineArrayMember({ type: s.name })),
    validation: (r) =>
      r
        .required()
        .max(30)
        .custom((value) => {
          const ids = (value || []).map((item) => (item as { id?: string }).id);
          return new Set(ids).size === ids.length
            ? true
            : "Section anchors must be unique.";
        }),
  }),
  defineField({
    name: "close",
    title: "Closing invitation",
    type: "object",
    fields: [
      requiredText("title", "Heading"),
      defineField({
        name: "service",
        title: "Brief preselection",
        type: "string",
        options: { list: serviceOptions },
      }),
    ],
    validation: (r) => r.required(),
  }),
  defineField({
    name: "seo",
    title: "Search and sharing",
    type: "object",
    fields: [
      defineField({
        name: "title",
        title: "Search title",
        type: "string",
        validation: (r) => r.max(70).warning(),
      }),
      defineField({
        name: "description",
        title: "Search description",
        type: "text",
        validation: (r) => r.max(180).warning(),
      }),
      defineField({
        name: "noIndex",
        title: "Exclude from search",
        type: "boolean",
        initialValue: false,
      }),
      defineField({
        name: "image",
        title: "Optional social image",
        type: "artwork",
      }),
    ],
    initialValue: { noIndex: false },
    validation: (r) => r.required(),
  }),
  defineField({
    name: "orderRank",
    title: "Collection order",
    type: "number",
    initialValue: 100,
  }),
  defineField({
    name: "internalNotes",
    title: "Private review notes",
    type: "text",
    description: "For editorial use only. Never returned in page content.",
  }),
];
const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  initialValue: {
    publication: "draft",
    kind: "plate",
    openingDevice: "plate",
    surface: "#e5e0d4",
    gallery: [],
    relatedProjects: [],
  },
  fields: [
    ...common,
    requiredText("client", "Client / organization"),
    defineField({
      name: "kind",
      title: "Format",
      type: "string",
      options: {
        list: [
          { title: "Feature case study", value: "feature" },
          { title: "Visual project", value: "plate" },
        ],
      },
      validation: (r) => r.required(),
    }),
    requiredText("role", "WestCose role"),
    copy("deliverables", "Scope / deliverables"),
    requiredText("status", "Project status"),
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      of: [{ type: "reference", to: [{ type: "service" }], weak: true }],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "industry",
      title: "Sector",
      type: "string",
      options: {
        list: [
          { title: "Education & institutions", value: "education" },
          { title: "Consumer & lifestyle", value: "consumer-lifestyle" },
          { title: "Industrial & trade", value: "industrial-trade" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "gallery",
      title: "Additional artwork",
      type: "array",
      of: [{ type: "artwork" }],
      initialValue: [],
    }),
    defineField({
      name: "surface",
      title: "Artwork surface color",
      type: "string",
      validation: (r) => r.required().regex(/^#[0-9a-f]{6}$/i),
    }),
    defineField({
      name: "openingDevice",
      title: "Approved opening composition",
      type: "string",
      options: {
        list: [
          { title: "District identity", value: "district" },
          { title: "World artwork", value: "world" },
          { title: "Visual project", value: "plate" },
          { title: "Editorial", value: "editorial" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "relatedProjects",
      title: "Related work",
      type: "array",
      of: [{ type: "reference", to: [{ type: "project" }], weak: true }],
    }),
  ],
  preview: { select: { title: "title", subtitle: "publication" } },
});
const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  initialValue: { publication: "draft", relatedServices: [] },
  fields: [
    ...common.map((field) =>
      field.name === "slug"
        ? defineField({
            name: "slug",
            title: "Canonical service slug",
            type: "slug",
            description: "Use an existing service key from the route registry.",
            validation: (r) =>
              r
                .required()
                .custom((value) =>
                  value?.current && Object.hasOwn(serviceRoutes, value.current)
                    ? true
                    : "Choose a service key listed in docs/08.",
                ),
          })
        : field,
    ),
    defineField({
      name: "relatedServices",
      title: "Related services",
      type: "array",
      of: [{ type: "reference", to: [{ type: "service" }], weak: true }],
    }),
  ],
  preview: { select: { title: "title", subtitle: "publication" } },
});

export const schemaTypes = [
  artwork,
  link,
  motion,
  pair,
  defineType({
    name: "artworkStep",
    title: "Artwork step",
    type: "object",
    fields: [
      requiredText("label", "Tab label"),
      requiredText("title", "Heading"),
      requiredText("description", "Explanation", true),
      image("artwork", "Artwork"),
    ],
  }),
  defineType({
    name: "annotation",
    title: "Annotation",
    type: "object",
    fields: [
      requiredText("title", "Title"),
      requiredText("text", "Note", true),
    ],
  }),
  defineType({
    name: "galleryItem",
    title: "Gallery item",
    type: "object",
    fields: [requiredText("title", "Title"), image("artwork", "Artwork"),
      defineField({ name: "anchor", title: "Gallery link anchor", type: "string", validation: rule => rule.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) }),
    ],
  }),
  defineType({
    name: "questionAnswer",
    title: "Question",
    type: "object",
    fields: [
      requiredText("question", "Question"),
      requiredText("answer", "Answer", true),
    ],
  }),
  defineType({
    name: "credit",
    title: "Credit",
    type: "object",
    fields: [
      requiredText("title", "Credit category"),
      requiredText("text", "Attribution", true),
      defineField({
        name: "links",
        title: "Source links",
        type: "array",
        of: [{ type: "editorialLink" }],
      }),
    ],
  }),
  defineType({
    name: "reelChapter",
    title: "Chapter",
    type: "object",
    fields: [
      requiredText("label", "Label"),
      defineField({
        name: "time",
        title: "Time in seconds",
        type: "number",
        validation: (r) => r.required().min(0),
      }),
    ],
  }),
  ...sections,
  project,
  service,
];
