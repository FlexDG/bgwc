"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

type Position = { x?: number; y?: number; scale?: number };

export type Movement = {
  /** Percent of the element's own size, from entering the screen to leaving it. */
  from: Position;
  to: Position;
  /** ScrollTrigger positions. The default covers the whole time on screen. */
  start?: string;
  end?: string;
  /** Follow the surrounding `data-track` instead of the element itself, which stands still in a pinned section. */
  track?: boolean;
  /** Limit it to a media query, for example "(min-width: 64rem)". */
  when?: string;
};

type ParallaxEffectProps = Movement & { outer: RefObject<HTMLElement | null>; inner: RefObject<HTMLElement | null> };

const vars = ({ x = 0, y = 0, scale = 1 }: Position) => ({ xPercent: x, yPercent: y, scale });

/** The moving half of Parallax. It loads after the page, so the content never waits for it. */
export function ParallaxEffect({ outer, inner, from, to, start = "top bottom", end = "bottom top", track = false, when }: ParallaxEffectProps) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(when ? `${MOTION_OK} and ${when}` : MOTION_OK, () => {
        gsap.fromTo(inner.current, vars(from), {
          ...vars(to),
          ease: "none",
          scrollTrigger: { trigger: track ? outer.current?.closest("[data-track]") : outer.current, start, end, scrub: true },
        });
      });
    },
    { scope: outer },
  );

  return null;
}
