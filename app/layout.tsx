import { readFile } from "node:fs/promises";
import path from "node:path";
import Script from "next/script";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/navigation/site-header";
import { PageTransition } from "@/components/navigation/page-transition";
import { SmoothScrollRuntime } from "@/components/providers/smooth-scroll-runtime";
import { siteConfig } from "@/lib/seo/site";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import {
  interiorPublicEnabled,
  isIndexableEnvironment,
} from "@/lib/interior/release";
import { publicRoutes } from "@/lib/content/public-routes";
import { getPublicContent } from "@/lib/content/repository";
import editorialData from "@/content/editorial-pages.json";
import capabilities from "@/content/capabilities.json";
import { editorialSchema } from "@/lib/content/editorial-model";
import { StructuredData } from "@/components/interior/structured-data";
import { organizationData } from "@/lib/seo/structured-data";
import { getNavigationModel } from "@/lib/navigation-model";

import "lenis/dist/lenis.css";
import "./globals.css";
import "@/styles/glass-controls.css";

const displayFont = localFont({
  src: "./fonts/oswald-latin.woff2",
  variable: "--font-westcose-display",
  weight: "600 700",
  display: "swap",
});

const bodyFont = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-westcose-body",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3eb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0b" },
  ],
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default async function RootLayout({ children }: RootLayoutProps) {
  const [navigation, glassShader] = await Promise.all([getNavigationModel(), readFile(path.join(process.cwd(), "design/liquid-glass-2.glsl"), "utf8")]);
  const analytics =
    interiorPublicEnabled() &&
    isIndexableEnvironment() &&
    process.env.WESTCOSE_ANALYTICS_ENABLED === "1";
  const paths = analytics
    ? publicRoutes(
        await getPublicContent(),
        editorialData.map((value) => editorialSchema.parse(value)),
        capabilities.publication === "approved",
      )
    : [];
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <StructuredData data={organizationData} />
        <SmoothScrollRuntime />
        <a className="wc-skip-link" href="#main-content">
          Skip to main content
        </a>
        <script id="wc-menu-shader" type="text/plain" dangerouslySetInnerHTML={{ __html: glassShader }} />
        <Script src="/optics/menu-glass.js" strategy="afterInteractive" />
        <PageTransition>
          <SiteHeader navigation={navigation} />
          {children}
          <SiteFooter navigation={navigation} />
        </PageTransition>
        {analytics && (
          <SiteAnalytics
            enabled
            measurementId={process.env.GA4_MEASUREMENT_ID || ""}
            speedInsights={process.env.WESTCOSE_SPEED_INSIGHTS === "1"}
            paths={paths}
          />
        )}
      </body>
    </html>
  );
}
