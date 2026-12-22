import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageTrail } from "@/components/interior/page-trail";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  interiorRoutesEnabled,
  interiorPublicEnabled,
  isIndexableEnvironment,
} from "@/lib/interior/release";
import "@/styles/interiors.css";
import "@/styles/interior-editorial.css";
import "@/styles/interior-motion.css";
import "@/styles/interior-premium.css";
import "@/styles/interior-refinement.css";
import "@/styles/brand-showcase.css";
import { InteriorMotion } from "@/components/interior/interior-motion";
import { InteriorChoreography } from "@/components/interior/motion/interior-choreography";
import { InteriorNavTheme } from "@/components/navigation/interior-nav-theme";
import { contentIsPreview } from "@/lib/content/repository";

export const dynamic = "force-dynamic";
export function generateMetadata(): Metadata {
  const index = interiorPublicEnabled() && isIndexableEnvironment();
  return { robots: { index, follow: index } };
}
export default async function InteriorLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!interiorRoutesEnabled()) notFound();
  const editing =
    process.env.WESTCOSE_CONTENT_SOURCE === "sanity" &&
    (await contentIsPreview());
  return (
    <main id="main-content" tabIndex={-1} className="wc-interior">
      {editing && (
        <aside className="wi-editor-bar" aria-label="Editorial preview">
          <span>Private draft preview · unpublished content</span>
          <form method="post" action="/api/cms/preview/">
            <input type="hidden" name="action" value="disable" />
            <button type="submit">Exit draft preview</button>
          </form>
        </aside>
      )}
      <PageTrail path={(await headers()).get("x-westcose-path") ?? ""} />
      {children}
      <InteriorMotion />
      <InteriorChoreography />
      <InteriorNavTheme />
    </main>
  );
}
