import type { Metadata } from "next";
import { PortfolioBrowser } from "@/components/interior/portfolio-browser";
import { contentIsPreview, getContent } from "@/lib/content/repository";
import { portfolioData } from "@/lib/content/portfolio";
import "@/styles/portfolio.css";

export const metadata: Metadata = { title:"Graphic Design Portfolio",description:"Explore 27 WestCose projects by Brandon Francis, including school identities, apparel, illustration, packaging and website design.",alternates:{canonical:"/portfolio/"} };
export default async function PortfolioPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const [{projects},params] = await Promise.all([getContent(),searchParams]);
  const filters = Object.fromEntries(Object.entries(params).filter((pair): pair is [string,string] => typeof pair[1] === "string"));
  const localPreview = process.env.WESTCOSE_CONTENT_SOURCE !== "sanity" && await contentIsPreview();
  return <PortfolioBrowser {...portfolioData(projects, localPreview)} filters={filters} />;
}
