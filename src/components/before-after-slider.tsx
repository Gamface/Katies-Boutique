"use client";
import { useState } from "react";
import Image from "next/image";

export function BeforeAfterSlider({
  before,
  after,
  beforeAlt,
  afterAlt,
}: { before: string; after: string; beforeAlt: string; afterAlt: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand select-none">
      <Image src={after} alt={`After: ${afterAlt}`} fill className="object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <Image src={before} alt={`Before: ${beforeAlt}`} fill className="object-cover" style={{ minWidth: "100%", width: "calc(100% * 100 / " + Math.max(pos, 1) + ")" }} />
      </div>
      <div className="absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="h-full w-0.5 -translate-x-1/2 bg-white shadow" />
        <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2 py-1 text-[10px] font-bold text-espresso shadow">↔</div>
      </div>
      <input aria-label="Before and after slider" type="range" min={5} max={95} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      <span className="absolute left-3 top-3 rounded-full bg-espresso/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ivory">Before</span>
      <span className="absolute right-3 top-3 rounded-full bg-espresso/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ivory">After</span>
    </div>
  );
}
