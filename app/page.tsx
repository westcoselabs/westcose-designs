import { HomeExperience } from "@/components/home/home-experience";

// Metadata-only change approved in the migration plan; the homepage composition is locked.
export const metadata = {
  icons: { icon: "/brand/westcose-monogram.svg" },
  title: {
    absolute:
      "Graphic Design & Branding in Bakersfield, CA | WestCose Designs",
  },
  description:
    "Commission a logo, brand identity, illustration or website from Brandon Francis. WestCose Designs serves Bakersfield and works online with clients across the US.",
  openGraph: {
    title:
      "Graphic Design & Branding in Bakersfield, CA | WestCose Designs",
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
