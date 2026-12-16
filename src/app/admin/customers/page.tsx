import type { Metadata } from "next";

export const metadata: Metadata = { title: "CRM Customers", robots: { index: false, follow: false } };

const rows = [
  { name: "Sample Customer", contact: "(585) 000-0000", tag: "new", last: "—", notes: "Placeholder row. Connect Supabase `customers` table." },
];

export default function AdminCustomersPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">CRM</p>
      <h1 className="section-title mt-4">Customers</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Search, segment, and manage customer profiles. Next: connect DB, notes/tags, activity timeline, CSV export.</p>
      <div className="mt-8 overflow-hidden rounded-2xl border border-espresso/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory text-xs uppercase tracking-[0.16em] text-espresso/60">
            <tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Tag</th><th className="px-5 py-4">Last Visit</th><th className="px-5 py-4">Notes</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-espresso/8">
                <td className="px-5 py-4 font-medium">{r.name}</td><td className="px-5 py-4">{r.contact}</td><td className="px-5 py-4">{r.tag}</td><td className="px-5 py-4">{r.last}</td><td className="px-5 py-4 text-espresso/65">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
