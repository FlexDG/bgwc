// npm run images: source photos -> public/images/church, plus the icon and social image.
// Photos with `publish: false` in src/content/media.ts are never written, and old copies are removed.
import { access, copyFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { media } from "../src/content/media.ts";

const SOURCE = "assets-source/church";
const INBOX = "church_images";
const OUT = "public/images/church";
const BRAND = "public/brand";
const LONGEST_SIDE = 2000;

const exists = (file) => access(file).then(() => true, () => false);

await mkdir(SOURCE, { recursive: true });
await mkdir(OUT, { recursive: true });
await mkdir(BRAND, { recursive: true });

if (await exists(INBOX)) {
  for (const file of await readdir(INBOX)) {
    if (!(await exists(path.join(SOURCE, file)))) await copyFile(path.join(INBOX, file), path.join(SOURCE, file));
  }
}

const problems = [];
const wanted = new Set();

await Promise.all(
  Object.entries(media).map(async ([key, item]) => {
    if (!item.publish) return;
    const source = path.join(SOURCE, `${key}.jpg`);
    if (!(await exists(source))) return problems.push(`${key}: ${source} is missing`);
    wanted.add(`${key}.jpg`);
    // sharp drops all metadata unless asked to keep it.
    const { width, height } = await sharp(source)
      .rotate()
      .resize({ width: LONGEST_SIDE, height: LONGEST_SIDE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(OUT, `${key}.jpg`));
    if (width !== item.width || height !== item.height) {
      problems.push(`${key}: media.ts says ${item.width}x${item.height}, the file is ${width}x${height}`);
    }
  }),
);

// Only files this script wrote earlier live in OUT, so anything unwanted is a photo that was since held back.
for (const file of await readdir(OUT)) {
  if (!wanted.has(file)) await rm(path.join(OUT, file));
}

const night = "#030303";
const logo = await sharp("docs/assets/logo-mark.svg", { density: 300 }).resize({ width: 380 }).png().toBuffer();
const icon = sharp({ create: { width: 512, height: 512, channels: 4, background: night } }).composite([{ input: logo }]);
const iconPng = await icon.png().toBuffer();
await sharp(iconPng).toFile(path.join(BRAND, "icon-512.png"));
await sharp(iconPng).resize(192).toFile(path.join(BRAND, "icon-192.png"));
await sharp(iconPng).resize(180).toFile(path.join(BRAND, "apple-icon.png"));
await sharp(iconPng).resize(48).toFile(path.join(BRAND, "icon-48.png"));
await copyFile("docs/assets/logo-mark.svg", path.join(BRAND, "logo-mark.svg"));
await sharp(path.join(SOURCE, "church-exterior.jpg"))
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(BRAND, "social.jpg"));

const held = Object.entries(media).filter(([, item]) => !item.publish);
console.log(`Wrote ${wanted.size} photos. Held back until consent is recorded: ${held.map(([key]) => key).join(", ") || "none"}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
