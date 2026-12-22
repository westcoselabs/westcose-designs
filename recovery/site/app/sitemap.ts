import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site";
import { pages, projects } from "@/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.keys(pages).filter(path=>path!=="/return-policy/"),
    ...projects.map(p=>"/portfolio/"+p.slug+"/")].map(path=>({url:absoluteUrl(path)}));
}
