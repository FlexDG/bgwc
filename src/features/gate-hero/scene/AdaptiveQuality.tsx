"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import type { GateProgress } from "./progress";

const SLOW_FRAME = 1 / 42;
const SAMPLE = 20;
const STEP = 0.25;
const LOWEST = 1;

/**
 * Lowers the resolution when the device cannot keep up. drei's PerformanceMonitor counts frames per second, which
 * reads as "slow" whenever a scene that renders on demand is simply at rest, so this times back-to-back frames. On a
 * calm device those only come while the visitor scrolls.
 */
export function AdaptiveQuality({ progress, calm }: { progress: RefObject<GateProgress>; calm: boolean }) {
  const setDpr = useThree((state) => state.setDpr);
  const sample = useRef({ frames: 0, seconds: 0 });
  const place = useRef(0);

  useFrame(({ viewport }, delta) => {
    const at = progress.current.orbit + progress.current.dolly;
    const resting = at === place.current;
    place.current = at;
    if (delta > 0.4 || (calm && resting)) return;
    const now = sample.current;
    now.frames += 1;
    now.seconds += delta;
    if (now.frames < SAMPLE) return;
    if (now.seconds / now.frames > SLOW_FRAME && viewport.dpr > LOWEST) setDpr(Math.max(LOWEST, viewport.dpr - STEP));
    sample.current = { frames: 0, seconds: 0 };
  });

  return null;
}
