import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Sparkle } from "@phosphor-icons/react/ssr";
import { ProjectBriefForm } from "@/components/forms/project-brief-form";
import { emailHref, studioContact } from "@/lib/contact";
import { getContentProject } from "@/lib/content/repository";
import { slugSchema } from "@/lib/content/model";
import { inquiryTypeForService } from "@/lib/interior/inquiry";
import { interiorPreviewEnabled } from "@/lib/interior/release";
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
  const reference = slug.success ? await getContentProject(slug.data) : undefined;
  const preview = interiorPreviewEnabled();
  const initialProjectType = inquiryTypeForService(service ?? reference?.close.service) ?? "Not Sure Yet";

  return (
    <div className="studio-brief wi-ink">
      <div className="sb-layout">
        <section className="sb-intro" aria-labelledby="brief-title">
          <Image
            className="sb-photo"
            src={preview
              ? "/api/proof-media/westcose-summer-2026-westcose-designs-studio.webp"
              : "/experience/falling-studio/falling-cinema-portrait.webp"}
            alt="" fill unoptimized priority
          />
          <div className="sb-copy">
            <span className="sb-kicker"><Sparkle weight="fill" aria-hidden />Start a project</span>
            <h1 id="brief-title" tabIndex={-1}>Tell me what<br />you need made<span>.</span></h1>
            <p>A few lines are enough. I’ll read your brief and reply with a few questions or a quote if I have everything I need.</p>
            <a className="sb-email" href={emailHref}>
              <Image
                src={preview ? "/api/proof-media/studio-headshot-small.webp" : "/brand/westcose-monogram-reversed.svg"}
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
              title: reference.title,
              slug: reference.slug,
              image: reference.hero.smallSrc ?? reference.hero.src,
              surface: reference.surface,
            }}
          />
        </div>
      </div>
    </div>
  );
}
