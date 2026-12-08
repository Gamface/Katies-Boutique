"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";

export function AddToReserve({ productSlug, name, priceLabel, compact = false }: { productSlug: string; name: string; priceLabel: string; compact?: boolean }) {
  const add = useCart((s) => s.add);
  const [variant, setVariant] = useState("");
  const [added, setAdded] = useState(false);

  function onAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    add({ productSlug, name, priceLabel, variant });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  if (compact) {
    return (
      <button type="button" onClick={onAdd} className="text-sm font-semibold text-clay hover:text-gold">
        {added ? "Added ✓" : "+ Reserve"}
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-espresso" htmlFor={`variant-${productSlug}`}>Texture / length / shade (optional)</label>
      <input id={`variant-${productSlug}`} value={variant} onChange={(e) => setVariant(e.target.value)} placeholder='e.g. Body wave, 18" + 20" + 22"' className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onAdd} className="btn-primary">{added ? "Added to reserve list ✓" : "Reserve for Pickup"}</button>
        {added && <Link href="/cart" className="text-sm font-semibold text-clay underline">View reserve list →</Link>}
      </div>
    </div>
  );
}
