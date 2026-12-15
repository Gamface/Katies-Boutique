import Link from "next/link";
import { bundles } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hair + Install Bundles" };

export default function BundlesPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Chair + Shelf Packages</p>
      <h1 className="section-title mt-4">Bundle your hair & install.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Skip the extra store run. Get your hair, products, and install in one trusted stop at Katie’s.</p>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {bundles.map((b) => (
          <article key={b.name} className="card flex flex-col p-8">
            <span className="self-start rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{b.tag}</span>
            <h2 className="mt-5 font-display text-3xl leading-tight text-espresso">{b.name}</h2>
            <p className="mt-4 flex-1 text-sm leading-7 text-espresso/75">{b.description}</p>
            <p className="mt-6 text-lg font-semibold text-espresso">{b.price}</p>
            <Link href={`/book?bundle=${b.slug}`} className="btn-primary mt-6">Book This Bundle</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
