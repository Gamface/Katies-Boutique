import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDataProvider } from "@/lib/providers";
import { signOutAction } from "@/lib/actions/auth";
import { formatTime } from "@/lib/booking";
import { FormNotice } from "@/components/form-notice";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  if (!isSupabaseConfigured()) {
    return (
      <div className="container-shell py-14 sm:py-20">
        <p className="eyebrow">Customer Account</p>
        <h1 className="section-title mt-4">My account</h1>
        <FormNotice notice="Customer accounts switch on once Supabase is connected. Until then, book online or call us and we'll take care of you." />
        <div className="mt-6 flex gap-3"><Link href="/book" className="btn-primary">Book Appointment</Link><Link href="/cart" className="btn-outline">Reserve List</Link></div>
      </div>
    );
  }
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="container-shell py-14 sm:py-20">
        <h1 className="section-title">Please sign in.</h1>
        <Link href="/login?next=/account" className="btn-primary mt-6">Sign In</Link>
      </div>
    );
  }
  const db = getDataProvider();
  const [bookings, orders] = await Promise.all([db.bookings.listForEmail(user.email), db.orders.listForEmail(user.email)]);
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Customer Account</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="section-title">Hi{user.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}.</h1>
        <div className="flex gap-3">
          {(user.role === "staff" || user.role === "admin") && <Link href="/admin" className="btn-outline">Admin</Link>}
          <form action={signOutAction}><button className="btn-outline" type="submit">Sign out</button></form>
        </div>
      </div>
      <FormNotice error={searchParams.error} />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-display text-2xl text-espresso">My bookings</h2>
          {bookings.length ? (
            <ul className="mt-4 divide-y divide-espresso/10 text-sm">
              {bookings.map((b) => (
                <li key={b.id} className="flex justify-between gap-3 py-3">
                  <span><strong className="text-espresso">{b.serviceName}</strong><br /><span className="text-espresso/60">{b.preferredDate} · {formatTime(b.preferredTime)}</span></span>
                  <span className="text-xs uppercase tracking-[0.12em] text-clay">{b.status.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-espresso/65">No bookings yet.</p>}
          <Link href="/book" className="btn-primary mt-5">Book Again</Link>
        </section>
        <section className="card p-6">
          <h2 className="font-display text-2xl text-espresso">My pickup orders</h2>
          {orders.length ? (
            <ul className="mt-4 divide-y divide-espresso/10 text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex justify-between gap-3 py-3">
                  <span>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}<br /><span className="text-espresso/60">{o.createdAt.slice(0, 10)}</span></span>
                  <span className="text-xs uppercase tracking-[0.12em] text-clay">{o.status.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-espresso/65">No pickup orders yet.</p>}
          <Link href="/shop" className="btn-outline mt-5">Shop Supplies</Link>
        </section>
      </div>
    </div>
  );
}
