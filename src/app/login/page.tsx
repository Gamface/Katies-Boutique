import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Login", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-lg card p-8">
        <p className="eyebrow">Customer Account</p>
        <h1 className="mt-4 font-display text-4xl text-espresso">Sign in</h1>
        <p className="mt-3 text-sm leading-7 text-espresso/70">View bookings, orders, and manage your newsletter preferences. (Supabase Auth wiring next.)</p>
        <form className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-espresso" htmlFor="email">Email</label>
            <input id="email" type="email" className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold" placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-espresso" htmlFor="password">Password</label>
            <input id="password" type="password" className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold" placeholder="••••••••" />
          </div>
          <button type="button" className="btn-primary w-full">Sign In (coming soon)</button>
        </form>
        <p className="mt-5 text-sm text-espresso/65">No account? <Link href="/signup" className="font-semibold text-clay underline">Create one</Link></p>
      </div>
    </div>
  );
}
