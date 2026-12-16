import { fact, site, yearsInBusiness } from "@/lib/site";

export type Faq = { q: string; a: string; topics: FaqTopic[] };
export type FaqTopic = "visit" | "services" | "shop" | "bundles";

function listBrands(brands: string[]) {
  if (brands.length < 2) return brands.join("");
  return `${brands.slice(0, -1).join(", ")} and ${brands[brands.length - 1]}`;
}

/**
 * Plain-language answers to the questions people ask search and AI assistants.
 * Answers only use facts that are confirmed in src/lib/site.ts.
 */
export function getFaqs(): Faq[] {
  const brands = fact("brands");
  const years = yearsInBusiness();
  const wheelchair = fact("wheelchairParking");
  const hours = site.hours.map((h) => `${h.days}: ${h.hours}`).join("; ");

  const faqs: (Faq | null)[] = [
    {
      q: "Where can I buy hair extensions and get them installed in northeast Rochester?",
      a: `Katie's Hair Boutique & Beauty Supplies at ${site.address} sells 100% human hair bundles, closures, frontals and braiding hair in the store, and Mrs. Katie and Alexis install them in the salon chair. You can buy your hair and get it installed in one visit, close to Irondequoit, North Winton Village and the 14621 area.`,
      topics: ["visit", "shop", "bundles"],
    },
    {
      q: "Does Katie's Hair Boutique accept walk-ins?",
      a: `Yes. Appointments are recommended, and walk-ins are welcome when a chair is free. Call ${site.phone} to check same-day availability. Walk-in shopping in the beauty supply store is welcome during business hours.`,
      topics: ["visit", "services"],
    },
    {
      q: "Can I buy hair on-site before getting a sew-in?",
      a: "Yes. Buy or reserve bundles, closures or frontals from the in-store shelf before your appointment and they will be ready at your chair. Mrs. Katie or Alexis can help match texture and length before you buy.",
      topics: ["shop", "bundles", "services"],
    },
    {
      q: "Are there packages that include the hair and the install?",
      a: "Yes. The Classic Sew-In Bundle includes 3 human hair bundles with shampoo, deep condition and a full sew-in install. The Braid & Glow Package includes braiding hair, scalp prep and knotless or box braids. See the Hair + Install Bundles page for current starting prices.",
      topics: ["bundles", "services"],
    },
    brands
      ? {
          q: "What brands does Katie's beauty supply carry?",
          a: `The store stocks ${listBrands(brands)}, along with human hair bundles, closures, braiding hair, hot tools, edge control and satin bonnets. Stylists use the same professional lines in the chair, so you can take home what was used on your hair.`,
          topics: ["shop"],
        }
      : null,
    {
      q: "What hair services does Katie's offer?",
      a: "Traditional sew-ins, closure and frontal installs, quick weaves, wig installs, knotless and box braids, stitch braids, kids' protective styles, silk press, custom color, cuts, relaxer touch-ups, and healthy-hair treatments such as protein and moisture, deep condition and steam, and scalp care.",
      topics: ["services"],
    },
    {
      q: "Who are the stylists at Katie's Hair Boutique?",
      a: `Mrs. Katie, the founder, and Alexis. Mrs. Katie is known for warm, honest, healthy-hair care; Alexis is known for precise, detail-focused installs, braids and color.${years ? ` The boutique has served Rochester for over ${years} years.` : ""}`,
      topics: ["services", "visit"],
    },
    {
      q: "What are Katie's Hair Boutique's hours?",
      a: `${hours}. The salon and beauty supply store are at ${site.address}.`,
      topics: ["visit"],
    },
    {
      q: "Where is Katie's Hair Boutique, and is there parking?",
      a: `${site.address}, on Portland Avenue in northeast Rochester, near Irondequoit and North Winton Village.${wheelchair ? " Wheelchair-accessible parking is available on site." : ""}`,
      topics: ["visit"],
    },
    {
      q: "What payment methods are accepted?",
      a: "Major credit and debit cards are accepted for services and beauty supplies. A deposit may be required for select services.",
      topics: ["visit", "shop"],
    },
  ];
  return faqs.filter((f): f is Faq => f !== null);
}

export function getFaqsFor(topic: FaqTopic, limit?: number) {
  const list = getFaqs().filter((f) => f.topics.includes(topic));
  return limit ? list.slice(0, limit) : list;
}
