"use client";

import { useEffect, type RefObject } from "react";
import type { ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/smooth-scroll";
import { nextStop, travelEase, travelTime } from "./timeline";

const WHEEL_PAUSE = 60;
const TOUCH_PAUSE = 130;

/**
 * One wheel or swipe gesture plays the rest of a transition. It starts only after the gesture has ended, nothing is
 * blocked, and any new input takes over. lenis/snap is not used: its lock mode ignores the visitor while it plays,
 * and it cannot tell when a phone's own momentum has ended. Keyboard and scrollbar are left alone.
 */
export function useStops(trigger: RefObject<ScrollTrigger | null>, active: boolean) {
  useEffect(() => {
    if (!active) return;
    let timer = 0;
    let direction = 0;
    let touchY = 0;
    let swiping = false;

    const settle = () => {
      const lenis = getLenis();
      if (!trigger.current || !lenis) return;
      const { progress, start, end } = trigger.current;
      const stop = nextStop(progress, direction);
      swiping = false;
      if (stop === null) return;
      lenis.scrollTo(start + (end - start) * stop, { duration: travelTime(progress, stop), easing: travelEase });
    };
    const settleIn = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, delay);
    };

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    window.addEventListener("wheel", (event) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      direction = Math.sign(event.deltaY);
      settleIn(WHEEL_PAUSE);
    }, options);
    window.addEventListener("touchstart", (event) => {
      window.clearTimeout(timer);
      swiping = false;
      direction = 0;
      touchY = event.touches[0]?.clientY ?? 0;
    }, options);
    window.addEventListener("touchmove", (event) => {
      const y = event.touches[0]?.clientY ?? touchY;
      if (Math.abs(touchY - y) > 4) direction = Math.sign(touchY - y);
      touchY = y;
    }, options);
    window.addEventListener("touchend", (event) => {
      if (event.touches.length > 0 || direction === 0) return;
      swiping = true;
      settleIn(TOUCH_PAUSE);
    }, options);
    // Momentum keeps firing scroll events; wait until they stop.
    window.addEventListener("scroll", () => swiping && settleIn(TOUCH_PAUSE), options);

    return () => {
      window.clearTimeout(timer);
      events.abort();
    };
  }, [trigger, active]);
}
