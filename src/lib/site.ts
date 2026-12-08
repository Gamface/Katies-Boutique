export const site = {
  name: "Katie's Hair Boutique & Beauty Supplies",
  shortName: "Katie's Hair Boutique",
  legalName: "Katie's Hair Boutique & Beauty Supplies",
  tagline: "Your Chair. Your Shelf. Your Crown.",
  established: "Est. Rochester, NY 14621",
  yearsLine: "Over 25 years",
  description:
    "Your Chair. Your Shelf. Your Crown. Flawless installs, healthy hair, and full beauty supplies under one roof in Rochester, NY for over 25 years. Sew-ins, braids, silk press, color, bundles, and salon-grade products at 1071 Portland Ave.",
  phone: "(585) 342-0100",
  phoneHref: "tel:5853420100",
  email: "hello@katieshairboutique.com",
  address: "1071 Portland Ave, Rochester, NY 14621",
  streetAddress: "1071 Portland Ave",
  city: "Rochester",
  state: "NY",
  zip: "14621",
  geo: { latitude: 43.1993, longitude: -77.6186 }, // 1071 Portland Ave area; verify before launch
  mapUrl: "https://www.google.com/maps/search/?api=1&query=1071+Portland+Ave+Rochester+NY+14621",
  googleReviewUrl: "https://g.page/r/CY_REPLACE_WITH_KATIES_GOOGLE_REVIEW_LINK/review", // TODO: replace with real Google review link
  bookingUrl: "https://booksy.com/", // TODO: replace with Katie's real booking link (Square/Booksy/StyleSeat)
  shopMode: "reserve" as "reserve" | "checkout",
  priceRange: "$$",
  areaServed: ["Rochester, NY", "14621", "Irondequoit", "North Winton Village", "Charlotte", "Maplewood"],
  hours: [
    { days: "Tuesday - Friday", hours: "10:00 AM - 5:00 PM", opens: "10:00", closes: "17:00", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"] },
    { days: "Saturday", hours: "9:00 AM - 3:00 PM", opens: "09:00", closes: "15:00", dayOfWeek: ["Saturday"] },
    { days: "Sunday - Monday", hours: "Closed", opens: "", closes: "", dayOfWeek: ["Sunday", "Monday"] },
  ],
  rating: { ratingValue: "4.6", reviewCount: "31" },
  socials: {
    instagram: "https://www.instagram.com/", // TODO: real handle
    tiktok: "https://www.tiktok.com/", // TODO: real handle
    facebook: "https://www.facebook.com/", // TODO: real page
  },
};

export const navLinks = [
  { href: "/services", label: "Services & Pricing" },
  { href: "/shop", label: "Beauty Supplies" },
  { href: "/bundles", label: "Hair + Install Bundles" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Location & Hours" },
];
