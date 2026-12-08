"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";

export function CartLink({ className = "" }: { className?: string }) {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <Link href="/cart" className={`text-sm font-medium text-espresso/80 hover:text-clay ${className}`} aria-label="Reserve list">
      Reserve list{mounted && count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
