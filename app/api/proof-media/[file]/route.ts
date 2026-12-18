import fs from "node:fs/promises";
import path from "node:path";
import { interiorPreviewEnabled } from "@/lib/interior/release";
import manifest from "@/content/proof-media-manifest.json";
import serviceDesignMedia from "@/lib/content/service-design-media.json";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!interiorPreviewEnabled()) return new Response(null, { status: 404 });
  const { file } = await params;
  // Match the manifest, never a caller-controlled filesystem path.
  const artwork = manifest.find((asset) => asset.id + ".webp" === file)?.file
    ?? serviceDesignMedia.find((asset) => path.posix.basename(asset) === file);
  if (!artwork) return new Response(null, { status: 404 });
  try {
    const bytes = await fs.readFile(
      // next.config.ts traces the exact files registered in the manifest.
      /* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ process.cwd(), "content/proof-media", artwork),
    );
    const svg = artwork.endsWith(".svg");
    return new Response(bytes, {
      headers: {
        "Content-Type": svg ? "image/svg+xml" : "image/webp",
        ...(svg && {
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        }),
        "Cache-Control": "private, max-age=3600",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
