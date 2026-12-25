import type Lenis from "lenis";

let current: Lenis | null = null;

/** SmoothScroll sets this. It is null for reduced motion and before Lenis has loaded. */
export function setLenis(lenis: Lenis | null) {
  current = lenis;
}

export function getLenis(): Lenis | null {
  return current;
}
