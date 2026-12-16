import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { site, siteUrl } from "@/lib/site";
import { businessSchema, websiteSchema } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});
const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  title: {
    default: `${site.name} | Rochester, NY 14621`,
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    siteName: site.name,
    locale: "en_US",
    type: "website",
    images: [{ url: "/images/katies-logo.png", alt: `${site.name} logo` }],
  },
  formatDetection: { telephone: true, address: true },
  // Paste the verification codes from Google Search Console and Bing Webmaster Tools
  // into these environment variables at build time.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased pb-20 md:pb-0`}>
        <JsonLd nodes={[businessSchema(), websiteSchema()]} />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <MobileActionBar />
      </body>
    </html>
  );
}
