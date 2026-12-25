"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { clock } from "./clock";
import type { GateProgress } from "./progress";

type LifeProps = {
  progress: RefObject<GateProgress>;
  paused: boolean;
  /** Phones draw every second frame while nobody scrolls; it saves battery and does not show. */
  calm: boolean;
};

/** Keeps the evening moving while it is on screen. The browser stops the ticker by itself in a hidden tab. */
export function Life({ progress, paused, calm }: LifeProps) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (paused) return;
    let turn = 0;
    const tick = () => {
      turn += 1;
      const gone = progress.current.white >= 1;
      if (!gone && (!calm || turn % 2 === 0)) invalidate();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [paused, calm, invalidate, progress]);

  useFrame((_, delta) => {
    if (!paused) clock.value += Math.min(delta, 0.1);
  });

  return null;
}
