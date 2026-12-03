import { EditorialRoute } from "@/components/interior/editorial-route";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialMetadata } from "@/lib/content/editorial-metadata";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const doc = (await getEditorialContent()).find(
    (item) => item.type === "article" && item.slug === slug,
  );
  return doc ? editorialMetadata(doc) : {};
}
export default async function InsightPage({ params }: Props) {
  return <EditorialRoute type="article" slug={(await params).slug} />;
}
