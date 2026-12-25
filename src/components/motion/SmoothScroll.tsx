"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setLenis } from "@/lib/smooth-scroll";

/**
 * Smooths the mouse wheel only. Touch, keyboard and scrollbar stay native, and it is off for reduced motion.
 * Lenis runs on GSAP's clock so the page has a single animation loop.
 */
export function SmoothScroll() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(MOTION_OK, () => {
      const lenis = new Lenis({ autoRaf: false, anchors: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      setLenis(lenis);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    });

    // Late images and fonts change the page height.
    const refresh = () => ScrollTrigger.refresh();
    void document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh, { once: true });
    return () => window.removeEventListener("load", refresh);
  });

  return null;
}
