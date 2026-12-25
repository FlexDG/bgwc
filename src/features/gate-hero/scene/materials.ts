import { Color, MeshBasicMaterial, MeshLambertMaterial } from "three";
import type { Paint } from "./blueprint";

// Colors of the real building, from docs/assets/facade-blueprint.json. This is the token file for the model.
const palette: Record<Paint, string> = {
  wallBeige: "#cfc4ae",
  wallShade: "#a39b8b",
  wallSand: "#d2b98c",
  stoneGrey: "#7c8087",
  lightGrey: "#c9c6bf",
  trimWhite: "#eceae4",
  signWood: "#3b2e29",
  signSlat: "#4d3b33",
  steelBlack: "#17171a",
  glass: "#3e5663",
  curtain: "#c99a5c",
  warmLight: "#ffd9a0",
  warmWall: "#94693c",
  warmCeiling: "#e3b67d",
  planterStone: "#8e8c88",
  pavement: "#4a4340",
  kerb: "#6b625c",
  // Everything beyond the church is already in the dark.
  duskWall: "#2c2a3a",
  duskRoof: "#191824",
  duskWindow: "#d79a4c",
  duskPole: "#17151c",
  duskGround: "#0d0c13",
};

/** These shine by themselves; everything else needs light on it. */
export const glowing: ReadonlySet<Paint> = new Set<Paint>(["curtain", "warmLight", "warmWall", "warmCeiling", "duskWindow"]);

export const paintColor = (paint: Paint) => new Color(palette[paint]);

export const night = new Color("#030303");
export const paper = new Color("#ffffff");
export const gold = new Color("#e6b05a");
export const lampGlow = new Color("#ffa850");
export const bulb = new Color("#ffc878");
export const wire = new Color("#15131a");
/** Road paint at dusk. White text can lie on it, see Street.tsx. */
export const lanePaint = new Color("#a57a1c");

// White base color: each box brings its own through instanceColor.
export const litMaterial = new MeshLambertMaterial();
export const glowingMaterial = new MeshBasicMaterial();
