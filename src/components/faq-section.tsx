import Link from "next/link";
import type { Faq } from "@/lib/faq";
import { faqSchema } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";

/**
 * Visible Q&A plus matching FAQPage JSON-LD. Use at most once per page,
 * since a page should carry a single FAQPage entity.
 */
export function FaqSection({ faqs, title = "Questions clients ask", eyebrow = "FAQ", showAllLink = true }: { faqs: Faq[]; title?: string; eyebrow?: string; showAllLink?: boolean }) {
  if (!faqs.length) return null;
  return (
    <section aria-labelledby="faq-heading" className="py-14 sm:py-16">
      <JsonLd nodes={[faqSchema(faqs)]} />
      <p className="eyebrow">{eyebrow}</p>
      <h2 id="faq-heading" className="section-title mt-4">{title}</h2>
      <div className="mt-8 divide-y divide-espresso/10 overflow-hidden rounded-2xl border border-espresso/10 bg-white">
        {faqs.map((f) => (
          <details key={f.q} className="group p-5 sm:p-6">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium text-espresso">
              <h3 className="text-base leading-7">{f.q}</h3>
              <span aria-hidden className="mt-1 text-clay transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-7 text-espresso/75">{f.a}</p>
          </details>
        ))}
      </div>
      {showAllLink && (
        <Link href="/faq" className="mt-5 inline-block text-sm font-semibold text-clay hover:text-gold">See all questions →</Link>
      )}
    </section>
  );
}
