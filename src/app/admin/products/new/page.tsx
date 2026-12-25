import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { ProductForm } from "@/components/product-form";

export const metadata: Metadata = { title: "Add a Product", robots: { index: false } };

export default async function NewProductPage() {
  await requireStaff("/admin/products/new");
  return (
    <div className="container-shell py-14 sm:py-20">
      <Link href="/admin/products" className="text-sm font-medium text-clay hover:text-gold">← All products</Link>
      <h1 className="section-title mt-4">Add a product</h1>
      <ProductForm />
    </div>
  );
}
