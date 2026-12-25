"use client";

import { useMemo } from "react";
import { BackSide, MirroredRepeatWrapping, ShaderMaterial } from "three";
import { clock } from "./clock";
import { useSceneTexture } from "./useSceneTexture";

const RADIUS = 72;

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// The picture covers 155 degrees around the church and 53 up. Below the horizon it is mirrored; the
// street and the neighbours cover that part.
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  varying vec3 vDirection;
  void main() {
    vec3 d = normalize(vDirection);
    float around = degrees(atan(d.x, -d.z));
    float up = degrees(asin(abs(d.y)));
    vec2 uv = vec2((around + 95.0) / 155.0 + time * 0.00035, clamp((53.0 - up) / 56.0, 0.002, 0.998));
    vec3 color = texture2D(map, uv).rgb;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    // A trace of noise hides the steps between dark blues.
    gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  }
`;

/** The last light after sunset, with slowly moving clouds. */
export function Sky() {
  const map = useSceneTexture("sky", false, MirroredRepeatWrapping);
  const material = useMemo(
    () => new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { map: { value: map }, time: clock }, side: BackSide, depthWrite: false }),
    [map],
  );
  return (
    <mesh material={material} renderOrder={-2}>
      <sphereGeometry args={[RADIUS, 24, 16]} />
    </mesh>
  );
}
