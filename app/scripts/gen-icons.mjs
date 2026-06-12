// Rasterize the Evida app-icon SVG into PWA PNG icons. Run: node scripts/gen-icons.mjs
// The source is a full-bleed rounded teal square, so it doubles as a maskable icon.
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const svg = readFileSync(new URL("../public/assets/evida-app-icon.svg", import.meta.url));
mkdirSync(fileURLToPath(new URL("../public/icons/", import.meta.url)), { recursive: true });

const out = (size, name) =>
  sharp(svg, { density: 400 })
    .resize(size, size)
    .png()
    .toFile(fileURLToPath(new URL(`../public/icons/${name}`, import.meta.url)));

await Promise.all([
  out(192, "icon-192.png"),
  out(512, "icon-512.png"),
  out(180, "apple-touch-icon.png"),
]);

console.log("PWA icons generated → public/icons/");
