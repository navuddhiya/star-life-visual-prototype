/**
 * A contact sheet of what she does in each room, as a PNG.
 *
 * Same reason as `preview-hair.ts`: a pose is easy to reason about wrongly and
 * trivial to look at. The first set of angles here was guessed, and put the mug
 * across her chest.
 *
 *   pnpm preview:idle
 */

import { writeFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

import type { Appearance } from "../client/src/domain/appearance";
import { figureGeometry, headSize } from "../client/src/scene/figure";
import { hairArt } from "../client/src/scene/haircuts";
import { ARM_LENGTH, armGeometry, IDLE_BY_ROOM, type IdleActivity } from "../client/src/scene/idle";
import { shade } from "../client/src/scene/palette";

const SKIN = "#E0B08A";
const SKIN_SHADE = shade(SKIN);
const HAIR = "#4A3226";
const HAIR_DARK = shade(HAIR, 0.26);
const LINE = "#2A1F19";
const CLOTH = "#8A9B8E";
const CLOTH_DARK = shade(CLOTH, 0.14);
const INK = 1.7;

const CELL_W = 150;
const CELL_H = 300;
const SCALE = 1.25;

const look: Appearance = {
  height: 0.5,
  build: 0.5,
  faceLength: 0.45,
  features: 0.5,
  hairStyle: "shag",
  skinTone: 3,
  hairColour: 0,
  eyeColour: 0,
  presentation: "neutral",
  outfitCut: "simple",
  outfitMain: 2,
  outfitAccent: 5,
};

/** The same prop shapes the game draws, kept in step by eye rather than shared. */
function prop(kind: string, x: number, y: number): string {
  const s = `stroke="${LINE}" stroke-width="${INK * 0.8}" stroke-linejoin="round"`;
  if (kind === "mug")
    return `<g ${s}><path d="M${x + 4} ${y - 4} q4 0 4 3 t-4 3" fill="none"/><rect x="${x - 5}" y="${y - 6}" width="10" height="11" rx="2" fill="#E4DED0"/></g>`;
  if (kind === "book")
    return `<g ${s}><rect x="${x - 9}" y="${y - 6}" width="18" height="13" rx="1.5" fill="#B4715A"/><path d="M${x} ${y - 5} V${y + 6}" fill="none"/></g>`;
  if (kind === "pencil")
    return `<g ${s}><path d="M${x - 1} ${y - 7} l3 0 l0 13 l-1.5 3 l-1.5 -3 Z" fill="#D8A24A"/></g>`;
  if (kind === "spoon")
    return `<g ${s}><path d="M${x} ${y - 7} V${y + 5}" fill="none"/><ellipse cx="${x}" cy="${y + 7}" rx="3.4" ry="4.2" fill="#C9BFAC"/></g>`;
  if (kind === "brush")
    return `<g ${s}><rect x="${x - 2}" y="${y - 8}" width="4" height="10" rx="1.6" fill="#8A6440"/><rect x="${x - 4.5}" y="${y + 1}" width="9" height="6" rx="1.6" fill="#3F3428"/></g>`;
  return `<g ${s}><path d="M${x - 8} ${y - 4} h16 q1 6 -2 9 h-12 q-3 -3 -2 -9 Z" fill="#DCE3DA"/></g>`;
}

function figure(activity: IdleActivity | null): string {
  const { torsoHalf, hipHalf, limb, legHalf, shoulder } = figureGeometry(look);
  const { rx, ry } = headSize(look);
  const chin = 40 + ry;
  const art = hairArt(look, shoulder);
  const pose = activity?.pose ?? { near: { upper: 0, fore: 0 }, far: { upper: 0, fore: 0 } };
  const right = armGeometry(50 + shoulder + limb / 2 - 1, 82, ARM_LENGTH, pose.near, 1);
  const left = armGeometry(50 - shoulder - limb / 2 + 1, 82, ARM_LENGTH, pose.far, -1);

  const seg = (a: { x: number; y: number }, b: { x: number; y: number }, w: number, c: string) =>
    `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const arm = (g: typeof right, colour: string, held: string | null) =>
    seg(g.shoulder, g.elbow, limb + INK * 2, LINE) +
    seg(g.elbow, g.hand, limb + INK * 2, LINE) +
    seg(g.shoulder, g.elbow, limb, colour) +
    seg(g.elbow, g.hand, limb, colour) +
    (held ? prop(held, g.hand.x, g.hand.y) : "");

  const held = activity?.prop ?? null;
  const hair = (d: string, fill: string) =>
    d ? `<path d="${d}" fill="${fill}" stroke="${LINE}" stroke-width="${INK}" stroke-linejoin="round"/>` : "";

  return `
    <g stroke="${LINE}" stroke-width="${INK}" stroke-linejoin="round">
      <rect x="${46 - legHalf * 2}" y="181" width="${legHalf * 2}" height="50" rx="3.4" fill="${SKIN}"/>
      <rect x="54" y="181" width="${legHalf * 2}" height="50" rx="3.4" fill="${SKIN_SHADE}"/>
      ${hair(art.knot, HAIR_DARK)}
      ${hair(art.back, HAIR_DARK)}
      <rect x="${50 - torsoHalf}" y="72" width="${torsoHalf * 2}" height="70" rx="7" fill="${CLOTH}"/>
      <rect x="${50 - hipHalf}" y="138" width="${hipHalf * 2}" height="48" rx="7" fill="${CLOTH_DARK}"/>
      <g stroke="none">
        ${arm(left, SKIN_SHADE, held && activity?.propIn === "far" ? held : null)}
        ${arm(right, SKIN, held && activity?.propIn === "near" ? held : null)}
      </g>
      ${hair(art.over, HAIR)}
      <rect x="45.5" y="${chin - 7}" width="9" height="19" rx="2" fill="${SKIN_SHADE}"/>
      <ellipse cx="50" cy="40" rx="${rx}" ry="${ry}" fill="${SKIN}"/>
      ${hair(art.front, HAIR)}
      <ellipse cx="${50 - rx * 0.36}" cy="41" rx="3" ry="4" fill="${LINE}" stroke="none"/>
      <ellipse cx="${50 + rx * 0.36}" cy="41" rx="3" ry="4" fill="${LINE}" stroke="none"/>
      <path d="M46 ${chin - 12} q4 2.5 8 0" fill="none"/>
    </g>`;
}

const rooms = Object.entries(IDLE_BY_ROOM);
const columns = Math.max(...rooms.map(([, list]) => list.length)) + 1;
const width = CELL_W * columns;
const height = CELL_H * rooms.length + 40;

const cells = rooms.flatMap(([room, list], row) =>
  [null, ...list].map((activity, column) => {
    const x = column * CELL_W;
    const y = row * CELL_H + 40;
    const label = activity ? activity.label : `${room} — at rest`;
    return `<g transform="translate(${x + 12} ${y})">
      <text x="${(CELL_W * 0.5) / SCALE}" y="10" font-family="sans-serif" font-size="11" fill="#333" text-anchor="middle">${label}</text>
      <g transform="translate(0 14) scale(${SCALE})">${figure(activity)}</g>
    </g>`;
  }),
);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#F3EFE6"/>
  <text x="14" y="26" font-family="sans-serif" font-size="17" font-weight="600" fill="#222">what she does</text>
  ${cells.join("\n")}
</svg>`;

const out = process.env.PREVIEW_OUT ?? ".";
await sharp(Buffer.from(svg)).png().toFile(join(out, "idle.png"));
writeFileSync(join(out, "idle.svg"), svg);
console.log(`wrote ${join(out, "idle.png")}`);
