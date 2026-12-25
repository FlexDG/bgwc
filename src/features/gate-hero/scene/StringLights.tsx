"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, LineBasicMaterial, type PointsMaterial, type Texture } from "three";
import { bulb, wire } from "./materials";
import { cables, festoons } from "./surroundings";

/** Metres across. */
const BULB = 0.13;
const HALO = 0.56;

const lineMaterial = new LineBasicMaterial({ color: wire });

const points = (list: readonly (readonly [number, number, number])[]) =>
  new BufferGeometry().setAttribute("position", new Float32BufferAttribute(list.flat(), 3));

/** Power lines, festoon wires and their bulbs: three draw calls. */
export function StringLights({ glow }: { glow: Texture }) {
  const core = useRef<PointsMaterial>(null);
  const halo = useRef<PointsMaterial>(null);
  const [wires, bulbs] = useMemo(() => {
    const segments = [...cables, ...festoons].flatMap((line) => line.slice(1).flatMap((point, index) => [line[index] ?? point, point]));
    // Nothing hangs from the fixing points themselves.
    return [points(segments), points(festoons.flatMap((line) => line.slice(1, -1)))];
  }, []);

  // three.js sizes points by the height of the picture alone. Without this they would not follow the zoom.
  useFrame(({ camera }) => {
    const zoom = camera.projectionMatrix.elements[5] ?? 1;
    if (core.current) core.current.size = BULB * zoom;
    if (halo.current) halo.current.size = HALO * zoom;
  });

  const light = { map: glow, color: bulb, transparent: true, depthWrite: false, blending: AdditiveBlending };
  return (
    <>
      <lineSegments geometry={wires} material={lineMaterial} />
      <points geometry={bulbs} renderOrder={2}>
        <pointsMaterial ref={halo} {...light} opacity={0.34} />
      </points>
      <points geometry={bulbs} renderOrder={2}>
        <pointsMaterial ref={core} {...light} />
      </points>
    </>
  );
}
