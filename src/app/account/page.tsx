import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "My Account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Customer Account</p>
      <h1 className="section-title mt-4">My account</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">This area will be protected by login. It will show bookings, orders, profile, and newsletter preferences.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { title: "My Bookings", desc: "Upcoming and past appointments, rebook/cancel links.", href: "/book" },
          { title: "My Orders", desc: "Pickup orders and product reservations.", href: "/shop" },
          { title: "Preferences", desc: "Profile details and newsletter/marketing consent.", href: "/contact" },
        ].map((c) => (
          <div key={c.title} className="card p-6">
            <h2 className="font-display text-2xl text-espresso">{c.title}</h2>
            <p className="mt-3 text-sm leading-7 text-espresso/70">{c.desc}</p>
            <Link href={c.href} className="mt-5 inline-block text-sm font-semibold text-clay underline">Go →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
