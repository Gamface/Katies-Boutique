import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
          <Image src="/images/katie/katie-harvey-portrait.webp" alt="Katie Harvey, owner of Katie's Hair Boutique" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
        </div>
        <div>
          <p className="eyebrow">Our Story</p>
          <h1 className="section-title mt-4">Rooted in Rochester. Focused on healthy hair.</h1>
          <p className="mt-6 text-base leading-8 text-espresso/75">
            Katie’s Hair Boutique & Beauty Supplies has served Rochester for over 25 years with warm, family-rooted care. Led by Mrs. Katie and Alexis, we combine expert styling with a fully stocked beauty supply shop—so you can get the hair, the products, and the install in one trusted stop.
          </p>
          <p className="mt-4 text-base leading-8 text-espresso/75">
            From sew-ins and braids to silk presses, color, and healthy-hair treatments, we believe every client deserves a style that looks beautiful and protects the hair underneath.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-espresso/10 bg-white p-5">
              <h2 className="font-display text-2xl text-espresso">Mrs. Katie</h2>
              <p className="mt-2 text-sm leading-7 text-espresso/70">Founder and owner Katie Harvey brings over 50 years of service, and is known for warmth, honesty, and healthy-hair care.</p>
            </div>
            <div className="rounded-2xl border border-espresso/10 bg-white p-5">
              <h2 className="font-display text-2xl text-espresso">Alexis</h2>
              <p className="mt-2 text-sm leading-7 text-espresso/70">Precision stylist bringing clean finishes, modern looks, and detail-focused installs.</p>
            </div>
          </div>
          <p className="mt-8 text-sm text-espresso/65">Visit us at {site.address} or call <a className="text-clay underline" href={site.phoneHref}>{site.phone}</a>.</p>
        </div>
      </div>
    </div>
  );
}
