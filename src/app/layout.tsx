import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LogoSprite } from "@/components/layout/LogoMark";
import { SkipLink } from "@/components/layout/SkipLink";
import { SmoothScrollLoader } from "@/components/motion/SmoothScrollLoader";
import { getCopy, getNav, getServices, getSite } from "@/lib/content";
import { env } from "@/lib/env";
import { churchJsonLd } from "@/lib/structured-data";
import { NIGHT } from "@/lib/theme-color";
import { archivo, onest } from "./fonts";
import "@/styles/globals.css";

export const viewport: Viewport = { themeColor: NIGHT, colorScheme: "dark light" };

export async function generateMetadata(): Promise<Metadata> {
  const [site, copy] = await Promise.all([getSite(), getCopy()]);
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: `${site.name}, ${site.address.city}`, template: `%s | ${site.name}` },
    description: copy.heroBody,
    applicationName: site.name,
    icons: { icon: [{ url: "/brand/icon-48.png", sizes: "48x48" }, { url: "/brand/icon-192.png", sizes: "192x192" }], apple: "/brand/apple-icon.png" },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [site, nav, services, copy] = await Promise.all([getSite(), getNav(), getServices(), getCopy()]);
  return (
    <html lang="en" className={`${archivo.variable} ${onest.variable}`}>
      <body>
        <SkipLink href="#content">Skip to content</SkipLink>
        <LogoSprite />
        <Header site={site} nav={nav} services={services} cta={copy.heroCta} />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer site={site} nav={nav} services={services} />
        <SmoothScrollLoader />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: churchJsonLd(site, services) }} />
      </body>
    </html>
  );
}
