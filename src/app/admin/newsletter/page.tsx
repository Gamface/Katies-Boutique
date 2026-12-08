import type { Metadata } from "next";
import { getDataProvider } from "@/lib/providers";
import { AdminTable } from "@/components/admin-table";

export const metadata: Metadata = { title: "Newsletter Admin", robots: { index: false } };

export default async function AdminNewsletterPage() {
  const db = getDataProvider();
  const [stats, subscribers] = await Promise.all([db.subscribers.stats(), db.subscribers.list()]);
  const alerts = subscribers.filter((s) => s.status === "active" && s.tags.includes("walkin-restock-alerts")).length;
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Newsletter</p>
      <h1 className="section-title mt-4">Subscribers</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Double opt-in with consent logged here. Confirmed subscribers sync to Listmonk for campaigns when LISTMONK_URL is set.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        {[
          ["Active", stats.active],
          ["Pending", stats.pending_confirmation],
          ["Unsubscribed", stats.unsubscribed],
          ["Walk-in / restock alerts", alerts],
        ].map(([label, value]) => (
          <div key={label} className="card p-5"><div className="font-display text-3xl text-espresso">{value}</div><div className="text-sm text-espresso/65">{label}</div></div>
        ))}
      </div>
      <AdminTable headers={["Email", "Status", "Tags", "Source", "Consent"]} empty={!subscribers.length}>
        {subscribers.map((s) => (
          <tr key={s.id} className="border-t border-espresso/10">
            <td className="px-5 py-4">{s.email}</td>
            <td className="px-5 py-4">{s.status.replace("_", " ")}</td>
            <td className="px-5 py-4 text-xs">{s.tags.join(", ")}</td>
            <td className="px-5 py-4">{s.source}</td>
            <td className="px-5 py-4 text-xs">{s.consentAt.slice(0, 10)}{s.confirmedAt && ` · confirmed ${s.confirmedAt.slice(0, 10)}`}</td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
