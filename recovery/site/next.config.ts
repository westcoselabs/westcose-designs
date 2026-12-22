import type { NextConfig } from "next";
import { securityHeaders } from "./lib/release/security-headers";

const config: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  turbopack: { root: process.cwd() },
  images: { unoptimized: true },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/work-media/:file*", headers: [{key:"Cache-Control", value:"public, max-age=31536000, immutable"}] },
    ];
  },
};
export default config;
