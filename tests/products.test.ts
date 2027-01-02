import { describe, expect, it } from "vitest";
import { detectPhotoType } from "@/lib/product-photo";
import { formatPrice, parsePriceCents, parseStock, priceInputValue, slugify, type ProductInput } from "@/lib/products";
import { memoryProvider as db } from "@/lib/providers/memory";

const input: ProductInput = { name: "Satin Pillowcase", category: "Hot Tools & Styling Essentials", priceCents: 1250, priceFrom: false, description: "Soft.", image: "", stylistPick: null, usedInSalon: false, hidden: false, stock: null };

describe("product prices", () => {
  it("reads what staff type", () => {
    expect(parsePriceCents("79")).toBe(7900);
    expect(parsePriceCents(" $12.50 ")).toBe(1250);
    expect(parsePriceCents("1,200")).toBe(120000);
    expect(parsePriceCents("19.99")).toBe(1999);
    for (const bad of ["", "0", "-5", "abc", "12.505", "1,2", "10-20", "99999999"]) expect(parsePriceCents(bad)).toBeNull();
  });

  it("shows prices and round-trips through the form", () => {
    expect(formatPrice(7900, true)).toBe("From $79");
    expect(formatPrice(1250, false)).toBe("$12.50");
    expect(formatPrice(120000, false)).toBe("$1,200");
    expect(formatPrice(null, true)).toBe("Price in store");
    expect(priceInputValue(null)).toBe("");
    for (const cents of [7900, 1250, 1999]) expect(parsePriceCents(priceInputValue(cents))).toBe(cents);
  });
});

it("reads typed stock counts", () => {
  expect(parseStock(" 12 ")).toBe(12);
  expect(parseStock("0")).toBe(0);
  expect(parseStock("")).toBeNull();
  for (const bad of ["-1", "1.5", "abc", "100000"]) expect(parseStock(bad)).toBeUndefined();
});

it("makes readable product addresses", () => {
  expect(slugify("Mrs. Katie's Pick — Édge Control (4 oz)")).toBe("mrs-katies-pick-edge-control-4-oz");
  expect(slugify("★★★")).toBe("product");
});

it("recognises photos by content, not file name", () => {
  const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  expect(detectPhotoType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe("jpg");
  expect(detectPhotoType(bytes("\x89PNG\r\n\x1a\n"))?.ext).toBe("png");
  expect(detectPhotoType(bytes("RIFF\0\0\0\0WEBPVP8 "))?.ext).toBe("webp");
  expect(detectPhotoType(bytes("<svg onload=alert(1)>"))).toBeNull();
  expect(detectPhotoType(new Uint8Array())).toBeNull();
});

describe("memory provider products", () => {
  it("starts with the original products and puts new ones first", async () => {
    expect(await db.products.list()).toHaveLength(15);
    await db.products.create("satin-pillowcase", input);
    expect((await db.products.list())[0]).toMatchObject({ slug: "satin-pillowcase", price: "$12.50" });
    await expect(db.products.create("satin-pillowcase", input)).rejects.toThrow();
  });

  it("updates the price label and hides products from the shop", async () => {
    expect((await db.products.update("satin-pillowcase", { priceCents: 1500, priceFrom: true }))?.price).toBe("From $15");
    await db.products.update("satin-pillowcase", { hidden: true });
    expect(await db.products.getBySlug("satin-pillowcase")).toBeNull();
    expect((await db.products.list()).some((p) => p.slug === "satin-pillowcase")).toBe(false);
    expect((await db.products.getBySlug("satin-pillowcase", { includeHidden: true }))?.name).toBe("Satin Pillowcase");
    expect(await db.products.update("missing", { hidden: true })).toBeNull();
  });
});
