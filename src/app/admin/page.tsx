import type { Metadata } from "next";
import Link from "next/link";
import { getDataProvider } from "@/lib/providers";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage() {
  const db = getDataProvider();
  const [reserved, products, customers, subs, drafts] = await Promise.all([
    db.orders.list({ status: "reserved" }),
    db.products.list(),
    db.customers.list({ limit: 1000 }),
    db.subscribers.stats(),
    db.blog.list({ status: "review" }),
  ]);
  const cards = [
    { title: "Pickup reservations", value: reserved.length, desc: "Pull from the shelf and mark ready.", href: "/admin/orders" },
    { title: "Products in the shop", value: products.length, desc: "Add items, change prices and photos, or hide what's out of stock.", href: "/admin/products" },
    { title: "Customers", value: customers.length, desc: "CRM profiles from pickup orders, accounts and signups.", href: "/admin/customers" },
    { title: "Newsletter", value: subs.active, desc: `${subs.pending_confirmation} pending confirmation.`, href: "/admin/newsletter" },
    { title: "Posts in review", value: drafts.length, desc: "Agent/staff drafts ready for a human publish.", href: "/admin/blog" },
  ];
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Admin / CRM</p>
      <h1 className="section-title mt-4">Dashboard</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.title} href={c.href} className="card p-6 transition hover:-translate-y-0.5">
            <div className="font-display text-4xl text-espresso">{c.value}</div>
            <h2 className="mt-2 font-semibold text-espresso">{c.title}</h2>
            <p className="mt-2 text-sm leading-7 text-espresso/70">{c.desc}</p>
          </Link>
        ))}
        <a href={site.squareDashboardUrl} target="_blank" rel="noreferrer" className="card p-6 transition hover:-translate-y-0.5">
          <div className="font-display text-4xl text-espresso">↗</div>
          <h2 className="mt-2 font-semibold text-espresso">Appointments</h2>
          <p className="mt-2 text-sm leading-7 text-espresso/70">Bookings, stylist schedules, reminders and deposits are in Square.</p>
        </a>
      </div>
    </div>
  );
}
