"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { detectPhotoType, MAX_PHOTO_BYTES } from "@/lib/product-photo";
import { parsePriceCents, productCategories, slugify, type ProductCategory, type ProductInput } from "@/lib/products";
import { getDataProvider, type DataProvider } from "@/lib/providers";
import { optStr, str } from "@/lib/validate";

export type ProductFormState = { error: string | null };

/** Adds "-2", "-3"… when another product already uses the name. */
async function freeSlug(db: DataProvider, name: string): Promise<string> {
  const base = slugify(name);
  const taken = new Set((await db.products.list({ includeHidden: true })).map((p) => p.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Creates a product, or updates the one named by the hidden `slug` field. */
export async function saveProductAction(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const user = await requireStaff("/admin/products");

  const existingSlug = str(formData.get("slug"), 120);
  const name = str(formData.get("name"), 120);
  const category = str(formData.get("category"), 120) as ProductCategory;
  const typedPrice = str(formData.get("price"), 20);
  const priceCents = typedPrice ? parsePriceCents(typedPrice) : null;
  const description = str(formData.get("description"), 1000);
  if (!name) return { error: "Please enter a product name." };
  if (!productCategories.includes(category)) return { error: "Please choose a category." };
  if (typedPrice && priceCents === null) return { error: "Please enter the price as a number between 0.01 and 10,000, like 79 or 12.50." };
  if (!description) return { error: "Please add a short description." };

  const input: Omit<ProductInput, "image"> = {
    name,
    category,
    priceCents,
    priceFrom: formData.get("priceFrom") === "on",
    description,
    stylistPick: optStr(formData.get("stylistPick"), 300),
    usedInSalon: formData.get("usedInSalon") === "on",
    hidden: formData.get("visible") !== "on",
  };

  const photo = formData.get("photo");
  let photoBytes: Uint8Array | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PHOTO_BYTES) return { error: "That photo is too large. Please use one under 5 MB." };
    photoBytes = new Uint8Array(await photo.arrayBuffer());
  }
  const photoType = photoBytes && detectPhotoType(photoBytes);
  if (photoBytes && !photoType) return { error: "That photo can't be used. Please choose a JPG, PNG or WebP picture." };

  const db = getDataProvider();
  let slug = existingSlug;
  try {
    const image = photoBytes && photoType ? await db.products.uploadPhoto(photoBytes, photoType) : undefined;
    if (existingSlug) {
      const updated = await db.products.update(existingSlug, image === undefined ? input : { ...input, image });
      if (!updated) return { error: "This product no longer exists. Go back to the product list and try again." };
    } else {
      slug = await freeSlug(db, name);
      await db.products.create(slug, { ...input, image: image ?? "" });
    }
    await db.audit.log({ actorType: "staff", actorId: user.id, action: existingSlug ? "product.update" : "product.create", entity: "product", entityId: slug, payload: { name, priceCents, hidden: input.hidden } });
  } catch (err) {
    console.error("[products] save failed", err);
    return { error: "Could not save the product. Nothing was changed. Please try again." };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/products?saved=${encodeURIComponent(slug)}`);
}

/** One-tap Hide / Show from the product list. */
export async function setProductHiddenAction(formData: FormData) {
  const user = await requireStaff("/admin/products");
  const slug = str(formData.get("slug"), 120);
  const hidden = formData.get("hidden") === "true";
  if (!slug) return;
  const db = getDataProvider();
  if (!(await db.products.update(slug, { hidden }))) return;
  await db.audit.log({ actorType: "staff", actorId: user.id, action: hidden ? "product.hide" : "product.show", entity: "product", entityId: slug });
  revalidatePath("/", "layout");
}
