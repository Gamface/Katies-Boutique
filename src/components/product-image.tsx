import Image from "next/image";

/** Product photo that fills its (relative) parent, with a quiet placeholder when staff haven't added one yet. */
export function ProductImage({ src, alt, sizes, className = "", priority }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  if (!src) {
    return <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs font-medium text-espresso/50">Photo coming soon</div>;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
