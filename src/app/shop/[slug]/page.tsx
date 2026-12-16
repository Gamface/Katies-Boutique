import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/lib/data";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { breadcrumbSchema, productSchema } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const p = products.find((x) => x.slug === params.slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.name} in Rochester, NY`,
    description: `${p.description} ${p.price} at Katie's beauty supply, ${site.address}. Reserve for in-store pickup.`,
    path: `/shop/${p.slug}`,
  });
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = products.find((p) => p.slug === params.slug);
  if (!product) return notFound();
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[productSchema(product), breadcrumbSchema([{ name: "Beauty Supplies", path: "/shop" }, { name: product.name, path: `/shop/${product.slug}` }])]} />
      <Link href="/shop" className="text-sm font-medium text-clay hover:text-gold">← Back to supplies</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
          <Image src={product.image} alt={product.name} fill className="object-cover" priority />
          {product.usedInSalon && <span className="absolute left-4 top-4 rounded-full bg-espresso/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">Used by Mrs. Katie & Alexis</span>}
        </div>
        <div>
          <p className="eyebrow">{product.category}</p>
          <h1 className="mt-4 font-display text-4xl text-espresso sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-espresso">{product.price}</p>
          <p className="mt-6 text-base leading-8 text-espresso/75">{product.description}</p>
          {product.stylistPick && <p className="mt-4 rounded-xl bg-gold/10 p-4 text-sm leading-7 text-espresso/80"><span className="font-semibold text-espresso">Stylist tip:</span> {product.stylistPick}</p>}
          <div className="mt-8 rounded-2xl border border-espresso/10 bg-white p-6">
            <h2 className="font-semibold text-espresso">How to get it</h2>
            <p className="mt-2 text-sm leading-7 text-espresso/70">
              {site.shopMode === "checkout"
                ? "Order online for pickup. For texture/length matching, we recommend a quick in-store consult."
                : "Reserve for in-store pickup or buy in person. Call or stop by and we'll match the right texture, length, and product for your style — ready at your chair with $0 shipping."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={site.phoneHref} className="btn-primary">Call to Reserve: {site.phone}</a>
              <Link href="/book?bundlePrompt=true" className="btn-outline">Book Install</Link>
            </div>
          </div>
          <p className="mt-6 text-xs leading-6 text-espresso/55">Inventory and pricing may vary by texture/length/brand. Visit us at {site.address}.</p>
        </div>
      </div>
    </div>
  );
}
