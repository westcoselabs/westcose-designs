import { NextRequest, NextResponse } from "next/server";
import { canonicalPath, legacyResponse, migrationEntry } from "./lib/release/migration";
import { siteConfig } from "./lib/seo/site";

export function proxy(request: NextRequest) {
  const url = new URL(request.url);
  const canonical = new URL(siteConfig.url);
  const host = request.headers.get("host")?.toLowerCase() ?? url.hostname;
  const publicHost = host === canonical.hostname || host === "www." + canonical.hostname;
  const path = url.pathname;
  const entry = migrationEntry(path);
  const method = request.method;
  const noIndex = !publicHost || process.env.VERCEL_ENV === "preview";
  if (method === "GET" || method === "HEAD") {
    if (entry?.decision === "gone") {
      return legacyResponse("This part of the store has closed.", "For help with an earlier order, contact the studio with your order number.", 410, path);
    }
    if (entry?.decision === "not-found") {
      return legacyResponse("Page not found", "Explore the work or contact the studio.", 404, path);
    }
    // The Next server may be behind an internal host and port. Compare the
    // externally requested origin and path to avoid a self-redirect loop.
    const scheme = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? url.protocol.slice(0,-1);
    const changeOrigin = publicHost && (host !== canonical.hostname || scheme === "http");
    if (publicHost) {
      url.hostname = canonical.hostname;
      url.port = "";
      url.protocol = "https:";
    }
    // Normalize aliases, slash and hostname together, preserving the query.
    url.pathname = entry?.destination ?? canonicalPath(path);
    if (changeOrigin || url.pathname !== path) return NextResponse.redirect(url, entry?.destination ? 301 : 308);
  }
  const response = NextResponse.next();
  if (noIndex || entry?.decision === "hold")
    response.headers.set("X-Robots-Tag", "noindex, follow");
  return response;
}
export const config = {matcher: ["/((?!_next/).*)"]};
