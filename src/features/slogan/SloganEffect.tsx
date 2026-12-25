"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setSectionHeaderTheme } from "@/lib/header-theme";

/** Shares of the way from "its middle comes into view" to "it lets go". The stage stands still from 0.36 on. */
const LIGHT = { from: 0, to: 0.62, ease: (at: number) => at ** 1.2 };
const SENTENCE = { from: 0.2, to: 0.4 };
const WORDS = [
  { from: 0.39, to: 0.56, drift: 12 },
  { from: 0.52, to: 0.69, drift: 26 },
  { from: 0.64, to: 0.84, drift: 16 },
];

/** A circle of light grows from the middle, the sentence arrives in it, then its last words rise letter by letter. */
export function SloganEffect({ stage }: { stage: RefObject<HTMLElement | null> }) {
  useGSAP(
    () => {
      const section = stage.current?.closest("section");
      if (!section) return;

      gsap.matchMedia().add(MOTION_OK, () => {
        setSectionHeaderTheme(section, "paper");
        const line = gsap.timeline({ defaults: { ease: "none" } });
        const between = ({ from, to }: { from: number; to: number }, parts: number) => {
          const each = (to - from) / (1 + (parts - 1) * 0.45);
          return { duration: each, stagger: each * 0.45 };
        };

        // 71% reaches the corners: a circle's percentage is measured on the diagonal divided by the square root of 2.
        line.fromTo("[data-light]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(71% at 50% 50%)", ease: LIGHT.ease, duration: LIGHT.to }, LIGHT.from);

        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
        line.fromTo(steps, { opacity: 0, yPercent: 55 }, { opacity: 1, yPercent: 0, ...between(SENTENCE, steps.length) }, SENTENCE.from);

        gsap.utils.toArray<HTMLElement>("[data-word]").forEach((word, index) => {
          const time = WORDS[index];
          if (!time) return;
          const letters = word.querySelectorAll("[data-letter]");
          line.fromTo(word, { yPercent: time.drift }, { yPercent: -time.drift, duration: 1 }, 0);
          line.fromTo(letters, { opacity: 0, yPercent: (i: number) => 70 - i * 7 }, { opacity: 1, yPercent: 0, ...between(time, letters.length) }, time.from);
        });

        const play = ScrollTrigger.create({ animation: line, trigger: section, start: "top 50%", end: "bottom bottom", scrub: true });
        // The header turns gold when the light has reached the corners, not when the section arrives.
        ScrollTrigger.create({
          trigger: section,
          start: () => play.start + (play.end - play.start) * LIGHT.to,
          end: "bottom top",
          onEnter: () => setSectionHeaderTheme(section, "gold"),
          onLeaveBack: () => setSectionHeaderTheme(section, "paper"),
        });

        return () => setSectionHeaderTheme(section, "gold");
      });
    },
    { scope: stage },
  );

  return null;
}
