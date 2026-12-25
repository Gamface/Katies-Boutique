import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getDataProvider } from "@/lib/providers";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Pickup orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/blog", label: "Blog" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const provider = getDataProvider().name;
  return (
    <div>
      <div className="border-b border-espresso/10 bg-white">
        <div className="container-shell flex flex-wrap items-center justify-between gap-3 py-3">
          <nav className="flex flex-wrap gap-4 text-sm font-medium" aria-label="Admin">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="text-espresso/75 hover:text-clay">{n.label}</Link>
            ))}
            <a href={site.squareDashboardUrl} target="_blank" rel="noreferrer" className="text-espresso/75 hover:text-clay">Appointments (Square) ↗</a>
          </nav>
          <span className="text-xs text-espresso/55">{user.fullName || user.email} · data: {provider}</span>
        </div>
        {provider === "memory" && (
          <div className="bg-gold/15 px-4 py-2 text-center text-xs text-espresso/80">
            Demo mode: Supabase isn&apos;t connected, so data is kept in memory and resets when the server restarts.
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
