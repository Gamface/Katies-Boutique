import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { getDataProvider } from "@/lib/providers";
import { ProductForm } from "@/components/product-form";

export const metadata: Metadata = { title: "Edit Product", robots: { index: false } };

export default async function EditProductPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  await requireStaff(`/admin/products/${slug}/edit`);
  const product = await getDataProvider().products.getBySlug(slug, { includeHidden: true });
  if (!product) return notFound();
  return (
    <div className="container-shell py-14 sm:py-20">
      <Link href="/admin/products" className="text-sm font-medium text-clay hover:text-gold">← All products</Link>
      <h1 className="section-title mt-4">Edit {product.name}</h1>
      <ProductForm product={product} />
    </div>
  );
}
