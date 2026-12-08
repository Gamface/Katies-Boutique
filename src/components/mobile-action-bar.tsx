import Link from "next/link";
import { site } from "@/lib/site";

export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-espresso/10 bg-ivory/95 p-3 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-7xl gap-3">
        <a href={site.phoneHref} className="btn-outline flex-1">Call {site.phone}</a>
        <Link href="/book" className="btn-primary flex-1">Book Online</Link>
      </div>
    </div>
  );
}
