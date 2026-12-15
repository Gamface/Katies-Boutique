import type { Metadata } from "next";
import { getDataProvider } from "@/lib/providers";
import { AdminTable } from "@/components/admin-table";

export const metadata: Metadata = { title: "CRM Customers", robots: { index: false } };

export default async function AdminCustomersPage(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const q = (searchParams.q || "").slice(0, 80);
  const customers = await getDataProvider().customers.list({ search: q || undefined });
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">CRM</p>
      <h1 className="section-title mt-4">Customers</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Profiles are created automatically from bookings, pickup orders, newsletter signups, and accounts.</p>
      <form className="mt-6 flex max-w-md gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, email, phone" className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-2 text-sm" />
        <button className="btn-outline" type="submit">Search</button>
      </form>
      <AdminTable headers={["Name", "Contact", "Tags", "Source", "Last visit", "Joined"]} empty={!customers.length}>
        {customers.map((c) => (
          <tr key={c.id} className="border-t border-espresso/10">
            <td className="px-5 py-4 font-medium">{c.fullName || "—"}</td>
            <td className="px-5 py-4"><div>{c.email}</div><div className="text-xs text-espresso/60">{c.phone}</div></td>
            <td className="px-5 py-4 text-xs">{c.tags.join(", ")}</td>
            <td className="px-5 py-4">{c.source || "—"}</td>
            <td className="px-5 py-4">{c.lastVisitAt?.slice(0, 10) || "—"}</td>
            <td className="px-5 py-4">{c.createdAt.slice(0, 10)}</td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
