"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, BoxGeometry, Color, Matrix4, MeshBasicMaterial, ShaderMaterial, Vector2, type InstancedMesh } from "three";
import { clock } from "./clock";
import { welcome } from "./crowd";
import { LANTERN_TOP, lanternLevel, lanterns, lit } from "./lanterns";
import { lampGlow, paintColor } from "./materials";
import { doorway } from "./measures";
import type { GateProgress } from "./progress";

const vertexShader = /* glsl */ `
  varying vec2 vGround;
  void main() {
    vec4 point = modelMatrix * vec4(position, 1.0);
    vGround = point.xz;
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec2 lanterns[${lanterns.length}];
  uniform float levels[${lanterns.length}];
  uniform vec3 door; // left, right, z
  uniform float spill;
  uniform vec3 color;
  varying vec2 vGround;
  void main() {
    // The doorway throws a strip that widens and fades on its way to the street.
    float away = max(0.0, vGround.y - door.z);
    float side = abs(vGround.x - 0.5 * (door.x + door.y));
    float reach = 0.5 * (door.y - door.x) + away * 0.34;
    float light = spill * (1.0 - smoothstep(reach * 0.35, reach * 1.25, side)) * exp(-away * 0.34);
    for (int i = 0; i < ${lanterns.length}; i++) {
      vec2 off = vGround - lanterns[i];
      light += 0.36 * levels[i] * exp(-dot(off, off) * 2.6);
    }
    // Gone before the edge of the plane, on dark asphalt.
    light *= 1.0 - smoothstep(2.7, 4.6, vGround.y);
    gl_FragColor = vec4(color * light, 1.0);
    #include <colorspace_fragment>
  }
`;

const flame = paintColor("warmLight");
const { x, z, y } = lit;

/**
 * The way in: light from the doorway across the pavement, and small lanterns that come up towards the gate.
 * All of it is painted light in two draw calls. Real lamps would cost every pixel of the picture.
 */
export function WelcomePath({ progress }: { progress: RefObject<GateProgress> }) {
  const flames = useRef<InstancedMesh>(null);
  const ground = useRef<ShaderMaterial>(null);
  const [geometry, material] = useMemo(() => [new BoxGeometry(0.11, LANTERN_TOP - 0.1, 0.11), new MeshBasicMaterial()], []);
  const uniforms = useMemo(
    () => ({
      lanterns: { value: lanterns.map((lantern) => new Vector2(lantern.x, lantern.z)) },
      levels: { value: lanterns.map((_, index) => lanternLevel(index, 0)) },
      door: { value: [doorway.x[0], doorway.x[1], doorway.z] },
      spill: { value: 0 },
      color: { value: lampGlow },
    }),
    [],
  );

  useLayoutEffect(() => {
    lanterns.forEach((lantern, index) => flames.current?.setMatrixAt(index, new Matrix4().makeTranslation(lantern.x, LANTERN_TOP / 2, lantern.z)));
    flames.current?.computeBoundingSphere();
  }, []);

  useFrame(() => {
    const { path, doors } = progress.current;
    const { levels, spill } = ground.current?.uniforms ?? {};
    if (!flames.current || !levels || !spill) return;
    const tint = new Color();
    lanterns.forEach((_, index) => {
      const level = lanternLevel(index, path);
      levels.value[index] = level;
      flames.current?.setColorAt(index, tint.copy(flame).multiplyScalar(0.35 + 0.65 * level));
    });
    if (flames.current.instanceColor) flames.current.instanceColor.needsUpdate = true;
    // The glass in the doors lets some light out all the time, and more when they open for somebody.
    spill.value = 0.3 + 0.16 * path + 0.3 * Math.max(doors, welcome(clock.value));
  });

  return (
    <>
      <instancedMesh ref={flames} args={[geometry, material, lanterns.length]} />
      <mesh position={[(x[0] + x[1]) / 2, y, (z[0] + z[1]) / 2]} rotation-x={-Math.PI / 2} renderOrder={2}>
        <planeGeometry args={[x[1] - x[0], z[1] - z[0]]} />
        <shaderMaterial ref={ground} args={[{ vertexShader, fragmentShader, uniforms, blending: AdditiveBlending, depthWrite: false, transparent: true }]} />
      </mesh>
    </>
  );
}
