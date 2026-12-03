import type { Metadata } from "next";
import { PortfolioBrowser } from "@/components/interior/portfolio-browser";
import { getContent } from "@/lib/content/repository";
import { projectCard } from "@/lib/content/model";

export const metadata: Metadata = { title:"Work",description:"Explore identities, collections and original artwork by Brandon Francis.",alternates:{canonical:"/portfolio/"} };
export default async function PortfolioPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const [{projects},params] = await Promise.all([getContent(),searchParams]);
  const filters = Object.fromEntries(Object.entries(params).filter((pair): pair is [string,string] => typeof pair[1] === "string"));
  return <PortfolioBrowser projects={projects.map(projectCard)} filters={filters} />;
}
