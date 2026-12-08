import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { NewsletterForm } from "@/components/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="border-t border-espresso/10 bg-espresso text-ivory">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image
            src="/images/katies-emblem.jpg"
            alt={`${site.name}: ${site.tagline} ${site.established}, ${site.yearsLine.toLowerCase()}.`}
            width={1536}
            height={1024}
            sizes="(min-width: 1024px) 280px, (min-width: 768px) 45vw, 90vw"
            className="w-full max-w-xs rounded-2xl ring-1 ring-gold/20"
          />
          <p className="mt-4 max-w-xs text-sm leading-6 text-ivory/75">Trusted Rochester haircare and beauty supplies for {site.yearsLine.toLowerCase()}.</p>
          <div className="mt-5 flex gap-3 text-sm text-gold">
            <a href={site.socials.instagram} className="hover:text-white">Instagram</a>
            <a href={site.socials.tiktok} className="hover:text-white">TikTok</a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Visit</h3>
          <p className="mt-4 text-sm leading-7 text-ivory/80">{site.address}</p>
          <a href={site.mapUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-gold underline underline-offset-4">Get Directions</a>
          <p className="mt-4 text-sm text-ivory/80">
            <a href={site.phoneHref} className="hover:text-gold">{site.phone}</a>
          </p>
          <p className="mt-3 text-sm leading-7 text-ivory/70">Tue–Fri: 10 AM – 5 PM<br />Sat: 9 AM – 3 PM<br />Sun–Mon: Closed</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Explore</h3>
          <ul className="mt-4 space-y-3 text-sm text-ivory/80">
            <li><Link href="/services" className="hover:text-gold">Services & Pricing</Link></li>
            <li><Link href="/bundles" className="hover:text-gold">Hair + Install Bundles</Link></li>
            <li><Link href="/shop" className="hover:text-gold">Beauty Supplies</Link></li>
            <li><Link href="/blog" className="hover:text-gold">Haircare Blog</Link></li>
            <li><Link href="/book" className="hover:text-gold">Book Appointment</Link></li>
            <li><Link href="/login" className="hover:text-gold">Customer Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Get Hair Tips & Promos</h3>
          <p className="mt-4 text-sm leading-6 text-ivory/75">Join the list for healthy-hair tips, new arrivals, and local specials. No spam.</p>
          <NewsletterForm tone="dark" />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-3 py-5 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. {site.established}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-gold">Privacy</Link>
            <Link href="/terms" className="hover:text-gold">Terms</Link>
            <span>Wheelchair-accessible parking • Cards accepted</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
