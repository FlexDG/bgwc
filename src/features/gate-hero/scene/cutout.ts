import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { clock } from "./clock";

/** One picture standing in the scene: a tree, a hedge or a person. */
export type Cutout = {
  /** Where its foot stands. */
  at: readonly [x: number, y: number, z: number];
  /** Metres. A negative width mirrors the picture. */
  size: readonly [width: number, height: number];
  /** Part of the atlas, from the top left, in fractions: x, y, width, height. */
  cell: readonly [number, number, number, number];
  /** Multiplies the colour; the last number is opacity. */
  tint?: readonly [number, number, number, number];
  /** How far the top moves in the wind, in metres. */
  sway?: number;
  /** Faces the street instead of the visitor. */
  fixed?: boolean;
};

const vertexShader = /* glsl */ `
  attribute vec4 place;
  attribute vec3 size;
  attribute vec4 cell;
  attribute vec4 tint;
  uniform float time;
  varying vec2 vUv;
  varying vec4 vTint;
  varying float vSway;
  void main() {
    vec2 toEye = normalize(cameraPosition.xz - place.xz);
    vec3 across = mix(vec3(toEye.y, 0.0, -toEye.x), vec3(1.0, 0.0, 0.0), size.z);
    float gust = sin(time * 0.8 + place.x * 1.7) + 0.45 * sin(time * 1.9 + place.z);
    float lean = place.w * position.y * position.y * gust;
    vec3 point = place.xyz + across * (position.x * abs(size.x) + lean) + vec3(0.0, position.y * size.y, 0.0);
    float u = size.x < 0.0 ? 0.5 - position.x : 0.5 + position.x;
    vUv = cell.xy + vec2(u, 1.0 - position.y) * cell.zw;
    vTint = tint;
    vSway = place.w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  varying vec2 vUv;
  varying vec4 vTint;
  varying float vSway;
  void main() {
    // Leaves tremble a little against each other.
    vec2 flutter = vec2(sin(time * 2.1 + vUv.y * 90.0), cos(time * 1.7 + vUv.x * 80.0)) * min(vSway, 0.12) * 0.005;
    vec4 color = texture2D(map, vUv + flutter) * vTint;
    // Fine leaves fade to nothing in the smaller mip levels. This keeps the crowns closed.
    if (vSway > 0.0) color.a = min(1.0, color.a * 1.7);
    if (color.a < 0.02) discard;
    gl_FragColor = color;
    #include <colorspace_fragment>
  }
`;

export const cutoutMaterial = (map: Texture) =>
  new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { map: { value: map }, time: clock }, transparent: true, depthWrite: false, side: DoubleSide });

const parts = { place: 4, size: 3, cell: 4, tint: 4 } as const;

/** Any number of cutouts in one draw call. They are painted in the order given, so put the far ones first. */
export function cutoutGeometry(count: number): InstancedBufferGeometry {
  const plane = new PlaneGeometry().translate(0, 0.5, 0);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.getAttribute("position"));
  for (const [name, length] of Object.entries(parts)) {
    geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(count * length), length).setUsage(DynamicDrawUsage));
  }
  geometry.instanceCount = count;
  return geometry;
}

export function writeCutout(geometry: InstancedBufferGeometry, index: number, { at, size, cell, tint = [1, 1, 1, 1], sway = 0, fixed = false }: Cutout) {
  geometry.getAttribute("place").setXYZW(index, ...at, sway);
  geometry.getAttribute("size").setXYZ(index, ...size, fixed ? 1 : 0);
  geometry.getAttribute("cell").setXYZW(index, ...cell);
  geometry.getAttribute("tint").setXYZW(index, ...tint);
}

export function sendCutouts(geometry: InstancedBufferGeometry) {
  for (const name of Object.keys(parts)) geometry.getAttribute(name).needsUpdate = true;
}
