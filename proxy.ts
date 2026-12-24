import { NextRequest, NextResponse } from "next/server";
import { homeAnchors } from "@/lib/home/anchors";
import {
  interiorPreviewEnabled,
  interiorPublicEnabled,
  interiorRoutesEnabled,
  isIndexableEnvironment,
} from "@/lib/interior/release";
import {
  canonicalPath,
  migrationEntry,
  legacyResponse,
} from "@/lib/release/migration";

/** Preview protection covers HTML, private media, APIs and image optimization. */
export function proxy(request: NextRequest) {
  const safeMethod = request.method === "GET" || request.method === "HEAD";
  // Old bookmarks still have a destination when the interior site is off.
  // Only these two public entry points redirect. No draft routes are served.
  const homeAlias = safeMethod && !interiorRoutesEnabled()
    ? request.nextUrl.pathname.match(/^\/(work|shop)\/?$/)?.[1]
    : undefined;
  const proofPath =
    /^\/(?:portfolio|work|services|logo-design|illustration-design|website-design|studio|process|start-a-project|contact-us|contact|privacy-policy|westcose-labs|shop|industries|insights|capabilities|preview|api\/cms\/preview|api\/proof-media|api\/proof-motion|api\/capabilities)(?:\/|$)/.test(
      request.nextUrl.pathname,
    );
  const privatePath =
    /^\/(?:preview|api\/cms\/preview|api\/proof-media|api\/proof-motion)(?:\/|$)/.test(
      request.nextUrl.pathname,
    );
  const legacy = migrationEntry(request.nextUrl.pathname);
  const needsInteriors =
    proofPath || Boolean(legacy && legacy.decision !== "preserve");
  if (
    (privatePath && !interiorPreviewEnabled()) ||
    (needsInteriors && !interiorRoutesEnabled() && !homeAlias)
  )
    return new NextResponse("Not found", {
      status: 404,
      headers: {
        "X-Robots-Tag": "noindex",
        "Cache-Control": "private, no-store",
      },
    });
  const preview =
    process.env.VERCEL_ENV === "preview" ||
    process.env.WESTCOSE_INTERIOR_PREVIEW === "1";
  const signedWebhook =
    request.method === "POST" &&
    /^\/api\/cms\/revalidate\/?$/.test(request.nextUrl.pathname);
  if (preview && process.env.NODE_ENV !== "development" && !signedWebhook) {
    const username = process.env.WESTCOSE_PREVIEW_USER;
    const password = process.env.WESTCOSE_PREVIEW_PASSWORD;
    let authenticated = false;
    try {
      const authorization = request.headers.get("authorization");
      if (authorization?.startsWith("Basic ") && username && password) {
        authenticated =
          atob(authorization.slice(6)) === `${username}:${password}`;
      }
    } catch {
      /* malformed authorization is an unauthenticated request */
    }
    if (!authenticated)
      return new NextResponse("Private preview", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="WestCose preview", charset="UTF-8"',
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": "private, no-store",
        },
      });
  }
  if (homeAlias) {
    const home = new URL(request.url);
    home.pathname = "/";
    home.hash = homeAlias === "work" ? homeAnchors.work : homeAnchors.shop;
    const redirect = NextResponse.redirect(home, 307);
    redirect.headers.set("Cache-Control", "private, no-store");
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  }
  if (safeMethod && interiorRoutesEnabled() && legacy?.decision === "gone")
    return legacyResponse(
      "This part of the store has closed.",
      "This page is no longer available. For help with an earlier order, contact the studio. You can still explore the design work and find current shop information below.",
      410,
      request.nextUrl.pathname,
    );
  if (safeMethod && interiorRoutesEnabled() && legacy?.decision === "not-found")
    return legacyResponse(
      "That page isn’t here.",
      "Use the links below to find the studio, the work or help with an earlier order.",
      404,
      request.nextUrl.pathname,
    );
  // A plain URL preserves the destination's slash. NextURL carries the incoming slash policy.
  const url = new URL(request.url);
  let redirectStatus: 301 | 308 = 308;
  if (
    safeMethod &&
    interiorRoutesEnabled() &&
    legacy?.decision === "redirect" &&
    legacy.destination
  ) {
    const [pathname, fragment] = legacy.destination.split("#");
    url.pathname = pathname;
    if (fragment) url.hash = fragment;
    redirectStatus = 301;
  } else {
    url.pathname = canonicalPath(url.pathname);
  }
  const host = request.headers.get("host")?.toLowerCase() ?? url.hostname;
  const isDomain = host === "westcosedesigns.com" || host === "www.westcosedesigns.com";
  const scheme = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? url.protocol.slice(0, -1);
  const canonicalHost = interiorPublicEnabled() && isDomain;
  if (canonicalHost) {
    url.hostname = "westcosedesigns.com";
    url.protocol = "https:";
    url.port = "";
  }
  if (url.pathname !== request.nextUrl.pathname || (canonicalHost && (host !== url.hostname || scheme === "http"))) {
    const redirect = NextResponse.redirect(url, redirectStatus);
    if (!isDomain || preview || !isIndexableEnvironment())
      redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (preview) redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  if (safeMethod && interiorRoutesEnabled() && legacy) {
    if (legacy.decision === "hold" && legacy.title && legacy.description)
      return legacyResponse(
        legacy.title,
        legacy.description,
        200,
        url.pathname,
      );
  }
  const headers = new Headers(request.headers);
  headers.set("x-westcose-path", url.pathname);
  const response = NextResponse.next({ request: { headers } });
  if (preview || request.cookies.has("westcose_editor_preview"))
    response.headers.set("Cache-Control", "private, no-store");
  if (!isDomain || preview || !isIndexableEnvironment())
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = { matcher: ["/((?!_next/static|favicon.ico).*)"] };
