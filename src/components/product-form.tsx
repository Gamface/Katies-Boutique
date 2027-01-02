"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { saveProductAction } from "@/lib/actions/products";
import { priceInputValue, productCategories, stockInputValue, type Product } from "@/lib/products";
import { ProductImage } from "@/components/product-image";

const field = "w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold";
const label = "mb-2 block text-sm font-medium text-espresso";
const MAX_SIDE = 1600;

/** Phone photos are often 5-12 MB. Shrink them in the browser so they upload quickly (this also drops location data). */
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.fillStyle = "#fff"; // see-through PNGs would turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not convert the photo");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, save, saving] = useActionState(saveProductAction, { error: null });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const latestPick = useRef(0);

  useEffect(() => {
    if (!photo) return setPreview("");
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const pick = ++latestPick.current;
    setPhotoError("");
    setPhoto(null);
    setPreparing(Boolean(file));
    if (!file) return;
    try {
      const small = await shrinkPhoto(file);
      if (pick === latestPick.current) setPhoto(small);
    } catch {
      if (pick === latestPick.current) setPhotoError("That photo couldn't be opened. Please choose a JPG or PNG picture.");
    } finally {
      if (pick === latestPick.current) setPreparing(false);
    }
  }

  // Submitted by hand rather than with <form action>, which would clear the fields when there's an error to fix.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (photo) data.set("photo", photo);
    startTransition(() => save(data));
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {product && <input type="hidden" name="slug" value={product.slug} />}

      <div className="card space-y-5 p-6">
        <div>
          <label className={label} htmlFor="name">Product name</label>
          <input id="name" name="name" required maxLength={120} defaultValue={product?.name} placeholder="e.g. Satin bonnet, large" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="category">Category</label>
          <select id="category" name="category" required defaultValue={product?.category ?? ""} className={field}>
            <option value="" disabled>Choose one</option>
            {productCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="price">Price in dollars (optional)</label>
          <input id="price" name="price" inputMode="decimal" maxLength={20} defaultValue={product && priceInputValue(product.priceCents)} placeholder="e.g. 12.50" className={field} />
          <p className="mt-2 text-xs leading-5 text-espresso/55">Leave it blank and the shop will say &ldquo;Price in store&rdquo;.</p>
          <label className="mt-3 flex items-start gap-3 text-sm text-espresso/80">
            <input type="checkbox" name="priceFrom" defaultChecked={product?.priceFrom} className="mt-1 accent-clay" />
            <span>Price varies by length, size or brand (shows as &ldquo;From $…&rdquo;)</span>
          </label>
        </div>
        <div>
          <label className={label} htmlFor="stock">How many you have (optional)</label>
          {product && <input type="hidden" name="stockBefore" value={stockInputValue(product.stock)} />}
          <input id="stock" name="stock" inputMode="numeric" maxLength={5} defaultValue={product && stockInputValue(product.stock)} placeholder="e.g. 12" className={field} />
          <p className="mt-2 text-xs leading-5 text-espresso/55">Website orders lower this for you. At 0 the shop says &ldquo;Out of stock&rdquo;. Leave it blank if you don&apos;t want to count this item.</p>
        </div>
        <div>
          <label className={label} htmlFor="description">Description</label>
          <textarea id="description" name="description" required maxLength={1000} defaultValue={product?.description} placeholder="One or two sentences about what it is and who it's for." className={`${field} min-h-28`} />
        </div>
        <div>
          <label className={label} htmlFor="stylistPick">Stylist tip (optional)</label>
          <input id="stylistPick" name="stylistPick" maxLength={300} defaultValue={product?.stylistPick ?? ""} placeholder="e.g. Mrs. Katie's pick for keeping braids fresh overnight." className={field} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <label className={label} htmlFor="photo">Photo</label>
          <div className="relative mx-auto aspect-square max-w-[220px] overflow-hidden rounded-xl bg-sand">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local preview, not a page image
              <img src={preview} alt="New photo preview" className="h-full w-full object-cover" />
            ) : (
              <ProductImage src={product?.image ?? ""} alt={product?.name ?? ""} sizes="220px" />
            )}
          </div>
          <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} className="mt-4 block w-full text-sm text-espresso/70 file:mr-3 file:rounded-full file:border-0 file:bg-gold/20 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-espresso" />
          <p className="mt-3 text-xs leading-5 text-espresso/55">{product?.image ? "Choose a photo only if you want to replace the current one." : "Square photos fit best. You can add one later."}</p>
          {photoError && <p className="mt-2 text-sm text-red-700" role="alert">{photoError}</p>}
        </div>

        <div className="card space-y-4 p-6">
          <label className="flex items-start gap-3 text-sm text-espresso/80">
            <input type="checkbox" name="visible" defaultChecked={!product?.hidden} className="mt-1 accent-clay" />
            <span><span className="font-medium text-espresso">Show in the shop</span><br />Untick to keep it here without customers seeing it.</span>
          </label>
          <label className="flex items-start gap-3 text-sm text-espresso/80">
            <input type="checkbox" name="usedInSalon" defaultChecked={product?.usedInSalon} className="mt-1 accent-clay" />
            <span><span className="font-medium text-espresso">Used in the salon</span><br />Adds the &ldquo;Used in the salon&rdquo; badge to the photo.</span>
          </label>
        </div>

        {state.error && <p className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800" role="alert">{state.error}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving || preparing || Boolean(photoError)} className="btn-primary disabled:opacity-60">{preparing ? "Preparing photo…" : saving ? "Saving…" : product ? "Save changes" : "Add product"}</button>
          <Link href="/admin/products" className="btn-outline">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
