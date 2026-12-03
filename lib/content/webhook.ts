import { isValidSignature, decodeSignatureHeader } from "@sanity/webhook";
import { z } from "zod";
import { slugSchema } from "./model";
import { projectUrl, serviceRoutes } from "../interior/routes";
const payloadSchema = z.object({
  projectId: z.string(),
  dataset: z.string(),
  id: z.string().min(1).max(200),
  type: z.enum(["project", "service"]),
  beforeSlug: slugSchema.nullish(),
  afterSlug: slugSchema.nullish(),
});
export async function verifyWebhook(
  body: string,
  signature: string | null,
  config: { secret?: string; projectId?: string; dataset?: string },
  now = Date.now(),
) {
  if (
    !signature ||
    !config.secret ||
    config.secret.length < 32 ||
    !config.projectId ||
    !config.dataset
  )
    return null;
  try {
    const { timestamp } = decodeSignatureHeader(signature);
    if (Math.abs(now - timestamp) > 5 * 60 * 1000) return null;
    if (!(await isValidSignature(body, signature, config.secret))) return null;
    const parsed = payloadSchema.safeParse(JSON.parse(body));
    if (
      !parsed.success ||
      parsed.data.projectId !== config.projectId ||
      parsed.data.dataset !== config.dataset
    )
      return null;
    if (/^(drafts|versions)\./.test(parsed.data.id))
      return { ignored: true, paths: [] };
    const paths = new Set([
      "/portfolio/",
      "/services/",
      "/sitemap.xml",
      "/capabilities/",
    ]);
    for (const slug of [parsed.data.beforeSlug, parsed.data.afterSlug]) {
      if (!slug) continue;
      if (parsed.data.type === "project") paths.add(projectUrl(slug));
      else if (Object.hasOwn(serviceRoutes, slug))
        paths.add(serviceRoutes[slug as keyof typeof serviceRoutes]);
    }
    return { ignored: false, paths: [...paths] };
  } catch {
    return null;
  }
}
