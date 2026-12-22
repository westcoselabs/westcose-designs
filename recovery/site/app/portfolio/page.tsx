import { PortfolioBrowser } from "@/components/interior/portfolio-browser";
import { metadataFor, directory, Trail } from "@/catalog";

export const metadata=metadataFor("/portfolio/");
export default async function Portfolio({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const filters=Object.fromEntries(Object.entries(await searchParams).filter((pair):pair is [string,string]=>typeof pair[1]==="string"));
  return <><Trail path="/portfolio/" /><PortfolioBrowser {...directory} filters={filters} inquiry="/contact-us/"/></>;
}
