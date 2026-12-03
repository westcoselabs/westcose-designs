/** One gate for full pages, relationships, cards, metadata, sitemap and exports. */
export function canPublishDocument<
  T extends { publication: string; draft?: boolean },
>(value: T) {
  if (value.draft || value.publication !== "approved") return false;
  function approved(node: unknown): boolean {
    if (!node || typeof node !== "object") return true;
    if (Array.isArray(node)) return node.every(approved);
    const object = node as Record<string, unknown>;
    if (object.provenance === "Unverified") return false;
    if (
      "approval" in object &&
      (object.approval !== "approved" ||
        typeof object.src !== "string" ||
        [object.src, object.fullSrc, object.smallSrc].some(
          (src) =>
            typeof src === "string" &&
            (src.startsWith("/api/") ||
              src.startsWith("//") ||
              (!src.startsWith("/") && !src.startsWith("https://"))),
        ))
    )
      return false;
    return Object.values(object).every(approved);
  }
  return approved(value);
}
