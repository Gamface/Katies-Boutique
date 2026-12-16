import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const cards = [
  { title: "CRM Customers", desc: "Search customers, view history, notes, tags, and consent.", href: "/admin/customers" },
  { title: "Bookings", desc: "View upcoming bookings synced from provider/manual entries.", href: "/admin" },
  { title: "Orders", desc: "Pickup reservations and online orders.", href: "/admin" },
  { title: "Newsletter", desc: "Subscribers, segments, campaigns, and send logs.", href: "/admin/newsletter" },
  { title: "Blog / AI Agent", desc: "Create drafts manually or via agent API (draft-first workflow).", href: "/blog" },
  { title: "Services & Products", desc: "Manage catalog content (CMS/DB-backed next).", href: "/services" },
];

export default function AdminPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Admin / CRM</p>
      <h1 className="section-title mt-4">Dashboard</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Protected admin area (role-based auth to be wired). This will centralize customers, bookings, orders, newsletter, and blog operations.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.title} href={c.href} className="card p-6 transition hover:-translate-y-0.5">
            <h2 className="font-display text-2xl text-espresso">{c.title}</h2>
            <p className="mt-3 text-sm leading-7 text-espresso/70">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
