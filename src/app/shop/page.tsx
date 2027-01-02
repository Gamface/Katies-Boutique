import Link from "next/link";
import { getDataProvider } from "@/lib/providers";
import { productCategories } from "@/lib/products";
import { site } from "@/lib/site";
import type { Metadata } from "next";
import { AddToReserve } from "@/components/add-to-reserve";
import { ProductImage } from "@/components/product-image";

// Products come from the database, which isn't reachable while the Docker image is built.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Beauty Supplies",
  description: "Shop in-store beauty supplies in Rochester, NY 14621: human hair bundles, closures, Nairobi, Design Essentials, hot tools, and satin protection.",
};

export default async function ShopPage() {
  const products = await getDataProvider().products.list().catch((err) => {
    console.error("[shop] could not load products", err);
    return [];
  });
  const categories = productCategories.filter((cat) => products.some((p) => p.category === cat));
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">In-Store Beauty Supply Showcase</p>
      <h1 className="section-title mt-4">Beauty supplies you can trust.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Salon-grade brands and quality hair, ready for pickup at 1071 Portland Ave. Reserve before your appointment for <strong>$0 shipping</strong> and no extra store run. <Link href="/cart" className="font-semibold text-clay underline">View cart →</Link>
      </p>

      {!products.length && (
        <p className="card mt-12 p-8 text-sm leading-7 text-espresso/70">Our online shelf is being restocked. Stop by, or call <a href={site.phoneHref} className="font-semibold text-clay underline">{site.phone}</a> and we&apos;ll tell you what&apos;s in store.</p>
      )}

      {categories.map((cat) => (
        <section key={cat} className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-espresso sm:text-3xl">{cat}</h2>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.filter((p) => p.category === cat).map((p) => (
              <Link key={p.slug} href={`/shop/${p.slug}`} className="card group overflow-hidden">
                <div className="relative aspect-square bg-sand">
                  <ProductImage src={p.image} alt={p.name} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="transition duration-500 group-hover:scale-[1.03]" />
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
                    <span className="flex items-center gap-4">
                      <AddToReserve compact productSlug={p.slug} name={p.name} priceLabel={p.price} stock={p.stock} />
                      <span className="text-sm font-semibold text-clay">View →</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
