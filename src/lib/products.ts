/** Shop products: types, starter items and the small helpers shared by the admin form, shop pages and data providers. */

export const productCategories = ["Human Hair & Weaves", "Braiding Hair & Wigs", "Professional Haircare Lines", "Hot Tools & Styling Essentials"] as const;
export type ProductCategory = (typeof productCategories)[number];

/** What staff can set on a product. */
export type ProductInput = {
  name: string;
  category: ProductCategory;
  /** null = no price set yet; the shop shows "Price in store". */
  priceCents: number | null;
  /** Price varies by length/texture/brand, so the shop shows "From $79". */
  priceFrom: boolean;
  description: string;
  /** Empty string = no photo yet; the shop shows a placeholder. */
  image: string;
  stylistPick: string | null;
  usedInSalon: boolean;
  /** Hidden products stay in the admin area but leave the shop, sitemap and checkout. */
  hidden: boolean;
  /** How many are free to sell. null = not counted, so it never sells out. */
  stock: number | null;
};

/** The most a customer can order of one product at a time. */
export const MAX_ORDER_QUANTITY = 20;
/** At or below this, the product page says how many are left. */
export const LOW_STOCK = 5;

export type Product = ProductInput & {
  /** Web address of the product (/shop/<slug>). Set once, so saved links and carts keep working after a rename. */
  slug: string;
  /** Display price, e.g. "From $79". */
  price: string;
};

export function formatPrice(cents: number | null, from: boolean): string {
  if (cents === null) return "Price in store";
  const amount = (cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
  return `${from ? "From " : ""}$${amount}`;
}

/** The price as staff would type it in the form, e.g. "79" or "12.50". */
export const priceInputValue = (cents: number | null) => (cents === null ? "" : cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));

const MAX_PRICE_CENTS = 1_000_000;

/** Reads "79", "$79.99" or "1,200" into cents. Returns null for anything that isn't a price above $0. */
export function parsePriceCents(value: string): number | null {
  const cleaned = value.trim().replace(/^\$\s*/, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned.replace(/,/g, "")) * 100);
  return cents > 0 && cents <= MAX_PRICE_CENTS ? cents : null;
}

/** Reads a typed stock count. Blank = not counted (null); undefined = not a whole number from 0 to 99,999. */
export function parseStock(value: string): number | null | undefined {
  const cleaned = value.trim();
  if (!cleaned) return null;
  return /^\d{1,5}$/.test(cleaned) ? Number(cleaned) : undefined;
}

export const stockInputValue = (stock: number | null) => (stock === null ? "" : String(stock));

export function slugify(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
  return slug || "product";
}

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const starter = (slug: string, p: Omit<ProductInput, "priceFrom" | "usedInSalon" | "hidden" | "stock">): Product => ({
  ...p,
  slug,
  priceFrom: true,
  usedInSalon: true,
  hidden: false,
  stock: null,
  price: formatPrice(p.priceCents, true),
});

/** Items from the shop's own product pictures. Prices and "used in the salon" are for staff to fill in. */
const shelfItem = (slug: string, name: string, description: string, category: ProductCategory = "Professional Haircare Lines"): Product => ({
  slug,
  name,
  description,
  category,
  image: `/images/products/${slug}.webp`,
  priceCents: null,
  priceFrom: false,
  price: formatPrice(null, false),
  stylistPick: null,
  usedInSalon: false,
  hidden: false,
  stock: null,
});

/**
 * Starter products for demo mode only. The database gets the same ones from
 * supabase/migrations/20261225000000_products.sql; after that, staff manage them in /admin/products.
 */
export const seedProducts: Product[] = [
  starter("brazilian-body-wave-bundles", { name: "100% Human Hair Bundles", category: "Human Hair & Weaves", priceCents: 7900, description: "Bundles in multiple textures and lengths for sew-ins, quick weaves, and custom looks.", image: photo("photo-1522337360788-8b13dee7a37e"), stylistPick: "Alexis's go-to for full sew-ins with natural movement." }),
  starter("lace-closure-frontal", { name: "Closures & Frontals", category: "Human Hair & Weaves", priceCents: 6500, description: "Lace closures and frontals matched to your texture for a seamless install.", image: photo("photo-1595476108010-b4d1f102b1b1"), stylistPick: "Ask Mrs. Katie to match your texture before you buy." }),
  shelfItem("organic-root-stimulator-hair-mayonnaise", "Organic Root Stimulator Hair Mayonnaise (454 g)", "A rich conditioning treatment made with olive oil, egg protein and herbs."),
  shelfItem("organic-root-stimulator-uplifting-shampoo", "Organic Root Stimulator Uplifting Shampoo (9 fl oz)", "A wash-day shampoo that cleanses and helps detangle."),
  shelfItem("africas-best-olive-oil-leave-in-conditioner", "Organics by Africa's Best Olive Oil Leave-In Conditioner (6 fl oz)", "A leave-in conditioner made with extra virgin olive oil, for softness and shine."),
  shelfItem("pantene-truly-natural-curl-custard", "Pantene Truly Natural Defining Curls Styling Custard", "An oil-enriched styling custard for defining natural curls and adding shine."),
  shelfItem("pantene-truly-natural-deep-conditioner", "Pantene Truly Natural Deep Conditioner (12.6 fl oz)", "An oil-enriched deep conditioner for moisture and easier detangling on natural hair."),
  shelfItem("parnevu-t-tree-herbal-grow", "Parnevu T-Tree Herbal Grow (6 oz)", "A tea tree hair and scalp care cream in a 6 oz jar."),
  shelfItem("prestige-dafrique-squeaky-clean-shampoo", "Prestige d'Afrique Squeaky Clean Shampoo Deluxe (8 fl oz)", "A deep-cleaning shampoo for washing out glue residue and buildup."),
  shelfItem("roux-porosity-control-shampoo", "Roux Porosity Control Shampoo (15.2 fl oz)", "A gentle shampoo for hair that has been colored, relaxed or permed."),
  shelfItem("roberts-diamond-bond-protective-shield", "Robert's Diamond Bond Protective Shield (8 fl oz)", "A clear protective layer that goes on before glued styles, between the glue and your natural hair.", "Hot Tools & Styling Essentials"),
  starter("nairobi-haircare", { name: "Nairobi Professional Haircare", category: "Professional Haircare Lines", priceCents: 1400, description: "Salon-grade moisture, protein, and styling essentials trusted in the chair.", image: photo("photo-1526947425960-945c6e72858f"), stylistPick: "Mrs. Katie's pick for moisture/protein balance between installs." }),
  starter("design-essentials", { name: "Design Essentials & Matrix", category: "Professional Haircare Lines", priceCents: 1600, description: "Professional lines for healthy hair maintenance between appointments.", image: photo("photo-1608248543803-ba4f8c70ae0b"), stylistPick: "Used for silk press prep and healthy-hair maintenance." }),
  starter("hot-tools", { name: "Hot Tools & Styling Essentials", category: "Hot Tools & Styling Essentials", priceCents: 2900, description: "Flat irons, blow dryers, edge controls, mousses, and satin hair protection.", image: photo("photo-1522338242992-e1a54906a8da"), stylistPick: "Alexis recommends pairing heat tools with a protectant every time." }),
  starter("satin-protection", { name: "Satin Bonnets & Edge Wraps", category: "Hot Tools & Styling Essentials", priceCents: 1200, description: "Protect your style overnight with satin essentials picked by your stylist.", image: photo("photo-1620331311520-246422fd82f9"), stylistPick: "Mrs. Katie's must-have for preserving braids and silk presses overnight." }),
];
