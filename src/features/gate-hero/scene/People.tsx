"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { Matrix4, PlaneGeometry, type InstancedMesh, type MeshBasicMaterial, type Texture } from "three";
import { clock } from "./clock";
import { cutoutGeometry, cutoutMaterial, sendCutouts, writeCutout } from "./cutout";
import { crowd, peopleAt } from "./crowd";
import { night } from "./materials";
import type { GateProgress } from "./progress";
import { useSceneTexture } from "./useSceneTexture";

const SHADOW = { width: 1.5, depth: 1.05, strength: 0.9, y: 0.022 };
const matrix = new Matrix4();

type PeopleProps = { progress: RefObject<GateProgress>; small: boolean; /** A soft round spot, used as the shadow. */ glow: Texture };

/** A few people arriving and talking. They leave the picture as the camera sets off for the door. */
export function People({ progress, small, glow }: PeopleProps) {
  const map = useSceneTexture(small ? "people-small.avif" : "people.avif");
  const material = useMemo(() => cutoutMaterial(map), [map]);
  const geometry = useMemo(() => cutoutGeometry(crowd), []);
  const shadows = useRef<InstancedMesh<PlaneGeometry, MeshBasicMaterial>>(null);
  const spot = useMemo(() => new PlaneGeometry().rotateX(-Math.PI / 2), []);

  useFrame(({ camera }) => {
    const presence = Math.max(0, 1 - progress.current.dolly * 7);
    peopleAt(clock.value, camera.position, presence).forEach((person, index) => {
      writeCutout(geometry, index, person);
      // The light is behind them, so the shadow falls a little towards the street. It grows in with its person.
      const seen = person.tint?.[3] ?? 1;
      matrix.makeScale(SHADOW.width * seen, 1, SHADOW.depth * seen).setPosition(person.at[0], SHADOW.y, person.at[2] + 0.07);
      shadows.current?.setMatrixAt(index, matrix);
    });
    sendCutouts(geometry);
    if (!shadows.current) return;
    shadows.current.instanceMatrix.needsUpdate = true;
    shadows.current.material.opacity = SHADOW.strength * presence;
  });

  return (
    <>
      {/* After the light on the ground, before the people. */}
      <instancedMesh ref={shadows} args={[spot, undefined, crowd]} frustumCulled={false} renderOrder={2.5}>
        <meshBasicMaterial color={night} alphaMap={glow} transparent depthWrite={false} />
      </instancedMesh>
      <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />
    </>
  );
}
