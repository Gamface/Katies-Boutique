import Image from "next/image";
import Link from "next/link";
import { galleryItems } from "@/lib/data";
import { site } from "@/lib/site";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Real sew-ins, braids, silk presses, and beauty supply transformations from Katie's Hair Boutique in Rochester, NY 14621.",
};

export default function GalleryPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Transformations</p>
      <h1 className="section-title mt-4">Real styles. Real confidence.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Healthy, polished styles by Mrs. Katie & Alexis. See the look, know the service, and book the same result.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div>
          <BeforeAfterSlider
            before="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=70&sat=-30&bri=-10"
            after="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80"
            alt="Silk press transformation"
          />
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-espresso">Silk Press + Healthy Hair Trim</p>
              <p className="text-xs text-espresso/60">Styled by Mrs. Katie & Alexis • Rochester, NY</p>
            </div>
            <Link href="/book?service=silk-press" className="text-sm font-semibold text-clay hover:text-gold">Book this look →</Link>
          </div>
        </div>
        <div>
          <BeforeAfterSlider
            before="https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=70&sat=-25&bri=-10"
            after="https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80"
            alt="Protective style transformation"
          />
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-espresso">Protective Braid Install</p>
              <p className="text-xs text-espresso/60">Styled by Alexis • Scalp prep + braid hair available in-store</p>
            </div>
            <Link href="/book?service=knotless-braids" className="text-sm font-semibold text-clay hover:text-gold">Book this look →</Link>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="font-display text-2xl text-espresso sm:text-3xl">More from the chair</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {galleryItems.map((g, i) => (
            <figure key={`${g.label}-${i}`} className="group overflow-hidden rounded-2xl bg-sand">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={g.src} alt={g.alt} fill className="object-cover transition duration-500 group-hover:scale-[1.03]" />
              </div>
              <figcaption className="bg-white p-4">
                <p className="text-sm font-medium text-espresso">{g.label}</p>
                <p className="mt-1 text-xs text-espresso/60">{g.service} • Styled by {g.stylist}</p>
                <Link href="/book" className="mt-3 inline-block text-xs font-semibold text-clay hover:text-gold">Book this look →</Link>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        {site.socials.instagram && <a href={site.socials.instagram} target="_blank" rel="noreferrer" className="btn-primary">Follow on Instagram</a>}
        {site.socials.tiktok && <a href={site.socials.tiktok} target="_blank" rel="noreferrer" className="btn-outline">See TikTok</a>}
        <Link href="/review" className="btn-outline">Leave a Google Review</Link>
      </div>
    </div>
  );
}
