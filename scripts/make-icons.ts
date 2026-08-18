/**
 * The app icon, drawn and then rasterised.
 *
 * The mark is the same star the profile button wears, on the chrome ground,
 * in the ochre accent — three colours, no gradient, which is what BRAND.md
 * asks of everything else.
 *
 * Two shapes rather than one. A maskable icon is cropped to whatever mask the
 * launcher uses, which on Android can be a circle taking the middle 80%, so
 * its mark sits well inside a full-bleed square. The plain one keeps its own
 * rounded edge because nothing will crop it.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

const OUT = path.join(process.cwd(), "client/public/icons");

const GROUND = "#2a2c26";
const ACCENT = "#d9a54e";

/** A four-pointed star, drawn from its centre. */
function star(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    points.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return points.join(" ");
}

function markup({ bleed }: { bleed: boolean }): string {
  const size = 512;
  const c = size / 2;
  // Inside the safe zone when a launcher crops to a circle.
  const outer = bleed ? size * 0.26 : size * 0.34;
  const radius = bleed ? 0 : 108;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${GROUND}"/>
  <polygon points="${star(c, c, outer, outer * 0.34)}" fill="${ACCENT}"/>
  <circle cx="${c}" cy="${c}" r="${outer * 0.12}" fill="${GROUND}"/>
</svg>`;
}

mkdirSync(OUT, { recursive: true });

const plain = markup({ bleed: false });
const maskable = markup({ bleed: true });
writeFileSync(path.join(OUT, "icon.svg"), plain, "utf-8");

const jobs: Array<[string, string, number]> = [
  ["icon-192.png", plain, 192],
  ["icon-512.png", plain, 512],
  ["icon-maskable-512.png", maskable, 512],
  // iOS ignores the manifest's icons and uses this one.
  ["apple-touch-icon.png", plain, 180],
];

await Promise.all(
  jobs.map(async ([name, svg, size]) => {
    await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(OUT, name));
    console.log(`  ${name.padEnd(24)} ${size}x${size}`);
  }),
);

console.log(`\nicons -> client/public/icons`);
