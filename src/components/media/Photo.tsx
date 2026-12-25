import Image from "next/image";
import type { Photo as PhotoData } from "@/lib/schemas";
import { cn } from "@/lib/cn";

type PhotoProps = {
  photo: PhotoData;
  sizes: string;
  /** "cover" fills the parent and crops around the focal point, "contain" shows all of it. Default: own shape. */
  fit?: "cover" | "contain";
  /** For a photo that repeats what the text beside it already says. */
  decorative?: boolean;
  eager?: boolean;
  className?: string;
};

/** The only way photos reach a page. If the file fails to load, the panel color and alt text stay in its place. */
export function Photo({ photo, sizes, fit, decorative = false, eager = false, className }: PhotoProps) {
  const size = fit ? { fill: true } : { width: photo.width, height: photo.height };
  const shape = fit === "contain" ? "object-contain" : fit === "cover" ? "bg-panel object-cover" : "h-auto w-full bg-panel";
  return (
    <Image
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={cn(shape, className)}
      style={fit === "cover" ? { objectPosition: `${photo.focal[0]}% ${photo.focal[1]}%` } : undefined}
      {...size}
    />
  );
}
