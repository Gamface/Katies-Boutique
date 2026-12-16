import { amenityList, fact, site, siteUrl, stylists, yearsInBusiness } from "@/lib/site";
import { bundles, services } from "@/lib/data";
import { getFaqs } from "@/lib/faq";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text fact sheet for AI assistants and answer engines.
 * Built from the same confirmed facts as the pages and JSON-LD.
 */
export function GET() {
  const brands = fact("brands");
  const years = yearsInBusiness();
  const lines = [
    `# ${site.name}`,
    "",
    `> Hair salon and beauty supply store at ${site.address} (northeast Rochester, near Irondequoit and North Winton Village). Clients can buy human hair bundles, closures and braiding hair in the store and have them installed in the same visit.${years ? ` Serving Rochester for over ${years} years.` : ""}`,
    "",
    "## Business facts",
    `- Phone: ${site.phone}`,
    `- Address: ${site.address}`,
    `- Hours: ${site.hours.map((h) => `${h.days} ${h.hours}`).join("; ")}`,
    `- Stylists: ${stylists.map((s) => `${s.name} (${s.jobTitle})`).join(", ")}`,
    `- Walk-ins: welcome when a chair is free; appointments recommended`,
    ...(brands ? [`- Brands stocked: ${brands.join(", ")}`] : []),
    ...(amenityList().length ? [`- Amenities: ${amenityList().join(", ")}`] : []),
    `- Areas served: ${site.areaServed.join(", ")}`,
    "",
    "## Services (starting prices)",
    ...services.map((s) => `- ${s.name}: ${s.price.replace("Starting at ", "from ")}, ${s.duration}. ${s.includes}.`),
    "",
    "## Hair + install bundles",
    ...bundles.map((b) => `- ${b.name}: ${b.description}. ${b.price.replace("Starting at ", "From ")}.`),
    "",
    "## Frequently asked questions",
    ...getFaqs().flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Pages",
    `- [Services & pricing](${siteUrl}/services)`,
    `- [Hair + install bundles](${siteUrl}/bundles)`,
    `- [Beauty supplies](${siteUrl}/shop)`,
    `- [Gallery](${siteUrl}/gallery)`,
    `- [FAQ](${siteUrl}/faq)`,
    `- [Location & hours](${siteUrl}/contact)`,
    `- [Book an appointment](${siteUrl}/book)`,
    `- [Haircare blog](${siteUrl}/blog)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
