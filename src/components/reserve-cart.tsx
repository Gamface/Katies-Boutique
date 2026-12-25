"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { site } from "@/lib/site";
import { QuantityStepper } from "@/components/quantity-stepper";

const field = "w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold";

export function ReserveCart() {
  const { items, setQuantity, remove, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", pickupDate: "", notes: "", company: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  useEffect(() => setMounted(true), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: items.map((i) => ({ productSlug: i.productSlug, quantity: i.quantity, variant: i.variant || null })) }),
      });
      const data = await res.json();
      if (Array.isArray(data.unavailable)) {
        const names = items.filter((i) => data.unavailable.includes(i.productSlug)).map((i) => i.name);
        if (names.length) throw new Error(`No longer available: ${Array.from(new Set(names)).join(", ")}. Please remove from your cart, then place your order again.`);
      }
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      clear();
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send your reservation.");
    }
  }

  if (!mounted) return <div className="card p-8 text-sm text-espresso/60">Loading your cart…</div>;

  if (status === "done") {
    return (
      <div className="card p-8" role="status">
        <h2 className="font-display text-3xl text-espresso">Order placed! We&apos;ll confirm shortly.</h2>
        <p className="mt-3 text-sm leading-7 text-espresso/70">We&apos;ll check stock, confirm pricing, and text or call you when it&apos;s ready at {site.address}. Pay in store at pickup. A copy was sent to your email.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/book?bundlePrompt=true" className="btn-primary">Book Your Install</Link>
          <Link href="/shop" className="btn-outline">Keep Browsing</Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="card p-8">
        <h2 className="font-display text-2xl text-espresso">Your cart is empty.</h2>
        <p className="mt-2 text-sm text-espresso/65">Add hair, haircare, or tools and we&apos;ll have them ready at the shop.</p>
        <Link href="/shop" className="btn-primary mt-6">Browse Supplies</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="card p-6">
        <h2 className="font-display text-2xl text-espresso">Items</h2>
        <ul className="mt-4 divide-y divide-espresso/10">
          {items.map((i) => (
            <li key={`${i.productSlug}-${i.variant}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <Link href={`/shop/${i.productSlug}`} className="font-medium text-espresso hover:text-clay">{i.name}</Link>
                <div className="text-xs text-espresso/60">{i.variant || "Stylist will help match"} · {i.priceLabel}</div>
              </div>
              <div className="flex items-center gap-3">
                <QuantityStepper value={i.quantity} onChange={(n) => setQuantity(i.productSlug, i.variant, n)} label={`Quantity for ${i.name}`} />
                <button type="button" onClick={() => remove(i.productSlug, i.variant)} className="text-xs font-semibold text-clay underline">Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-gold/10 p-4 text-xs leading-6 text-espresso/75">Prices vary by texture, length, and brand. We confirm the final price before pickup. No payment online: pay in store.</p>
      </div>
      <form id="checkout" onSubmit={submit} className="card scroll-mt-32 space-y-4 p-6">
        <h2 className="font-display text-2xl text-espresso">Checkout: pick up in store</h2>
        <p className="text-xs leading-5 text-espresso/60">{items.reduce((n, i) => n + i.quantity, 0)} item(s). Pay at the counter when you pick up.</p>
        <input required placeholder="Full name" autoComplete="name" className={field} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <input required type="tel" placeholder="Mobile phone" autoComplete="tel" className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input required type="email" placeholder="Email" autoComplete="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <div>
          <label className="mb-2 block text-sm font-medium text-espresso" htmlFor="pickup">Pickup or appointment date (optional)</label>
          <input id="pickup" type="date" className={field} value={form.pickupDate} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })} />
        </div>
        <textarea placeholder="Notes (e.g. for my sew-in on Saturday)" className={`${field} min-h-24`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button type="submit" disabled={status === "loading"} className="btn-primary w-full disabled:opacity-60">{status === "loading" ? "Sending…" : "Place Pickup Order"}</button>
      </form>
    </div>
  );
}
