import type { NextConfig } from "next";
import proofMedia from "./content/proof-media-manifest.json";
import serviceDesignMedia from "./lib/content/service-design-media.json";
import { securityHeaders } from "./lib/release/security-headers";

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  outputFileTracingIncludes: {
    "/website-design/media/*": ["./content/proof-media/web-interface/browser/*.webp"],
    "/api/capabilities": ["./output/pdf/westcose-capabilities-review.pdf"],
    "/api/proof-media/*": [...proofMedia.map(asset => asset.file), ...serviceDesignMedia].map(file => "./content/proof-media/" + file),
    "/api/proof-motion/*": ["./content/proof-motion/**/*"],
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
