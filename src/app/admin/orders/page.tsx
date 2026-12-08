import type { Metadata } from "next";
import { getDataProvider, orderStatuses, type OrderStatus } from "@/lib/providers";
import { updateOrderStatusAction } from "@/lib/actions/admin";
import { AdminTable, StatusForm } from "@/components/admin-table";

export const metadata: Metadata = { title: "Pickup Orders", robots: { index: false } };

export default async function AdminOrdersPage(props: { searchParams: Promise<{ status?: string }> }) {
  const searchParams = await props.searchParams;
  const status = orderStatuses.includes(searchParams.status as OrderStatus) ? (searchParams.status as OrderStatus) : undefined;
  const orders = await getDataProvider().orders.list({ status });
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Reserve for pickup</p>
      <h1 className="section-title mt-4">Pickup orders</h1>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <a href="/admin/orders" className={!status ? "font-semibold text-clay" : "text-espresso/70"}>All</a>
        {orderStatuses.map((s) => <a key={s} href={`/admin/orders?status=${s}`} className={status === s ? "font-semibold text-clay" : "text-espresso/70"}>{s.replace("_", " ")}</a>)}
      </div>
      <AdminTable headers={["Placed", "Client", "Items", "Pickup", "Notes", "Status"]} empty={!orders.length}>
        {orders.map((o) => (
          <tr key={o.id} className="border-t border-espresso/10 align-top">
            <td className="px-5 py-4 whitespace-nowrap">{o.createdAt.slice(0, 10)}</td>
            <td className="px-5 py-4"><div className="font-medium">{o.customerName}</div><div className="text-xs text-espresso/60">{o.customerPhone}<br />{o.customerEmail}</div></td>
            <td className="px-5 py-4"><ul className="space-y-1">{o.items.map((i, idx) => <li key={idx}>{i.quantity} × {i.name}{i.variant && <span className="text-espresso/60"> ({i.variant})</span>}</li>)}</ul></td>
            <td className="px-5 py-4">{o.pickupDate || "—"}</td>
            <td className="px-5 py-4 max-w-xs text-espresso/70">{o.notes}</td>
            <td className="px-5 py-4"><StatusForm action={updateOrderStatusAction} id={o.id} value={o.status} options={orderStatuses} /></td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
