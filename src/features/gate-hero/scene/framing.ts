import { doorway, frameBounds } from "./measures";
import type { GateProgress } from "./progress";

export type Vec3 = readonly [number, number, number];
export type Pose = { position: Vec3; target: Vec3 };
/** Pixels from the top left of the stage. */
export type Rect = { x: number; y: number; width: number; height: number };
/** A pinhole lens: pixels per unit of tangent, and where the optical axis meets the screen. */
export type Lens = { scale: number; cx: number; cy: number };

export const poses = {
  /** From the side the photo was taken from: the building faces left, with its near end on the right. */
  threeQuarter: { position: [16, 2.3, 13.6], target: [2.4, 3.5, 0] },
  front: { position: [0, 2.6, 20], target: [0, 4, 0] },
  doorway: { position: [-1.55, 1.2, 0.7], target: [-1.55, 1.1, -1.25] },
} satisfies Record<string, Pose>;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Swings around the building instead of cutting straight across, so the distance stays natural. */
export function orbitPose(from: Pose, to: Pose, t: number): Pose {
  const polar = ({ position: p, target: c }: Pose) => {
    const [dx, dz] = [p[0] - c[0], p[2] - c[2]];
    return { angle: Math.atan2(dx, dz), radius: Math.hypot(dx, dz) };
  };
  const [a, b] = [polar(from), polar(to)];
  const angle = mix(a.angle, b.angle, t);
  const radius = mix(a.radius, b.radius, t);
  const target = mix3(from.target, to.target, t);
  const height = mix(from.position[1], to.position[1], t);
  return { position: [target[0] + Math.sin(angle) * radius, height, target[2] + Math.cos(angle) * radius], target };
}

/** Turns the camera around its target by a few degrees: the way it leans towards the pointer. */
export function leanPose({ position, target }: Pose, turn: number, rise: number): Pose {
  const [dx, dz] = [position[0] - target[0], position[2] - target[2]];
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return { target, position: [target[0] + dx * cos + dz * sin, position[1] + rise, target[2] - dx * sin + dz * cos] };
}

/** Where a point lands on a screen one unit in front of the camera. y points down, like pixels. */
export function project(point: Vec3, { position, target }: Pose): [number, number] {
  const f = [target[0] - position[0], target[1] - position[1], target[2] - position[2]] as const;
  const length = Math.hypot(...f);
  const forward = [f[0] / length, f[1] / length, f[2] / length] as const;
  const flat = Math.hypot(forward[0], forward[2]);
  const right = [-forward[2] / flat, 0, forward[0] / flat] as const;
  const up = [-forward[0] * (forward[1] / flat), flat, -forward[2] * (forward[1] / flat)] as const;
  const d = [point[0] - position[0], point[1] - position[1], point[2] - position[2]] as const;
  const depth = d[0] * forward[0] + d[1] * forward[1] + d[2] * forward[2];
  return [(d[0] * right[0] + d[2] * right[2]) / depth, -(d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / depth];
}

const boundsCorners: Vec3[] = frameBounds.x.flatMap((x) =>
  frameBounds.y.flatMap((y) => frameBounds.z.map((z): Vec3 => [x, y, z])),
);

/** Size of the building as seen from a pose, in tangent units. */
export function silhouette(pose: Pose): Rect {
  const points = boundsCorners.map((corner) => project(corner, pose));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** Zooms and shifts the lens until the building sits inside `frame`. The camera itself does not move. */
export function fitLens(pose: Pose, frame: Rect): Lens {
  const seen = silhouette(pose);
  const scale = Math.min(frame.width / seen.width, frame.height / seen.height);
  return {
    scale,
    cx: frame.x + frame.width / 2 - (seen.x + seen.width / 2) * scale,
    cy: frame.y + frame.height / 2 - (seen.y + seen.height / 2) * scale,
  };
}

export type Frames = { a: Rect; b: Rect };
export type Stage = { width: number; height: number };

/** Camera and lens for any moment of the sequence. */
export function viewAt(progress: Pick<GateProgress, "orbit" | "dolly">, frames: Frames, stage: Stage, lean = { turn: 0, rise: 0 }) {
  const { orbit, dolly } = progress;
  if (dolly === 0) {
    const pose = leanPose(orbitPose(poses.threeQuarter, poses.front, orbit), lean.turn, lean.rise);
    const [a, b] = [frames.a, frames.b];
    const frame = {
      x: mix(a.x, b.x, orbit),
      y: mix(a.y, b.y, orbit),
      width: mix(a.width, b.width, orbit),
      height: mix(a.height, b.height, orbit),
    };
    return { pose, lens: fitLens(pose, frame) };
  }
  // Gone well before the doorway is measured for the opening, which has to match to the pixel.
  const settle = Math.max(0, 1 - dolly * 3);
  const walk = {
    position: mix3(poses.front.position, poses.doorway.position, dolly),
    target: mix3(poses.front.target, poses.doorway.target, dolly),
  };
  const pose = leanPose(walk, lean.turn * settle, lean.rise * settle);
  const from = fitLens(leanPose(poses.front, lean.turn * settle, lean.rise * settle), frames.b);
  // At the end the doorway is 80% of the screen's shorter fit.
  const depth = poses.doorway.position[2] - doorway.z;
  const doorWidth = (doorway.x[1] - doorway.x[0]) / depth;
  const doorHeight = (doorway.y[1] - doorway.y[0]) / depth;
  const to = 0.8 * Math.min(stage.width / doorWidth, stage.height / doorHeight);
  return {
    pose,
    lens: {
      scale: from.scale * (to / from.scale) ** dolly,
      cx: mix(from.cx, stage.width / 2, dolly),
      cy: mix(from.cy, stage.height / 2, dolly),
    },
  };
}

/** Corners of the doorway in stage pixels: top left, top right, bottom right, bottom left. */
export function doorwayOnScreen(pose: Pose, lens: Lens): [number, number][] {
  const { x, y, z } = doorway;
  const corners: Vec3[] = [[x[0], y[1], z], [x[1], y[1], z], [x[1], y[0], z], [x[0], y[0], z]];
  return corners.map((corner) => {
    const [px, py] = project(corner, pose);
    return [px * lens.scale + lens.cx, py * lens.scale + lens.cy];
  });
}

/** clip-path of the stage with a hole in it: the doorway at 0, everything at 1. The next section shows through. */
export function openingClip(corners: [number, number][], { width, height }: Stage, t: number): string {
  const full = [[0, 0], [width, 0], [width, height], [0, height]] as const;
  const points = corners.map(([x, y], i) => {
    const [fx, fy] = full[i] ?? [0, 0];
    return `${mix(x, fx, t).toFixed(1)}px ${mix(y, fy, t).toFixed(1)}px`;
  });
  const outside = full.map(([x, y]) => `${x}px ${y}px`);
  // One line around the stage, across to the hole, around it and back; even-odd keeps the inside empty.
  return `polygon(evenodd, ${[...outside, outside[0], ...points, points[0], outside[0]].join(", ")})`;
}
