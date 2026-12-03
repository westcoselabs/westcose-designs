import fs from "node:fs/promises";
import path from "node:path";
import { interiorPreviewEnabled } from "@/lib/interior/release";
import manifest from "@/content/proof-media-manifest.json";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!interiorPreviewEnabled()) return new Response(null, { status: 404 });
  const { file } = await params;
  // Match the manifest, never a caller-controlled filesystem path.
  if (!manifest.some((asset) => asset.file === file))
    return new Response(null, { status: 404 });
  try {
    const bytes = await fs.readFile(
      path.join(process.cwd(), "content/proof-media", file),
    );
    return new Response(bytes, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, max-age=3600",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
