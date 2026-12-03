import { projectUrl, serviceRoutes } from "../interior/routes";
import { slugSchema } from "./model";
export function previewTarget(type: unknown, slug: unknown) {
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) return null;
  if (type === "project") return projectUrl(parsed.data);
  if (type === "service" && Object.hasOwn(serviceRoutes, parsed.data))
    return serviceRoutes[parsed.data as keyof typeof serviceRoutes];
  return null;
}
