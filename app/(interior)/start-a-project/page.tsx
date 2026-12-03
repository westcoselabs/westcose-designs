import type { Metadata } from "next";
import Link from "next/link";
import { ProjectBriefForm } from "@/components/forms/project-brief-form";
import { PageHeading } from "@/components/interior/primitives";
import { Stamp } from "@/components/interior/stamp";
import { inquiryTypeForService } from "@/lib/interior/inquiry";
import { emailHref, introCallHref, studioContact } from "@/lib/contact";
export const metadata: Metadata = {
  title: "Start a Project",
  alternates: { canonical: "/start-a-project/" },
};
export default async function BriefPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  return (
    <div className="wi-paper wi-simple wi-brief-page">
      <div className="wi-opening-stage" data-wi-stage>
        <div className="wi-paper-grid" aria-hidden="true">
          {Array.from({ length: 13 }, (_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="wi-wrap">
          <PageHeading
            ticket={[{ label: "Start a project" }]}
            meta="The brief sheet · One business day"
            eyebrow="The project brief"
            title={"What are\nwe making"}
          >
            <p>
              Tell us what you’re building, who it’s for and what needs to change.
            </p>
            <div className="wi-opening-actions">
              <a className="wi-text-link" href={emailHref}>
                Prefer email? {studioContact.email}
              </a>
              <a className="wi-text-link" href={introCallHref}>
                Book an intro call ↗
              </a>
            </div>
          </PageHeading>
        </div>
      </div>
      <div className="wi-wrap">
        <div className="wi-brief-stage">
          <div className="wi-sheet" data-wi-static>
            <ProjectBriefForm
              initialProjectType={inquiryTypeForService(service)}
            />
          </div>
          <Stamp />
        </div>
        <p className="wi-credit">
          We use these details to respond to your inquiry.{" "}
          <Link href="/privacy-policy/">Read the privacy policy.</Link>
        </p>
      </div>
    </div>
  );
}
