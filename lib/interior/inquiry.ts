import type { ProjectInquiry } from "@/lib/validation/project-inquiry";
import type { ServiceSlug } from "./routes";
export const serviceInquiryTypes = {
  "brand-identity": "Brand Identity",
  "logo-design": "Logo Design",
  illustration: "Illustration",
  "apparel-merchandise": "Apparel Design",
  "packaging-labels": "Packaging & Labels",
  "print-design": "Business Cards, Flyers & Signs",
  "web-interface": "Web Design",
  "game-artwork": "Game Artwork",
} as const satisfies Record<ServiceSlug, ProjectInquiry["projectType"]>;
export function inquiryTypeForService(
  value: unknown,
): ProjectInquiry["projectType"] | undefined {
  return typeof value === "string" && Object.hasOwn(serviceInquiryTypes, value)
    ? serviceInquiryTypes[value as ServiceSlug]
    : undefined;
}
