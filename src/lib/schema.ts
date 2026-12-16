import { fact, facts, site, siteUrl, stylists } from "@/lib/site";
import { bundles, services, type Product } from "@/lib/data";
import type { Faq } from "@/lib/faq";
import type { BlogPost } from "@/lib/blog";

export const ids = {
  business: `${siteUrl}/#business`,
  website: `${siteUrl}/#website`,
  person: (name: string) => `${siteUrl}/about#${name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}`,
};

function priceNumber(price: string) {
  const m = price.match(/\$(\d+(?:\.\d+)?)/);
  return m ? m[1] : undefined;
}

export function socialProfiles() {
  return Object.values(site.socials).filter((u) => u.startsWith("https://"));
}

/** One business entity: a hair salon that is also a beauty supply store. */
export function businessSchema() {
  const geo = fact("geo");
  const rating = fact("googleRating");
  const brands = fact("brands");

  const amenities: { name: string; on: boolean }[] = [
    { name: "In-store beauty supply shopping", on: true },
    { name: "Walk-ins welcome", on: Boolean(fact("walkIns")) },
    { name: "Wheelchair-accessible parking", on: Boolean(fact("wheelchairParking")) },
    { name: "Restroom", on: Boolean(fact("restroom")) },
  ];

  return {
    "@type": ["HairSalon", "Store"],
    "@id": ids.business,
    name: site.name,
    alternateName: site.shortName,
    slogan: site.tagline,
    description: site.description,
    url: siteUrl,
    telephone: "+1-585-342-0100",
    email: site.email,
    logo: `${siteUrl}/images/katies-logo.png`,
    image: `${siteUrl}/images/katies-logo.png`,
    priceRange: site.priceRange,
    currenciesAccepted: "USD",
    paymentAccepted: facts.cardsAccepted.confirmed ? "Credit Card, Debit Card" : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.streetAddress,
      addressLocality: site.city,
      addressRegion: site.state,
      postalCode: site.zip,
      addressCountry: "US",
    },
    geo: geo ? { "@type": "GeoCoordinates", latitude: geo.latitude, longitude: geo.longitude } : undefined,
    hasMap: site.mapUrl,
    areaServed: site.areaServed.map((name) => ({ "@type": "Place", name })),
    openingHoursSpecification: site.hours
      .filter((h) => h.opens)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.dayOfWeek, opens: h.opens, closes: h.closes })),
    amenityFeature: amenities
      .filter((a) => a.on)
      .map((a) => ({ "@type": "LocationFeatureSpecification", name: a.name, value: true })),
    foundingDate: fact("foundingYear")?.toString(),
    founder: { "@id": ids.person("Mrs. Katie") },
    employee: stylists.map((s) => ({ "@type": "Person", "@id": ids.person(s.name), name: s.name, jobTitle: s.jobTitle, worksFor: { "@id": ids.business } })),
    brand: brands ? brands.map((name) => ({ "@type": "Brand", name })) : undefined,
    aggregateRating: rating ? { "@type": "AggregateRating", ratingValue: rating.ratingValue, reviewCount: rating.reviewCount, bestRating: "5" } : undefined,
    sameAs: socialProfiles().length ? socialProfiles() : undefined,
    knowsAbout: ["Sew-in weaves", "Knotless braids", "Box braids", "Silk press", "Wig installs", "Protective styles", "Healthy hair care", "Human hair extensions"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Hair services, hair + install bundles and beauty supplies",
      itemListElement: [
        ...services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.includes, url: `${siteUrl}/services#${s.slug}` },
          priceSpecification: priceNumber(s.price)
            ? { "@type": "PriceSpecification", minPrice: priceNumber(s.price), priceCurrency: "USD" }
            : undefined,
        })),
        ...bundles.map((b) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: b.name, description: b.description, url: `${siteUrl}/bundles` },
          priceSpecification: priceNumber(b.price)
            ? { "@type": "PriceSpecification", minPrice: priceNumber(b.price), priceCurrency: "USD" }
            : undefined,
        })),
      ],
    },
  };
}

export function websiteSchema() {
  return { "@type": "WebSite", "@id": ids.website, url: siteUrl, name: site.name, publisher: { "@id": ids.business }, inLanguage: "en-US" };
}

export function faqSchema(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${siteUrl}${t.path}`,
    })),
  };
}

export function productSchema(p: Product) {
  return {
    "@type": "Product",
    name: p.name,
    description: p.description,
    category: p.category,
    url: `${siteUrl}/shop/${p.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: priceNumber(p.price),
      availability: "https://schema.org/InStoreOnly",
      seller: { "@id": ids.business },
      availableAtOrFrom: { "@id": ids.business },
    },
  };
}

export function blogPostingSchema(post: BlogPost) {
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    url: `${siteUrl}/blog/${post.slug}`,
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
    author: { "@id": ids.business },
    publisher: { "@id": ids.business },
    keywords: post.tags.join(", "),
  };
}

/** Drop undefined keys so the JSON-LD stays clean. */
export function graph(...nodes: object[]) {
  return JSON.parse(JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }));
}
