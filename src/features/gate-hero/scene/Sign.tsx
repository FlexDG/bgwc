"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { logo } from "@/lib/logo";
import { sign } from "./blueprint";
import { gold, paintColor } from "./materials";

// Metres, measured on the photo. The mark sits above two lines of lettering.
const FACE = { width: 3.02, bottom: 3.14, top: 4.74 };
const MARK_WIDTH = 0.66;
// Sizes worked out once for Archivo; measuring text on a phone is slow.
const lines = [
  { text: "BEAUTIFUL GATE", weight: 700, size: 0.335, baseline: 0.478, width: 2.95 },
  { text: "WORSHIP CENTER", weight: 500, size: 0.172, baseline: 0.074, width: 1.6 },
];
const PIXELS_PER_METRE = 1024 / FACE.width;

/** Drawn once with the site's own font and logo; nothing is fetched. Raised letters would not show from the street. */
function drawSign(texture: CanvasTexture) {
  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext("2d");
  if (!context) return;
  const light = `#${paintColor("trimWhite").getHexString()}`;
  context.clearRect(0, 0, canvas.width, canvas.height);

  const scale = (MARK_WIDTH * PIXELS_PER_METRE) / logo.width;
  context.save();
  context.translate(canvas.width / 2 - (logo.width * scale) / 2, 0.02 * PIXELS_PER_METRE);
  context.scale(scale, scale);
  context.fillStyle = `#${gold.getHexString()}`;
  context.fill(new Path2D(logo.gold));
  context.fillStyle = light;
  context.fill(new Path2D(logo.light));
  context.restore();

  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "Arial";
  context.fillStyle = light;
  context.textAlign = "center";
  for (const { text, weight, size, baseline, width } of lines) {
    context.font = `${weight} ${size * PIXELS_PER_METRE}px ${family}`;
    // The last argument squeezes a fallback font that runs wider.
    context.fillText(text, canvas.width / 2, canvas.height - baseline * PIXELS_PER_METRE, width * PIXELS_PER_METRE);
  }
  texture.needsUpdate = true;
}

const height = FACE.top - FACE.bottom;

/** The lettering of the sign, drawn once with the font of the site. */
export function useSignTexture(): CanvasTexture {
  const invalidate = useThree((state) => state.invalidate);

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(FACE.width * PIXELS_PER_METRE);
    canvas.height = Math.round(height * PIXELS_PER_METRE);
    const made = new CanvasTexture(canvas);
    made.colorSpace = SRGBColorSpace;
    made.anisotropy = 4;
    return made;
  }, []);

  useEffect(() => {
    // Settles at once when the fonts are in, and also when they fail; then the fallback font is drawn.
    void document.fonts.ready.then(() => {
      drawSign(texture);
      invalidate();
    });
  }, [texture, invalidate]);

  return texture;
}

export function Sign({ texture }: { texture: CanvasTexture }) {
  return (
    <mesh position={[(sign.x[0] + sign.x[1]) / 2 - 0.03, FACE.bottom + height / 2, sign.z + 0.02]}>
      <planeGeometry args={[FACE.width, height]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}
