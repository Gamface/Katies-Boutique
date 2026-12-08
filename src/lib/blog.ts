export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  status: "draft" | "review" | "published";
  tags: string[];
  body: string[];
  source?: "human" | "agent";
};

export const seedPosts: BlogPost[] = [
  {
    slug: "how-to-make-your-sew-in-last",
    title: "How to Make Your Sew-In Last (Without Sacrificing Healthy Hair)",
    excerpt: "Simple nightly care, scalp hydration, and salon-approved habits to keep your install fresh and your natural hair protected.",
    date: "2026-05-01",
    author: "Katie's Hair Boutique",
    status: "published",
    tags: ["sew-ins", "healthy-hair", "rochester-ny"],
    body: [
      "A beautiful sew-in should protect your natural hair—not stress it. The key is starting with a healthy foundation: clean scalp, moisture balance, and an install that isn't too tight.",
      "At night, wrap your hair with a satin scarf or bonnet and use a light oil or leave-in on exposed hair as recommended by your stylist. Keep your scalp clean and dry, especially after workouts.",
      "Most installs look best for 6-8 weeks depending on texture and maintenance. When it's time for removal, book a takedown and deep conditioning treatment so your natural hair stays strong for the next style.",
      "Need bundles before your appointment? Katie's Hair Boutique & Beauty Supplies on Portland Ave in Rochester (14621) can help you match texture and have hair ready at your chair.",
    ],
  },
  {
    slug: "knotless-braids-prep-guide",
    title: "Knotless Braids Prep Guide: What to Do Before Your Appointment",
    excerpt: "Show up ready for a smooth braid day with this simple prep checklist from our Rochester stylists.",
    date: "2026-04-20",
    author: "Alexis",
    status: "published",
    tags: ["braids", "prep", "rochester-ny"],
    body: [
      "Great knotless braids start before you sit in the chair. Come with clean, detangled hair and let us know if you need a scalp-care prep add-on.",
      "If you're buying braiding hair from our beauty supply shelf, ask us about the right length and texture for the look you want. We can match your style and help you avoid overbuying.",
      "After your appointment, moisturize your scalp lightly, sleep with a satin bonnet, and avoid heavy buildup. Healthy edges and a calm scalp are always the priority.",
    ],
  },
  {
    slug: "where-to-buy-bundles-and-get-a-sew-in-rochester-ny-14621",
    title: "Where to Buy Bundles & Get a Sew-In in Rochester, NY (14621)",
    excerpt: "Looking for hair bundles and a trusted sew-in stylist in one stop? Here’s how Katie’s makes it easy on Portland Ave.",
    date: "2026-04-10",
    author: "Katie's Hair Boutique",
    status: "published",
    tags: ["sew-ins", "bundles", "rochester-ny", "14621"],
    body: [
      "If you've ever bought bundles at one store and then rushed to a separate appointment, you know the stress. At Katie's Hair Boutique & Beauty Supplies, you can shop 100% human hair, closures, and styling essentials and get your install in the same trusted location.",
      "Our team helps match texture and length before you buy, so you leave with hair that actually works for your look. Then Mrs. Katie or Alexis can install it with a healthy-hair-first approach.",
      "Visit us at 1071 Portland Ave, Rochester, NY 14621, or book online to reserve your chair. Walk-in supply shopping is welcome during business hours.",
    ],
  },
  {
    slug: "best-protective-styles-for-rochester-winters",
    title: "Best Protective Styles for Rochester Winters",
    excerpt: "Cold weather can be rough on natural hair. These protective styles help Rochester clients stay stylish and moisturized all winter.",
    date: "2026-03-28",
    author: "Mrs. Katie",
    status: "published",
    tags: ["protective-styles", "winter-haircare", "rochester-ny"],
    body: [
      "Rochester winters can dry out natural hair fast. Protective styles like knotless braids, sew-ins, and wigs can help reduce daily manipulation and protect your ends when installed and maintained correctly.",
      "The key is scalp care and moisture. Before any protective style, we recommend a cleanse and conditioning treatment. At home, use a satin bonnet and keep your scalp lightly moisturized.",
      "Not sure which style fits your routine? Stop by Katie's on Portland Ave for a stylist-guided recommendation and the products to maintain your look between appointments.",
    ],
  },
];

export function getAllPosts() {
  return seedPosts.filter((p) => p.status === "published").sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string) {
  return seedPosts.find((p) => p.slug === slug && p.status === "published");
}
