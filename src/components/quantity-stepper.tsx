"use client";

import { MAX_ORDER_QUANTITY } from "@/lib/products";

export function QuantityStepper({ value, onChange, label = "Quantity", max = MAX_ORDER_QUANTITY }: { value: number; onChange: (n: number) => void; label?: string; max?: number }) {
  const set = (n: number) => onChange(Math.min(Math.max(Math.floor(n) || 1, 1), max));
  return (
    <div className="inline-flex items-center rounded-full border border-espresso/15 bg-white" role="group" aria-label={label}>
      <button type="button" onClick={() => set(value - 1)} disabled={value <= 1} className="h-10 w-10 rounded-l-full text-lg text-espresso disabled:opacity-30" aria-label="Decrease quantity">−</button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="h-10 w-12 border-x border-espresso/10 bg-transparent text-center text-sm font-semibold text-espresso [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        aria-label={label}
      />
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} className="h-10 w-10 rounded-r-full text-lg text-espresso disabled:opacity-30" aria-label="Increase quantity">+</button>
    </div>
  );
}
