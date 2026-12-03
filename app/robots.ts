import type { MetadataRoute } from "next";

import { absoluteUrl, siteConfig } from "@/lib/seo/site";
import { isIndexableEnvironment } from "@/lib/interior/release";

export default function robots(): MetadataRoute.Robots {
  const indexable = isIndexableEnvironment();

  return {
    rules: {
      userAgent: "*",
      ...(indexable ? { allow: "/" } : { disallow: "/" }),
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteConfig.url,
  };
}
