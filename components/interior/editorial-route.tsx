import { notFound } from "next/navigation";
import { getEditorialContent } from "@/lib/content/editorial";
import { getContent } from "@/lib/content/repository";
import { EditorialDocument } from "./editorial-document";
export async function EditorialRoute({
  type,
  slug,
}: {
  type: "industry" | "article";
  slug: string;
}) {
  const editorials = await getEditorialContent();
  const doc = editorials.find(
    (item) => item.type === type && item.slug === slug,
  );
  if (!doc) notFound();
  return (
    <EditorialDocument
      doc={doc}
      content={await getContent()}
      editorials={editorials}
    />
  );
}
