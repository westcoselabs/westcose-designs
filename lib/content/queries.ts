/** Explicit document projection: editorial review notes never enter a page payload. */
export const contentQuery = `*[_type in ["project", "service"]] | order(orderRank asc, title asc) {
  _id, _originalId, _type, _updatedAt, title, slug, summary, hero, publication, seo,
  opening, close, client, kind, role, deliverables, status, industry, audiences, gallery,
  surface, openingDevice,
  "services": services[]{"slug": @->slug.current, "ref": _ref},
  "relatedServices": relatedServices[]{"slug": @->slug.current, "ref": _ref},
  "relatedProjects": relatedProjects[]->slug.current,
  sections[]{..., _type == "relatedProject" => {"project": project->slug.current}}
}`;
export const CONTENT_TAG = "westcose-content";
