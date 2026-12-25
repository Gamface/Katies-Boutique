import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getDataProvider } from "@/lib/providers";
import { setProductHiddenAction } from "@/lib/actions/products";
import { AdminTable } from "@/components/admin-table";
import { FormNotice } from "@/components/form-notice";
import { ProductImage } from "@/components/product-image";

export const metadata: Metadata = { title: "Products", robots: { index: false } };

export default async function AdminProductsPage(props: { searchParams: Promise<{ saved?: string }> }) {
  await requireStaff("/admin/products");
  const { saved } = await props.searchParams;
  const products = await getDataProvider().products.list({ includeHidden: true });
  const savedProduct = products.find((p) => p.slug === saved);
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Beauty supply shop</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">Add a product</Link>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Changes show in the shop right away. New products appear first in their category, and the first four are also on the home page. Hide anything that&apos;s out of stock; you can show it again anytime.</p>
      <FormNotice notice={savedProduct && `Saved “${savedProduct.name}”. ${savedProduct.hidden ? "It's hidden from the shop." : "It's in the shop now."}`} />
      <AdminTable headers={["Product", "Category", "Price", "In the shop", ""]} empty={!products.length}>
        {products.map((p) => (
          <tr key={p.slug} className="border-t border-espresso/10">
            <td className="px-5 py-4">
              <div className="flex items-center gap-4">
                <div className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand ${p.hidden ? "opacity-50" : ""}`}>
                  {p.image && <ProductImage src={p.image} alt="" sizes="64px" />}
                </div>
                <div>
                  <Link href={`/admin/products/${p.slug}/edit`} className="font-medium hover:text-clay">{p.name}</Link>
                  {!p.image && <div className="text-xs text-espresso/60">No photo yet</div>}
                </div>
              </div>
            </td>
            <td className="px-5 py-4">{p.category}</td>
            <td className="px-5 py-4 whitespace-nowrap">{p.price}</td>
            <td className="px-5 py-4">{p.hidden ? <span className="text-espresso/55">Hidden</span> : <Link href={`/shop/${p.slug}`} className="underline hover:text-clay">Showing</Link>}</td>
            <td className="px-5 py-4">
              <div className="flex items-center justify-end gap-5 text-xs font-semibold text-clay">
                <Link href={`/admin/products/${p.slug}/edit`} className="underline" aria-label={`Edit ${p.name}`}>Edit</Link>
                <form action={setProductHiddenAction}>
                  <input type="hidden" name="slug" value={p.slug} />
                  <input type="hidden" name="hidden" value={String(!p.hidden)} />
                  <button type="submit" className="underline" aria-label={`${p.hidden ? "Show" : "Hide"} ${p.name}`}>{p.hidden ? "Show" : "Hide"}</button>
                </form>
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
