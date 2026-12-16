import Image from "next/image";
import Link from "next/link";
import { products } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { getFaqsFor } from "@/lib/faq";
import { breadcrumbSchema } from "@/lib/schema";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMeta({
  title: "Beauty Supply Store: Human Hair Bundles & Braiding Hair, Rochester NY",
  description: "In-store beauty supply on Portland Ave in Rochester, NY 14621: 100% human hair bundles, closures and frontals, braiding hair, professional haircare, hot tools and satin bonnets. Reserve for pickup before your appointment.",
  path: "/shop",
});

const categories = ["Human Hair & Weaves", "Professional Haircare Lines", "Hot Tools & Styling Essentials"];

export default function ShopPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "Beauty Supplies", path: "/shop" }])]} />
      <p className="eyebrow">In-Store Beauty Supply Showcase</p>
      <h1 className="section-title mt-4">Beauty supplies you can trust.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Salon-grade brands and quality hair, ready for pickup at 1071 Portland Ave. Reserve before your appointment for <strong>$0 shipping</strong> and no extra store run.
      </p>

      {categories.map((cat) => (
        <section key={cat} className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-espresso sm:text-3xl">{cat}</h2>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.filter((p) => p.category === cat).map((p) => (
              <Link key={p.slug} href={`/shop/${p.slug}`} className="card group overflow-hidden">
                <div className="relative aspect-[4/5] bg-sand">
                  <Image src={p.image} alt={p.name} fill className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                  {p.usedInSalon && (
                    <span className="absolute left-4 top-4 rounded-full bg-espresso/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">Used in the salon</span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl text-espresso">{p.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-espresso/65">{p.description}</p>
                  {p.stylistPick && <p className="mt-3 text-xs leading-5 text-clay"><span className="font-semibold">Stylist tip:</span> {p.stylistPick}</p>}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-semibold text-espresso">{p.price}</span>
                    <span className="text-sm font-semibold text-clay">View →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <FaqSection faqs={getFaqsFor("shop")} title="Beauty supply questions" />
    </div>
  );
}
