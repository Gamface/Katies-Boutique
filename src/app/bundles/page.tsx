import Link from "next/link";
import { bundles } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { getFaqsFor } from "@/lib/faq";
import { breadcrumbSchema } from "@/lib/schema";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMeta({
  title: "Sew-In With Hair Included & Braid Packages, Rochester NY",
  description: "Hair + install packages in Rochester, NY 14621: a sew-in with 3 human hair bundles included, knotless or box braids with braiding hair included, and a silk press reset. Buy the hair and get it installed in one visit on Portland Ave.",
  path: "/bundles",
});

export default function BundlesPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "Hair + Install Bundles", path: "/bundles" }])]} />
      <p className="eyebrow">Chair + Shelf Packages</p>
      <h1 className="section-title mt-4">Bundle your hair & install.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Skip the extra store run. Get your hair, products, and install in one trusted stop at Katie’s.</p>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {bundles.map((b) => (
          <article key={b.name} className="card flex flex-col p-8">
            <span className="self-start rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{b.tag}</span>
            <h2 className="mt-5 font-display text-3xl leading-tight text-espresso">{b.name}</h2>
            <p className="mt-4 text-sm leading-7 text-espresso/75">{b.description}</p>
            <ul className="mt-4 flex-1 space-y-1 text-sm text-espresso/70">
              {b.includes.map((i) => <li key={i}>✓ {i}</li>)}
            </ul>
            <p className="mt-4 text-xs text-espresso/55">With {b.stylist}</p>
            <p className="mt-6 text-lg font-semibold text-espresso">{b.price}</p>
            <Link href="/book" className="btn-primary mt-6">Book This Bundle</Link>
          </article>
        ))}
      </div>

      <FaqSection faqs={getFaqsFor("bundles")} title="Hair + install questions" />
    </div>
  );
}
