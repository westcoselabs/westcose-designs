import { cookies, draftMode } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { interiorPreviewEnabled } from "@/lib/interior/release";
import {
  createPreviewToken,
  PREVIEW_COOKIE,
  PREVIEW_SECONDS,
  sameSecret,
} from "@/lib/content/preview-token";
import { previewTarget } from "@/lib/content/preview-target";
import { limitedBody } from "@/lib/content/http-body";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const respond = (message: string, status: number) =>
    new NextResponse(message, {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  if (!interiorPreviewEnabled()) return respond("Not found", 404);
  let origin: URL;
  try {
    origin = new URL(request.headers.get("origin") || "");
  } catch {
    return respond("Invalid origin", 403);
  }
  // Next may normalize nextUrl to localhost behind a proxy; the browser's Host
  // must still match Origin exactly, including its port.
  if (
    !["https:", "http:"].includes(origin.protocol) ||
    origin.host !== request.headers.get("host")
  )
    return respond("Invalid origin", 403);
  const body = await limitedBody(request, 4096);
  if (body === null) return respond("Request too large", 413);
  const form = new URLSearchParams(body);
  const disable = form.get("action") === "disable";
  const destination = disable
    ? "/portfolio/"
    : previewTarget(form.get("type"), form.get("slug"));
  if (!destination) return respond("Invalid preview destination", 400);
  const secret = process.env.SANITY_PREVIEW_SECRET;
  if (!disable && (!secret || secret.length < 32))
    return respond("Preview is not configured", 503);
  if (!disable && !sameSecret(form.get("secret") || "", secret!))
    return respond("Preview access denied", 401);
  const mode = await draftMode();
  const jar = await cookies();
  if (disable) {
    mode.disable();
    jar.delete(PREVIEW_COOKIE);
  } else {
    mode.enable();
    jar.set(PREVIEW_COOKIE, createPreviewToken(secret!), {
      httpOnly: true,
      secure: origin.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: PREVIEW_SECONDS,
    });
  }
  const response = NextResponse.redirect(
    new URL(destination, origin.origin),
    303,
  );
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}
