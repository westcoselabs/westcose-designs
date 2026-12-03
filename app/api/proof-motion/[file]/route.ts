import fs from "node:fs/promises";
import path from "node:path";
import { interiorPreviewEnabled } from "@/lib/interior/release";

const files: Record<string, string> = {
  "pier-sign.glb": "model/gltf-binary",
  "world-reel.mp4": "video/mp4",
};
export const runtime = "nodejs";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!interiorPreviewEnabled() || !Object.hasOwn(files, file))
    return new Response(null, { status: 404 });
  try {
    const buffer = await fs.readFile(
      path.join(process.cwd(), "content/proof-motion", file),
    );
    const headers = new Headers({
      "Content-Type": files[file],
      "Cache-Control": "private, max-age=3600",
      "Accept-Ranges": "bytes",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    });
    const range = request.headers.get("range");
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2]))
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${buffer.length}` },
        });
      const start = match[1]
        ? Number(match[1])
        : Math.max(0, buffer.length - Number(match[2]));
      const end =
        match[1] && match[2]
          ? Math.min(Number(match[2]), buffer.length - 1)
          : buffer.length - 1;
      if (
        !Number.isSafeInteger(start) ||
        !Number.isSafeInteger(end) ||
        start > end ||
        start >= buffer.length
      )
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${buffer.length}` },
        });
      headers.set("Content-Range", `bytes ${start}-${end}/${buffer.length}`);
      headers.set("Content-Length", String(end - start + 1));
      return new Response(buffer.subarray(start, end + 1), {
        status: 206,
        headers,
      });
    }
    headers.set("Content-Length", String(buffer.length));
    return new Response(buffer, { headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}
