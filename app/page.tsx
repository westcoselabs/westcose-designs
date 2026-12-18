import { HomeExperience } from "@/components/home/home-experience";

// Metadata-only change approved in the migration plan; the homepage composition is locked.
export const metadata = {
  icons: { icon: "/brand/westcose-monogram.svg" },
  title: {
    absolute:
      "Graphic Design & Branding Studio in Bakersfield, CA | WestCose Designs",
  },
  description:
    "WestCose Designs is an independent graphic design studio in Bakersfield, California: brand identity, logo design, illustration, apparel graphics and website design for brands across the United States.",
  openGraph: {
    title:
      "Graphic Design & Branding Studio in Bakersfield, CA | WestCose Designs",
    description:
      "Independent graphic design studio in Bakersfield, California, working with brands across the United States.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <main id="main-content" className="wc-home-main" tabIndex={-1}>
      <HomeExperience />
    </main>
  );
}
