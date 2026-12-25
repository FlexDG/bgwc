"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { MathUtils, MeshBasicMaterial, type Group } from "three";
import { Boxes } from "./Boxes";
import { clock } from "./clock";
import { box, type Box } from "./blueprint";
import { paintColor, paper } from "./materials";
import { doorway } from "./measures";
import { welcome } from "./crowd";
import type { GateProgress } from "./progress";

const OPEN = MathUtils.degToRad(100);
const width = (doorway.x[1] - doorway.x[0]) / 2;
const height = doorway.y[1];

/** `side` is 1 for the leaf hinged on the left, -1 for the one hinged on the right. */
function doorLeaf(side: 1 | -1): Box[] {
  const span = (from: number, to: number) => (side === 1 ? ([from, to] as const) : ([-to, -from] as const));
  return [
    box("signWood", span(0, width), [0, height], [-0.05, 0]),
    box("signSlat", span(0.12, width - 0.12), [0.15, 0.85], [0, 0.015]),
    box("warmLight", span(0.16, width - 0.16), [1.02, height - 0.2], [0, 0.015]),
    box("trimWhite", span(width - 0.09, width - 0.05), [0.8, 1.15], [0, 0.05]),
  ];
}

const warm = paintColor("warmLight");

/** An assumption: the entrance is not visible in the photo. Everything about it is in this file and `doorway`. */
export function Doors({ progress }: { progress: RefObject<GateProgress> }) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const [leftBoxes, rightBoxes] = useMemo(() => [doorLeaf(1), doorLeaf(-1)], []);
  const inside = useMemo(() => new MeshBasicMaterial({ color: warm }), []);

  useFrame(() => {
    const { doors } = progress.current;
    const open = OPEN * Math.max(doors, welcome(clock.value));
    if (left.current) left.current.rotation.y = open;
    if (right.current) right.current.rotation.y = -open;
    // The room brightens to the white of the page that follows.
    inside.color.copy(warm).lerp(paper, doors);
  });

  return (
    <group position-z={doorway.z}>
      <mesh name="anchor_doorway" position={[(doorway.x[0] + doorway.x[1]) / 2, height / 2, -1]} material={inside}>
        <planeGeometry args={[4, 3]} />
      </mesh>
      <group ref={left} name="door_leaf_left" position-x={doorway.x[0]}>
        <Boxes boxes={leftBoxes} />
      </group>
      <group ref={right} name="door_leaf_right" position-x={doorway.x[1]}>
        <Boxes boxes={rightBoxes} />
      </group>
    </group>
  );
}
