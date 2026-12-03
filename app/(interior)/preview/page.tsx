import { notFound } from "next/navigation";
import { previewTarget } from "@/lib/content/preview-target";
import { PageHeading } from "@/components/interior/primitives";
export const metadata = {
  title: "Private editorial preview",
  robots: { index: false, follow: false },
};
export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { type, slug } = await searchParams;
  const destination = previewTarget(type, slug);
  if (!destination) notFound();
  return (
    <div className="wi-paper wi-simple">
      <div className="wi-wrap">
        <PageHeading
          eyebrow="WestCose editorial"
          title="Review the next version"
        >
          <p>
            Open a private draft of {destination}. Draft access expires after
            one hour.
          </p>
        </PageHeading>
        <form
          action="/api/cms/preview/"
          method="post"
          className="wi-preview-form"
        >
          <input type="hidden" name="type" value={String(type)} />
          <input type="hidden" name="slug" value={String(slug)} />
          <label htmlFor="preview-secret">Editorial preview password</label>
          <input
            id="preview-secret"
            name="secret"
            type="password"
            required
            autoComplete="current-password"
            maxLength={256}
          />
          <button className="wi-action" type="submit">
            Open draft preview
          </button>
        </form>
      </div>
    </div>
  );
}
