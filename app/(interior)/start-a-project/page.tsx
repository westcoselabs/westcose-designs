import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Sparkle } from "@phosphor-icons/react/ssr";
import { ProjectBriefForm } from "@/components/forms/project-brief-form";
import { emailHref, studioContact } from "@/lib/contact";
import { getContentProject } from "@/lib/content/repository";
import { formerSchools, schoolCollection, schoolArtwork } from "@/lib/content/greenfield";
import { slugSchema } from "@/lib/content/model";
import { inquiryTypeForService } from "@/lib/interior/inquiry";
import "@/styles/studio-brief.css";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Tell Brandon Francis about your project and where the design will be used.",
  alternates: { canonical: "/start-a-project/" },
};

export default async function BriefPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; project?: string }>;
}) {
  const { service, project } = await searchParams;
  const slug = slugSchema.safeParse(project);
  const school = slug.success ? formerSchools.get(slug.data) : undefined;
  const reference = slug.success ? await getContentProject(school ? schoolCollection : slug.data) : undefined;
  const item = school && reference ? schoolArtwork(reference).find(s => s.anchor === school) : undefined;
  const initialProjectType = inquiryTypeForService(service ?? reference?.close.service) ?? "Not Sure Yet";

  return (
    <div className="studio-brief wi-ink">
      <div className="sb-layout">
        <section className="sb-intro" aria-labelledby="brief-title">
          <Image
            className="sb-photo"
            src="/api/proof-media/westcose-summer-2026-westcose-designs-studio.webp"
            alt="" fill unoptimized priority
          />
          <div className="sb-copy">
            <h1 id="brief-title" tabIndex={-1} className="sb-kicker"><Sparkle weight="fill" aria-hidden />Start a project</h1>
            <div className="sb-display">Tell me what<br />you need made<span>.</span></div>
            <p>A few lines are enough. I’ll read your brief and reply with a few questions or a quote if I have everything I need.</p>
            <a className="sb-email" href={emailHref}>
              <Image
                src="/api/proof-media/studio-headshot-small.webp"
                alt="" width={48} height={48} unoptimized
              />
              <span>Email Brandon<small>{studioContact.email}</small></span>
              <ArrowUpRight aria-hidden />
            </a>
          </div>
        </section>
        <div className="sb-composer">
          <ProjectBriefForm
            variant="studio"
            initialProjectType={initialProjectType}
            reference={reference && {
              title: item?.title ?? reference.title,
              slug: reference.slug,
              image: item?.artwork.smallSrc ?? reference.hero.smallSrc ?? reference.hero.src,
              surface: reference.surface,
            }}
          />
        </div>
      </div>
    </div>
  );
}
