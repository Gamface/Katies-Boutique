"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = { productSlug: string; name: string; priceLabel: string; quantity: number; variant: string };

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  setQuantity: (productSlug: string, variant: string, quantity: number) => void;
  remove: (productSlug: string, variant: string) => void;
  clear: () => void;
};

const same = (a: { productSlug: string; variant: string }, slug: string, variant: string) => a.productSlug === slug && a.variant === variant;

/** Reserve-for-pickup list, saved in localStorage. Submitted to /api/orders. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const variant = item.variant.trim();
          const existing = s.items.find((i) => same(i, item.productSlug, variant));
          if (existing) {
            return { items: s.items.map((i) => (i === existing ? { ...i, quantity: Math.min(i.quantity + (item.quantity ?? 1), 20) } : i)) };
          }
          return { items: [...s.items, { ...item, variant, quantity: item.quantity ?? 1 }] };
        }),
      setQuantity: (slug, variant, quantity) =>
        set((s) => ({ items: s.items.map((i) => (same(i, slug, variant) ? { ...i, quantity: Math.min(Math.max(quantity, 1), 20) } : i)) })),
      remove: (slug, variant) => set((s) => ({ items: s.items.filter((i) => !same(i, slug, variant)) })),
      clear: () => set({ items: [] }),
    }),
    { name: "katies-reserve-cart" },
  ),
);
