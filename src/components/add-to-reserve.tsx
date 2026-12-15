"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { QuantityStepper } from "@/components/quantity-stepper";

/** Product actions: quantity, Add to cart, and Buy now (pick up in store) which goes straight to checkout. */
export function AddToReserve({ productSlug, name, priceLabel, compact = false }: { productSlug: string; name: string; priceLabel: string; compact?: boolean }) {
  const add = useCart((s) => s.add);
  const router = useRouter();
  const [variant, setVariant] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function addToCart(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    add({ productSlug, name, priceLabel, variant, quantity });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  function buyNow() {
    add({ productSlug, name, priceLabel, variant, quantity });
    router.push("/cart#checkout");
  }

  if (compact) {
    return (
      <button type="button" onClick={addToCart} className="text-sm font-semibold text-clay hover:text-gold">
        {added ? "Added ✓" : "+ Add to cart"}
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium text-espresso" htmlFor={`variant-${productSlug}`}>Texture / length / shade (optional)</label>
        <input id={`variant-${productSlug}`} value={variant} onChange={(e) => setVariant(e.target.value)} placeholder='e.g. Body wave, 18" + 20" + 22"' className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold" />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-espresso">Quantity</span>
        <QuantityStepper value={quantity} onChange={setQuantity} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={buyNow} className="btn-primary">Buy Now, Pick Up In Store</button>
        <button type="button" onClick={() => addToCart()} className="btn-outline">{added ? "Added to cart ✓" : "Add to Cart"}</button>
      </div>
      {added && <Link href="/cart" className="inline-block text-sm font-semibold text-clay underline">View cart →</Link>}
      <p className="text-xs leading-5 text-espresso/55">No online payment. Pay at the counter when you pick up. We confirm stock and final price first.</p>
    </div>
  );
}
