import Image from "next/image";

/** Fills its (positioned, aspect-ratio'd) parent. SVG placeholders skip the optimiser. */
export function Photo({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.endsWith(".svg")}
      style={{ objectFit: "cover" }}
    />
  );
}
