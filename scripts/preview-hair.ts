/**
 * A contact sheet of every haircut, as a PNG.
 *
 * The hair has been reported wrong five times, and every one of those was
 * shipped on reasoning about path data rather than on looking at it. This
 * draws the whole catalogue on all three vibes so it can be looked at.
 *
 *   pnpm preview:hair            all three vibes
 *   pnpm preview:hair masculine  one of them
 */

import { writeFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

import { PRESENTATIONS, type Appearance, type Presentation } from "../client/src/domain/appearance";
import {
  capPath,
  figureGeometry,
  frontPath,
  hairShape,
  headSize,
  locksPath,
  partingPath,
  tailPath,
  tiePath,
} from "../client/src/scene/figure";
import { stylesFor } from "../client/src/scene/hair";

const SKIN = "#E0B08A";
const SKIN_SHADE = "#C89670";
const HAIR = "#3A2A20";
const HAIR_LIFT = "#5A4234";
const LINE = "#2A1F19";
const CLOTH = "#8A9B8E";
const INK = 1.7;

const CELL_W = 130;
const CELL_H = 250;
const COLUMNS = 7;

function figure(look: Appearance): string {
  const { torsoHalf, hipHalf, limb, legHalf, shoulder } = figureGeometry(look);
  const { rx, ry } = headSize(look);
  const chin = 40 + ry;

  return `
    <g stroke="${LINE}" stroke-width="${INK}" stroke-linejoin="round">
      <rect x="${46 - legHalf * 2}" y="181" width="${legHalf * 2}" height="50" rx="3.4" fill="${SKIN}"/>
      <rect x="54" y="181" width="${legHalf * 2}" height="50" rx="3.4" fill="${SKIN_SHADE}"/>
      <g fill="${HAIR}" stroke="none">
        <path d="${tiePath(look)}"/>
        <path d="${hairShape(look).d}"/>
      </g>
      <rect x="${50 - torsoHalf}" y="72" width="${torsoHalf * 2}" height="70" rx="7" fill="${CLOTH}"/>
      <rect x="${50 - hipHalf}" y="138" width="${hipHalf * 2}" height="48" rx="7" fill="${CLOTH}"/>
      <rect x="${50 - shoulder - limb + 1}" y="80" width="${limb}" height="56" rx="${limb / 2}" fill="${SKIN_SHADE}"/>
      <rect x="${50 + shoulder - 1}" y="80" width="${limb}" height="56" rx="${limb / 2}" fill="${SKIN}"/>
      <path d="${locksPath(look, shoulder)}" fill="${HAIR}" stroke="none"/>
      <path d="${tailPath(look, shoulder)}" fill="${HAIR}" stroke="none"/>
      <rect x="45" y="${chin - 18}" width="10" height="20" fill="${SKIN_SHADE}"/>
      <ellipse cx="50" cy="40" rx="${rx}" ry="${ry}" fill="${SKIN}"/>
      <path d="${capPath(look)}" fill="${HAIR}" stroke="none"/>
      <path d="${frontPath(look)}" fill="${HAIR}" stroke="none"/>
      <path d="${partingPath(look)}" fill="${HAIR_LIFT}" stroke="none"/>
      <ellipse cx="42" cy="41" rx="3" ry="4" fill="${LINE}" stroke="none"/>
      <ellipse cx="58" cy="41" rx="3" ry="4" fill="${LINE}" stroke="none"/>
      <path d="M46 ${chin - 12} q4 2 8 0" fill="none"/>
    </g>`;
}

function sheet(presentation: Presentation): string {
  const styles = stylesFor(presentation);
  const rows = Math.ceil(styles.length / COLUMNS);
  const width = CELL_W * COLUMNS;
  const height = CELL_H * rows + 40;

  const cells = styles.map((style, i) => {
    const look: Appearance = {
      height: 0.5,
      build: 0.5,
      faceLength: 0.45,
      features: 0.5,
      hairStyle: style.id,
      skinTone: 3,
      hairColour: 0,
      eyeColour: 0,
      presentation,
      outfitCut: "simple",
      outfitMain: 2,
      outfitAccent: 5,
    };
    const x = (i % COLUMNS) * CELL_W;
    const y = Math.floor(i / COLUMNS) * CELL_H + 40;
    return `<g transform="translate(${x + 15} ${y}) scale(1)">
      <text x="50" y="10" font-family="sans-serif" font-size="10" fill="#333" text-anchor="middle">${style.label.replace(/&/g, "&amp;")}</text>
      <g transform="translate(0 12)">${figure(look)}</g>
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#F3EFE6"/>
    <text x="14" y="26" font-family="sans-serif" font-size="17" font-weight="600" fill="#222">${presentation}</text>
    ${cells.join("\n")}
  </svg>`;
}

const only = process.argv[2] as Presentation | undefined;
const wanted = only ? [only] : [...PRESENTATIONS];
const out = process.env.PREVIEW_OUT ?? ".";

for (const presentation of wanted) {
  const svg = sheet(presentation);
  const path = join(out, `hair-${presentation}.png`);
  await sharp(Buffer.from(svg)).png().toFile(path);
  writeFileSync(join(out, `hair-${presentation}.svg`), svg);
  console.log(`wrote ${path}`);
}
