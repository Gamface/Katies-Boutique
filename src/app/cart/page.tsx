import type { Metadata } from "next";
import { ReserveCart } from "@/components/reserve-cart";

export const metadata: Metadata = { title: "Reserve List", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Reserve for Pickup</p>
      <h1 className="section-title mt-4">Your reserve list.</h1>
      <p className="mt-4 mb-10 max-w-2xl text-sm leading-7 text-espresso/70">We&apos;ll pull your items from the shelf and have them ready at your chair or the counter. $0 shipping, pay in store.</p>
      <ReserveCart />
    </div>
  );
}
