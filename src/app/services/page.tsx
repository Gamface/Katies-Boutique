import Link from "next/link";
import { services } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { getFaqsFor } from "@/lib/faq";
import { breadcrumbSchema } from "@/lib/schema";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMeta({
  title: "Hair Services & Pricing in Rochester, NY 14621",
  description: "Sew-ins, knotless and box braids, silk press, color and healthy-hair treatments on Portland Ave in northeast Rochester, NY 14621. Starting prices and times for every service with Mrs. Katie & Alexis.",
  path: "/services",
});

const tabs = [
  { key: "sewins", label: "Sew-Ins & Extensions" },
  { key: "braids", label: "Braids & Protective Styles" },
  { key: "color", label: "Cuts, Color & Silk Press" },
  { key: "treatments", label: "Healthy Hair Treatments" },
] as const;

export default function ServicesPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "Services & Pricing", path: "/services" }])]} />
      <p className="eyebrow">Services & Transparent Pricing</p>
      <h1 className="section-title mt-4">The service menu.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Clear pricing, real time ranges, and healthy-hair care. Appointments recommended; walk-ins welcome based on chair availability.
      </p>

      <div className="mt-8 rounded-2xl border border-gold/25 bg-gold/10 p-6">
        <h2 className="font-display text-2xl text-espresso">The Chair + Shelf advantage</h2>
        <p className="mt-2 text-sm leading-7 text-espresso/75">
          Booking a sew-in or braids? Reserve your bundles, closures, braiding hair, or salon products from our in-store shelf when you book — <strong>$0 shipping</strong>, ready at your chair.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/shop" className="btn-outline">Browse In-Store Supplies</Link>
          <Link href="/book?bundlePrompt=true" className="btn-primary">Book & Reserve Hair</Link>
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {tabs.map((tab) => (
          <section key={tab.key} id={tab.key} className="scroll-mt-28">
            <h2 className="font-display text-2xl text-espresso sm:text-3xl">{tab.label}</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-espresso/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-ivory text-xs uppercase tracking-[0.16em] text-espresso/60">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Service</th>
                    <th className="hidden px-5 py-4 font-semibold md:table-cell">Time</th>
                    <th className="px-5 py-4 font-semibold">Starting at</th>
                    <th className="px-5 py-4 font-semibold"><span className="sr-only">Book</span></th>
                  </tr>
                </thead>
                <tbody>
                  {services.filter((s) => s.category === tab.key).map((s) => (
                    <tr key={s.slug} id={s.slug} className="scroll-mt-28 border-t border-espresso/8 align-top">
                      <td className="px-5 py-4">
                        <div className="font-medium text-espresso">{s.name}</div>
                        <div className="mt-1 text-xs leading-5 text-espresso/60">{s.includes}</div>
                        <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                          <span className="rounded-full bg-sand px-2 py-1 text-espresso/70">Styled by {s.stylist}</span>
                          <span className="rounded-full bg-gold/10 px-2 py-1 text-clay">{s.hairNote}</span>
                        </div>
                      </td>
                      <td className="hidden px-5 py-4 text-espresso/65 md:table-cell">{s.duration}</td>
                      <td className="px-5 py-4 text-espresso/75">{s.price}</td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/book?service=${encodeURIComponent(s.slug)}`} className="font-semibold text-clay hover:text-gold">Book →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-gold/20 bg-gold/10 p-6 text-sm leading-7 text-espresso/80">
        <strong>Booking policy:</strong> Appointments are recommended; walk-ins welcome based on chair availability. A deposit may be required for select services. Credit & debit cards accepted. Please call <a className="text-clay underline" href="tel:5853420100">(585) 342-0100</a> for same-day availability.
      </div>

      <FaqSection faqs={getFaqsFor("services", 5)} title="Service questions" />
    </div>
  );
}
