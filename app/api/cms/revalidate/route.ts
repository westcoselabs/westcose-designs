import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { verifyWebhook } from "@/lib/content/webhook";
import { CONTENT_TAG } from "@/lib/content/queries";
import { limitedBody } from "@/lib/content/http-body";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  };
  if (!process.env.SANITY_REVALIDATE_SECRET)
    return NextResponse.json({ ok: false }, { status: 503, headers });
  const body = await limitedBody(request, 16384);
  if (body === null)
    return NextResponse.json({ ok: false }, { status: 413, headers });
  const event = await verifyWebhook(
    body,
    request.headers.get(SIGNATURE_HEADER_NAME),
    {
      secret: process.env.SANITY_REVALIDATE_SECRET,
      projectId: process.env.SANITY_PROJECT_ID,
      dataset: process.env.SANITY_DATASET,
    },
  );
  if (!event) return NextResponse.json({ ok: false }, { status: 401, headers });
  if (!event.ignored) {
    // Immediate expiry also covers revoking approval, deleting an asset and unpublishing.
    revalidateTag(CONTENT_TAG, { expire: 0 });
    for (const path of event.paths) revalidatePath(path);
    // Invalidate every interior dependent; keep the locked homepage outside the scope.
    revalidatePath("/(interior)", "layout");
  }
  return NextResponse.json({ ok: true, ignored: event.ignored }, { headers });
}
