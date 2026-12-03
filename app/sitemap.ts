import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo/site";
import { interiorPublicEnabled } from "@/lib/interior/release";
import { getPublicContent } from "@/lib/content/repository";
import { publicRoutes } from "@/lib/content/public-routes";
import { editorialSchema } from "@/lib/content/editorial-model";
import editorials from "@/content/editorial-pages.json";
import capabilities from "@/content/capabilities.json";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = interiorPublicEnabled()
    ? publicRoutes(
        await getPublicContent(),
        editorials.map((doc) => editorialSchema.parse(doc)),
        capabilities.publication === "approved",
      )
    : ["/"];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
