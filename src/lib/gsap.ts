import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// The only place plugins are registered. The eases and durations mirror styles/tokens.css.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);
CustomEase.create("site.out", "0.16,1,0.3,1");
CustomEase.create("site.in", "0.32,0,0.67,0");

/** Seconds, because GSAP counts in seconds. */
export const duration = { fast: 0.2, base: 0.5, slow: 0.9 };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
