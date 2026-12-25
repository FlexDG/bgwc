"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** Pale enough that the filling is plain to see. The whole sentence is always there for screen readers. */
const GHOST = 0.2;

/**
 * The moving half of TextFill. It loads after the page, so the sentence is plain text until then. Inside a pinned
 * `data-track` it fills from the moment the section is in place, and is done a little before it lets go.
 */
export function TextFillEffect({ text }: { text: RefObject<HTMLElement | null> }) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      const track = text.current?.closest("[data-track]");
      const range = track ? { trigger: track, start: "top top", end: "bottom 125%" } : { trigger: text.current, start: "top 65%", end: "bottom 35%" };
      media.add(MOTION_OK, () => {
        const split = SplitText.create(text.current, {
          type: "words,chars",
          aria: "none",
          autoSplit: true,
          onSplit: ({ chars }) =>
            gsap.fromTo(
              chars,
              { opacity: GHOST },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.5,
                scrollTrigger: { ...range, scrub: true },
              },
            ),
        });
        return () => split.revert();
      });
    },
    { scope: text },
  );

  return null;
}
