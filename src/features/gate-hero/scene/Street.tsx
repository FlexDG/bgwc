"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { RepeatWrapping, type ShaderMaterial } from "three";
import { lampGlow, lanePaint } from "./materials";
import { STREET_Y } from "./measures";
import type { GateProgress } from "./progress";
import { laneLine, TILE } from "./road";
import { useSceneTexture } from "./useSceneTexture";

const vertexShader = /* glsl */ `
  varying vec2 vGround;
  void main() {
    vec4 point = modelMatrix * vec4(position, 1.0);
    vGround = point.xz;
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`;

const f = (value: number) => value.toFixed(3);
const period = laneLine.dash + laneLine.gap;

// The picture holds the same surface twice: red under the evening sky, green in low light from the church, where every
// lump and stone has a bright and a dark side. The light itself is mixed here, so nothing on the road can mirror.
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 lamp;
  uniform vec3 paint;
  uniform float lane;
  varying vec2 vGround;
  void main() {
    vec2 surface = texture2D(map, vGround / ${f(TILE)}).rg;
    // The same picture, far larger and turned, breaks up the repeats: lighter and darker stretches of road.
    float stretch = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * vGround / 43.0, 1.5).r;
    surface *= 0.55 + stretch;

    float away = vGround.y - 2.8;
    float glow = exp(-away * 0.3) * exp(-vGround.x * vGround.x / 110.0);
    vec3 light = vec3(0.019, 0.019, 0.026) * surface.r + vec3(0.062, 0.06, 0.076) * surface.g + lamp * surface.g * glow * 0.42;

    float along = abs(mod(vGround.x + ${f(period / 2)}, ${f(period)}) - ${f(period / 2)}) - ${f(laneLine.dash / 2)};
    // Farther from the visitor it is painted wider, or it would be a hair on a phone.
    float across = abs(vGround.y - lane) - 0.5 * (${f(laneLine.width)} + max(0.0, 10.4 - lane) * 0.022);
    vec2 soft = fwidth(vGround) + 0.004;
    float line = (1.0 - smoothstep(-soft.x, soft.x, along)) * (1.0 - smoothstep(-soft.y, soft.y, across));
    // Tyres have worn it off the stones.
    line *= 0.55 + 0.45 * smoothstep(0.1, 0.3, surface.g);
    // Never brighter than this: white text on it keeps a contrast of 4.5.
    light = mix(light, paint * min(0.5 + surface.g * 1.3, 0.82), line);

    gl_FragColor = vec4(light, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Dry, rough, dark asphalt with a yellow lane line. Matte: nothing shines or mirrors in it. */
export function Street({ progress, small }: { progress: RefObject<GateProgress>; small: boolean }) {
  const map = useSceneTexture(small ? "road-small.avif" : "road.avif", RepeatWrapping);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ map: { value: map }, lamp: { value: lampGlow }, paint: { value: lanePaint }, lane: { value: 0 } }), [map]);

  useFrame(() => {
    const lane = material.current?.uniforms.lane;
    if (lane) lane.value = progress.current.lane;
  });

  return (
    <mesh position={[0, STREET_Y, 32.7]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[140, 60]} />
      <shaderMaterial ref={material} args={[{ vertexShader, fragmentShader, uniforms }]} />
    </mesh>
  );
}
