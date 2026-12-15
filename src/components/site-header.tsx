"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { navLinks, site } from "@/lib/site";
import { CartLink } from "@/components/cart-link";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-espresso/10 bg-ivory/95 backdrop-blur">
      <div className="bg-espresso px-4 py-2 text-center text-[11px] font-medium tracking-[0.18em] text-ivory/90">
        1071 PORTLAND AVE • ROCHESTER, NY 14621 • BLACK- & WOMEN-OWNED
      </div>
      <div className="container-shell flex items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label="Katie's Hair Boutique home">
          <Image src="/images/katies-logo.png" alt="Katie's Hair Boutique logo" width={56} height={56} className="h-12 w-12 rounded-full object-cover" priority />
          <div className="leading-none">
            <div className="font-display text-xl font-semibold tracking-wide text-espresso sm:text-2xl">KATIE’S</div>
            <div className="mt-1 text-[9px] font-semibold tracking-[0.24em] text-clay">HAIR BOUTIQUE</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-espresso/80 transition hover:text-clay">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={site.phoneHref} className="text-sm font-semibold text-espresso hover:text-clay">{site.phone}</a>
          <CartLink />
          <Link href="/book" className="btn-primary">Book Appointment</Link>
          <Link href="/account" className="text-sm font-medium text-espresso/70 hover:text-clay">Account</Link>
        </div>

        <button className="inline-flex items-center rounded-md border border-espresso/15 px-3 py-2 text-sm font-medium lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav">
          Menu
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-espresso/10 bg-ivory lg:hidden">
          <nav className="container-shell flex flex-col py-4" aria-label="Mobile">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="py-3 text-sm font-medium text-espresso/85" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <CartLink className="py-3" />
            <a href={site.phoneHref} className="py-3 text-sm font-semibold text-espresso">{site.phone}</a>
            <div className="mt-2 flex gap-3">
              <Link href="/book" className="btn-primary flex-1" onClick={() => setOpen(false)}>Book Appointment</Link>
              <Link href="/account" className="btn-outline" onClick={() => setOpen(false)}>Account</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
