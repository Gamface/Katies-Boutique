/**
 * Business + SEO config. Values marked TODO are placeholders: set the real ones here
 * or via the NEXT_PUBLIC_* env vars before launch (see .env.example).
 */
const env = (key: string) => (process.env[key] || "").trim();

export const site = {
  url: (env("NEXT_PUBLIC_SITE_URL") || "https://www.katieshairboutique.com").replace(/\/$/, ""),
  name: "Katie's Hair Boutique & Beauty Supplies",
  shortName: "Katie's Hair Boutique",
  legalName: "Katie's Hair Boutique & Beauty Supplies",
  tagline: "Your Chair. Your Shelf. Your Crown.",
  description:
    "Flawless installs, healthy hair, and full beauty supplies under one roof in Rochester, NY. Sew-ins, braids, silk press, color, bundles, and salon-grade products at 1071 Portland Ave.",
  phone: "(585) 342-0100",
  phoneHref: "tel:+15853420100",
  phoneE164: "+15853420100",
  email: "hello@katieshairboutique.com",
  address: "1071 Portland Ave, Rochester, NY 14621",
  streetAddress: "1071 Portland Ave",
  city: "Rochester",
  state: "NY",
  zip: "14621",
  geo: { latitude: 43.1993, longitude: -77.6186 }, // TODO: approximate. Copy exact coords from the Google Business Profile pin before launch
  mapUrl: "https://www.google.com/maps/search/?api=1&query=1071+Portland+Ave+Rochester+NY+14621",
  // TODO: real Google review link (Google Business Profile > "Ask for reviews"). Until set, /review falls back to a Maps search.
  googleReviewUrl: env("NEXT_PUBLIC_GOOGLE_REVIEW_URL"),
  // Katie's Square Appointments booking site (Square Dashboard > Appointments > Online booking > copy the link).
  // Appointments, reminders and no-show protection live in Square. Empty = /book asks customers to call.
  bookingUrl: env("NEXT_PUBLIC_BOOKING_URL"),
  squareDashboardUrl: "https://squareup.com/dashboard",
  shopMode: "reserve" as "reserve" | "checkout",
  priceRange: "$$",
  areaServed: ["Rochester, NY", "14621", "Irondequoit", "North Winton Village", "Charlotte", "Maplewood"],
  hours: [
    { days: "Tuesday - Friday", hours: "10:00 AM - 5:00 PM", opens: "10:00", closes: "17:00", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"] },
    { days: "Saturday", hours: "9:00 AM - 3:00 PM", opens: "09:00", closes: "15:00", dayOfWeek: ["Saturday"] },
    { days: "Sunday - Monday", hours: "Closed", opens: "", closes: "", dayOfWeek: ["Sunday", "Monday"] },
  ],
  rating: { ratingValue: "4.6", reviewCount: "31" },
  // TODO: real profile URLs. Empty values are hidden on the site and left out of the schema.
  socials: {
    instagram: env("NEXT_PUBLIC_INSTAGRAM_URL"),
    tiktok: env("NEXT_PUBLIC_TIKTOK_URL"),
    facebook: env("NEXT_PUBLIC_FACEBOOK_URL"),
  },
  amenities: ["Black-owned & women-owned", "Licensed stylists", "In-store beauty supply shop", "Wheelchair-accessible parking", "Restroom", "Credit & debit cards accepted"],
};

export const navLinks = [
  { href: "/services", label: "Services & Pricing" },
  { href: "/shop", label: "Beauty Supplies" },
  { href: "/bundles", label: "Hair + Install Bundles" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Location & Hours" },
];
