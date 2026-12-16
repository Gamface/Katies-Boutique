/**
 * Canonical origin. Traefik redirects the bare domain to www, so every
 * canonical URL, sitemap entry and JSON-LD @id uses www.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.katieshairboutique.com").replace(/\/$/, "");

/**
 * ─── FACTS TO CONFIRM ───────────────────────────────────────────────
 * Search engines and AI answer engines repeat what the site states as fact.
 * Each claim below stays OFF the site (pages, JSON-LD, FAQ, llms.txt) until
 * Katie confirms it and `confirmed` is set to true. Edit the value first if
 * it is wrong.
 */
export const facts = {
  /** Brands actually stocked on the shelf. */
  brands: { confirmed: false, value: ["Nairobi", "Matrix", "Design Essentials", "Avon"] },
  /** Year the business opened (drives "X+ years in Rochester"). */
  foundingYear: { confirmed: false, value: 2000 },
  /** Wheelchair-accessible parking on site. */
  wheelchairParking: { confirmed: false, value: true },
  /** Restroom available to clients. */
  restroom: { confirmed: false, value: true },
  /** Black- and women-owned business. */
  blackWomenOwned: { confirmed: false, value: true },
  /** Exact pin for 1071 Portland Ave (copy from Google Maps → right-click the pin). */
  geo: { confirmed: false, value: { latitude: 43.1993, longitude: -77.6186 } },
  /** Google rating as shown on the Google Business Profile. */
  googleRating: { confirmed: false, value: { ratingValue: "4.6", reviewCount: "31" } },
  /** Walk-ins accepted when a chair is free (already stated across the site). */
  walkIns: { confirmed: true, value: true },
  /** Credit and debit cards accepted (already stated across the site). */
  cardsAccepted: { confirmed: true, value: true },
};

export function fact<K extends keyof typeof facts>(key: K): (typeof facts)[K]["value"] | null {
  return facts[key].confirmed ? facts[key].value : null;
}

export function yearsInBusiness(): number | null {
  const y = fact("foundingYear");
  return y ? new Date().getFullYear() - y : null;
}

/** Amenities that are confirmed, in display order. */
export function amenityList(): string[] {
  return [
    fact("restroom") ? "Restroom on-site" : null,
    fact("wheelchairParking") ? "Wheelchair-accessible parking" : null,
    fact("cardsAccepted") ? "Major credit/debit cards accepted" : null,
  ].filter((a): a is string => a !== null);
}

export const stylists = [
  { name: "Mrs. Katie", jobTitle: "Founder & Stylist", bio: "Founder and trusted stylist known for warmth, honesty, and healthy-hair care." },
  { name: "Alexis", jobTitle: "Stylist", bio: "Precision stylist bringing clean finishes, modern looks, and detail-focused installs." },
];

export const site = {
  name: "Katie's Hair Boutique & Beauty Supplies",
  shortName: "Katie's Hair Boutique",
  legalName: "Katie's Hair Boutique & Beauty Supplies",
  tagline: "Your Chair. Your Shelf. Your Crown.",
  description:
    "Flawless installs, healthy hair, and full beauty supplies under one roof in Rochester, NY. Sew-ins, braids, silk press, color, bundles, and salon-grade products at 1071 Portland Ave.",
  phone: "(585) 342-0100",
  phoneHref: "tel:5853420100",
  email: "hello@katieshairboutique.com",
  address: "1071 Portland Ave, Rochester, NY 14621",
  streetAddress: "1071 Portland Ave",
  city: "Rochester",
  state: "NY",
  zip: "14621",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=1071+Portland+Ave+Rochester+NY+14621",
  // TODO(confirm): Google Business Profile → "Ask for reviews" → copy the link (https://g.page/r/.../review).
  // While empty, /review sends people to the Google Maps listing instead.
  googleReviewUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || "",
  bookingUrl: "https://booksy.com/", // TODO: replace with Katie's real booking link (Square/Booksy/StyleSeat)
  shopMode: "reserve" as "reserve" | "checkout",
  priceRange: "$$",
  /** Neighborhoods and nearby towns we name for local search. */
  areaServed: ["Rochester, NY", "Northeast Rochester", "Portland Ave", "14621", "Irondequoit", "North Winton Village", "Charlotte", "Maplewood"],
  hours: [
    { days: "Tuesday - Friday", hours: "10:00 AM - 5:00 PM", opens: "10:00", closes: "17:00", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"] },
    { days: "Saturday", hours: "9:00 AM - 3:00 PM", opens: "09:00", closes: "15:00", dayOfWeek: ["Saturday"] },
    { days: "Sunday - Monday", hours: "Closed", opens: "", closes: "", dayOfWeek: ["Sunday", "Monday"] },
  ],
  // TODO(confirm): full profile URLs. Empty ones are hidden and left out of JSON-LD sameAs.
  socials: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    googleBusinessProfile: "",
    bingPlaces: "",
    yelp: "",
  },
};

export const navLinks = [
  { href: "/services", label: "Services & Pricing" },
  { href: "/shop", label: "Beauty Supplies" },
  { href: "/bundles", label: "Hair + Install Bundles" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Location & Hours" },
];
