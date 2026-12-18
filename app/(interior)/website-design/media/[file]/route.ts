import { readFile } from "node:fs/promises";
import path from "node:path";
import { getContentService } from "@/lib/content/repository";
import {
  interiorPreviewEnabled,
  interiorPublicEnabled,
} from "@/lib/interior/release";

// Only this service's prepared WebP captures live in this directory. They
// follow the service through authenticated preview and eventual publication.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const preview = interiorPreviewEnabled();
  if (
    !/^[a-z0-9-]+\.webp$/.test(file) ||
    (!preview &&
      !(interiorPublicEnabled() && (await getContentService("web-interface"))))
  ) {
    return new Response(null, { status: 404 });
  }
  try {
    const bytes = await readFile(
      /* turbopackIgnore: true */ path.join(
        process.cwd(),
        "content/proof-media/web-interface/browser",
        file,
      ),
    );
    return new Response(bytes, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": preview
          ? "private, max-age=3600"
          : "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return new Response(null, { status: 404 });
    throw error;
  }
}
