import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { site } from "@/lib/site";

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
  metadataBase: new URL("https://katieshairboutique.com"),
  title: {
    default: `${site.name} | Rochester, NY 14621`,
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  keywords: ["hair salon Rochester NY", "sew-in Rochester NY", "braids Rochester NY 14621", "beauty supply Rochester NY", "bundles Portland Ave Rochester", "silk press Rochester NY"],
  openGraph: {
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
    url: "/",
    siteName: site.name,
    locale: "en_US",
    type: "website",
    images: [{ url: "/images/og-katies.jpg", width: 1200, height: 630, alt: `${site.name} emblem: ${site.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
    images: ["/images/og-katies.jpg"],
  },
};

function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": ["HairSalon", "HealthAndBeautyBusiness", "Store"],
    name: site.name,
    description: site.description,
    telephone: site.phone,
    email: site.email,
    url: "https://katieshairboutique.com",
    slogan: site.tagline,
    logo: "https://katieshairboutique.com/images/katies-crown.png",
    image: "https://katieshairboutique.com/images/og-katies.jpg",
    priceRange: site.priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.streetAddress,
      addressLocality: site.city,
      addressRegion: site.state,
      postalCode: site.zip,
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.latitude,
      longitude: site.geo.longitude,
    },
    areaServed: site.areaServed.map((a) => ({ "@type": "City", name: a })),
    openingHoursSpecification: site.hours
      .filter((h) => h.opens)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.dayOfWeek,
        opens: h.opens,
        closes: h.closes,
      })),
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Wheelchair-accessible parking", value: true },
      { "@type": "LocationFeatureSpecification", name: "Restroom", value: true },
      { "@type": "LocationFeatureSpecification", name: "In-store beauty supply shopping", value: true },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: site.rating.ratingValue,
      reviewCount: site.rating.reviewCount,
    },
    sameAs: [site.socials.instagram, site.socials.facebook].filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Hair Services & Beauty Supplies",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Sew-Ins & Extensions" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Braids & Protective Styles" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Silk Press & Color" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "Human Hair Bundles & Beauty Supplies" } },
      ],
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased pb-20 md:pb-0`}>
        <LocalBusinessSchema />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <MobileActionBar />
      </body>
    </html>
  );
}
