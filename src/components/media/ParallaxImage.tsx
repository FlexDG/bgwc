import { Parallax } from "@/components/motion/Parallax";
import type { Photo as PhotoData } from "@/lib/schemas";
import { Photo } from "./Photo";

/** Percent of the image. It is 120% as tall as its frame, so anything past 8.3 would show an edge. */
const TRAVEL = 8;

/** A full-bleed photo behind a flat overlay that drifts slower than the page. Text goes in front of it. */
export function ParallaxImage({ photo }: { photo: PhotoData }) {
  return (
    <div className="absolute inset-0 overflow-clip" aria-hidden="true">
      <Parallax from={{ y: -TRAVEL }} to={{ y: TRAVEL }} className="absolute inset-x-0 -top-[10%] h-[120%]">
        <Photo photo={photo} decorative fit="cover" sizes="100vw" />
      </Parallax>
      <div className="absolute inset-0 bg-night opacity-60" />
    </div>
  );
}
