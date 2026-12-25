import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { bundles, services, testimonials, galleryItems } from "@/lib/data";
import { getDataProvider } from "@/lib/providers";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductImage } from "@/components/product-image";

// Products come from the database, which isn't reachable while the Docker image is built.
export const dynamic = "force-dynamic";

const trust = ["★ 4.6 Google Rating", "25+ Years in Rochester", "Walk-In Supply Shop", "Wheelchair-Accessible Parking"];

export default async function Home() {
  const products = await getDataProvider().products.list().catch((err) => {
    console.error("[home] could not load products", err);
    return [];
  });
  const featuredServices = services.slice(0, 8);
  return (
    <>
      <section className="relative overflow-hidden border-b border-espresso/10 bg-ivory">
        <div className="container-shell grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="eyebrow">{site.address.toUpperCase()} • ROCHESTER, NY 14621 • BLACK- & WOMEN-OWNED</p>
            <h1 className="mt-6 font-display text-4xl leading-[1.05] tracking-tight text-espresso sm:text-5xl lg:text-6xl">
              Flawless Installs, Healthy Hair & Full Beauty Supplies <span className="text-clay">Under One Roof.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-espresso/75 sm:text-lg">
              From custom sew-ins and braids to professional salon brands like Nairobi, Matrix, and Design Essentials—get the hair and the style in one trusted stop.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/book" className="btn-primary">Book Your Chair</Link>
              <Link href="/shop" className="btn-outline">Browse In-Store Supplies</Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 text-xs font-semibold tracking-wide text-espresso/70 sm:grid-cols-4">
              {trust.map((t) => (
                <div key={t} className="rounded-full border border-espresso/10 bg-white/70 px-3 py-2 text-center">{t}</div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
                <Image src="/images/katie/katie-harvey-portrait.webp" alt="Katie Harvey, owner of Katie's Hair Boutique" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" priority />
              </div>
              <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
                <Image src="/images/katie/katie-harvey-styling.webp" alt="Katie parting and styling a client's natural hair" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </div>
            </div>
            <div className="absolute -bottom-12 left-4 rounded-2xl border border-gold/30 bg-espresso px-4 py-3 sm:-bottom-5 sm:px-5 sm:py-4 text-ivory shadow-soft">
              <div className="text-xs font-semibold tracking-[0.2em] text-gold">EST. ROCHESTER, NY</div>
              <div className="mt-1 font-display text-2xl">Mrs. Katie & Alexis</div>
              <div className="mt-1 text-sm text-ivory/80">Mrs. Katie: over 50 years of service</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <p className="eyebrow">The Chair + Shelf Advantage</p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="section-title max-w-2xl">Skip the extra store run — <span className="text-clay">bundle your hair & install.</span></h2>
            <p className="max-w-md text-sm leading-7 text-espresso/70">Buy your hair and get it installed in one trusted stop. Transparent packages, healthy-hair care included.</p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {bundles.map((b) => (
              <article key={b.name} className="card flex flex-col p-7">
                <span className="self-start rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{b.tag}</span>
                <h3 className="mt-5 font-display text-2xl leading-tight text-espresso">{b.name}</h3>
                <p className="mt-4 flex-1 text-sm leading-7 text-espresso/75">{b.description}</p>
                <p className="mt-6 font-semibold text-espresso">{b.price}</p>
                <Link href={`/book?bundle=${b.slug}`} className="btn-primary mt-5 w-full">Book This Bundle</Link>
              </article>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-gold/20 bg-gold/10 p-5 text-sm leading-7 text-espresso/80">
            <strong>Need hair first?</strong> Reserve bundles, closures, or braiding hair for pickup before your appointment — <strong>$0 shipping</strong>. <Link href="/shop" className="font-semibold text-clay underline">Browse supplies →</Link>
          </div>
        </div>
      </section>

      <section className="border-y border-espresso/10 bg-white py-16 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Services & Transparent Pricing</p>
              <h2 className="section-title mt-4">A style for every crown.</h2>
            </div>
            <Link href="/services" className="btn-outline">View Full Menu</Link>
          </div>
          <div className="mt-10 overflow-hidden rounded-2xl border border-espresso/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-[0.16em] text-espresso/60">
                <tr>
                  <th className="px-5 py-4 font-semibold">Service</th>
                  <th className="hidden px-5 py-4 font-semibold sm:table-cell">Time</th>
                  <th className="px-5 py-4 font-semibold">Starting at</th>
                  <th className="px-5 py-4 font-semibold"><span className="sr-only">Book</span></th>
                </tr>
              </thead>
              <tbody>
                {featuredServices.map((s) => (
                  <tr key={s.slug} className="border-t border-espresso/8">
                    <td className="px-5 py-4">
                      <div className="font-medium text-espresso">{s.name}</div>
                      <div className="mt-1 text-xs text-espresso/55">Styled by {s.stylist}</div>
                    </td>
                    <td className="hidden px-5 py-4 text-espresso/65 sm:table-cell">{s.duration}</td>
                    <td className="px-5 py-4 text-espresso/75">{s.price}</td>
                    <td className="px-5 py-4 text-right"><Link href={`/book?service=${s.slug}`} className="font-semibold text-clay hover:text-gold">Book →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-6 text-espresso/55">Appointments recommended; walk-ins welcome based on chair availability. Credit & debit cards accepted.</p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <p className="eyebrow">In-Store Beauty Supply Showcase</p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="section-title max-w-2xl">Salon-grade brands you trust — <span className="text-clay">ready for pickup today.</span></h2>
            <Link href="/shop" className="btn-outline">Shop Supplies</Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <Link key={p.slug} href={`/shop/${p.slug}`} className="card group overflow-hidden">
                <div className="relative aspect-square bg-sand">
                  <ProductImage src={p.image} alt={p.name} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="transition duration-500 group-hover:scale-[1.03]" />
                  {p.usedInSalon && <span className="absolute left-3 top-3 rounded-full bg-espresso/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">Salon pick</span>}
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{p.category}</p>
                  <h3 className="mt-2 font-display text-xl text-espresso">{p.name}</h3>
                  <p className="mt-2 text-sm text-espresso/65">{p.price}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-gold/20 bg-gold/10 p-6 text-sm leading-7 text-espresso/80">
            <span className="font-semibold text-espresso">Stylist-Guided Matching:</span> Not sure which texture or product your hair needs? Ask Mrs. Katie or Alexis at the counter before you buy.
          </div>
        </div>
      </section>

      <section className="border-y border-espresso/10 bg-espresso py-16 text-ivory sm:py-20">
        <div className="container-shell">
          <p className="eyebrow border-gold/30 bg-white/5 text-gold">Social Proof</p>
          <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">Why Rochester keeps coming back to <span className="text-gold">Mrs. Katie & Alexis.</span></h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote key={t.name} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="text-gold">{"★".repeat(t.rating)}</div>
                <p className="mt-4 text-sm leading-7 text-ivory/80">“{t.quote}”</p>
                <footer className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory/55">{t.name}</footer>
              </blockquote>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/review" className="inline-flex text-sm font-semibold text-gold underline underline-offset-4">Loved your visit? Leave a Google review →</Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Recent Transformations</p>
              <h2 className="section-title mt-4">Real styles. Real confidence.</h2>
            </div>
            <Link href="/gallery" className="btn-outline">View Gallery</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {galleryItems.map((g) => (
              <figure key={g.label} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
                <Image src={g.src} alt={g.alt} fill className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/75 to-transparent p-4">
                  <div className="text-sm font-medium text-ivory">{g.label}</div>
                  <div className="mt-1 text-[11px] text-ivory/75">Styled by {g.stylist}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-espresso/10 bg-white py-16 sm:py-20">
        <div className="container-shell grid gap-8 lg:grid-cols-2">
          <div className="card p-8">
            <p className="eyebrow">Visit the Boutique</p>
            <h2 className="section-title mt-4">One trusted stop on Portland Ave.</h2>
            <div className="mt-8 space-y-5 text-sm leading-7 text-espresso/75">
              <p><span className="font-semibold text-espresso">Address:</span><br />{site.address}</p>
              <p><span className="font-semibold text-espresso">Hours:</span><br />Tuesday–Friday: 10:00 AM – 5:00 PM<br />Saturday: 9:00 AM – 3:00 PM<br />Sunday–Monday: Closed</p>
              <p><span className="font-semibold text-espresso">Phone:</span><br /><a href={site.phoneHref} className="text-clay underline underline-offset-4">{site.phone}</a></p>
              <p><span className="font-semibold text-espresso">Amenities:</span><br />Restroom on-site • Wheelchair-accessible parking • Major credit/debit cards accepted</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={site.mapUrl} target="_blank" rel="noreferrer" className="btn-primary">Get Directions</a>
              <Link href="/book" className="btn-outline">Book Appointment</Link>
            </div>
          </div>
          <div className="card flex flex-col justify-center bg-ivory p-8">
            <p className="eyebrow">Hair Tips & Promos</p>
            <h2 className="mt-4 font-display text-3xl text-espresso">Get healthy-hair tips and local specials.</h2>
            <p className="mt-4 text-sm leading-7 text-espresso/70">Join Katie’s list for new arrivals, bundle deals, and care tips from the chair. Built for our Rochester community.</p>
            <div className="mt-2 max-w-md">
              <NewsletterForm source="home-newsletter" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
