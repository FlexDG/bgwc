"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import type { Group } from "three";
import { Boxes } from "./Boxes";
import { FENCE_Z, GATE_TOP, gateMain, slatPanel } from "./blueprint";
import type { GateProgress } from "./progress";

/** It already stands ajar: people are walking in. The scroll opens the rest. */
const AJAR = 0.45;

const { x, leaves, slats } = gateMain;
const leafWidth = (x[1] - x[0]) / leaves;

/** Four leaves that part in the middle: two slide left behind the fixed gate, two slide right behind the fence. */
export function Gate({ progress }: { progress: RefObject<GateProgress> }) {
  const refs = useRef<(Group | null)[]>([]);
  const panel = useMemo(() => slatPanel([0.005, leafWidth - 0.005], [0.04, GATE_TOP], [-0.025, 0.025], slats), []);

  useFrame(() => {
    const open = AJAR + (1 - AJAR) * progress.current.gate;
    refs.current.forEach((leaf, index) => {
      if (!leaf) return;
      const goesLeft = index < leaves / 2;
      // Leaves on the same side end up stacked, so the outer one has less far to go.
      const steps = goesLeft ? index + 1 : leaves - index;
      leaf.position.x = x[0] + index * leafWidth + (goesLeft ? -1 : 1) * steps * leafWidth * open;
    });
  });

  return Array.from({ length: leaves }, (_, index) => (
    <group
      key={index}
      name={`gate_main_leaf_${index}`}
      ref={(node) => {
        refs.current[index] = node;
      }}
      // Neighbours run on their own rail so they can pass each other.
      position={[x[0] + index * leafWidth, 0, FENCE_Z - (index % 2 === 0 ? 0.08 : 0.15)]}
    >
      <Boxes boxes={panel} />
    </group>
  ));
}
