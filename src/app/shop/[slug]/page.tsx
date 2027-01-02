import Link from "next/link";
import { notFound } from "next/navigation";
import { getDataProvider } from "@/lib/providers";
import { site } from "@/lib/site";
import { AddToReserve } from "@/components/add-to-reserve";
import { ProductImage } from "@/components/product-image";

// Products come from the database, which isn't reachable while the Docker image is built.
export const dynamic = "force-dynamic";

export default async function ProductPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const product = await getDataProvider().products.getBySlug(params.slug);
  if (!product) return notFound();
  return (
    <div className="container-shell py-14 sm:py-20">
      <Link href="/shop" className="text-sm font-medium text-clay hover:text-gold">← Back to supplies</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-sand">
          <ProductImage src={product.image} alt={product.name} sizes="(min-width: 1024px) 50vw, 100vw" priority />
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
                : "Buy now and pick up in store, or shop in person. Call or stop by and we'll match the right texture, length, and product for your style — ready at your chair with $0 shipping."}
            </p>
            <div className="mt-5">
              <AddToReserve productSlug={product.slug} name={product.name} priceLabel={product.price} stock={product.stock} />
            </div>
            <div className="mt-5 flex flex-wrap gap-4 text-sm">
              <a href={site.phoneHref} className="font-semibold text-clay underline">Or call: {site.phone}</a>
              <Link href="/book?bundlePrompt=true" className="font-semibold text-clay underline">Book Install</Link>
            </div>
          </div>
          <p className="mt-6 text-xs leading-6 text-espresso/55">Inventory and pricing may vary by texture/length/brand. Visit us at {site.address}.</p>
        </div>
      </div>
    </div>
  );
}
