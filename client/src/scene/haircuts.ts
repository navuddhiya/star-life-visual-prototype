/**
 * Drawing the haircuts.
 *
 * Read the note at the top of `hair.ts` first — it explains why everything
 * here is in head units rather than in the figure's box, which is the change
 * that made the difference.
 *
 * A haircut is four shapes, and the order they are drawn in is the whole of
 * how hair works on a figure facing you:
 *
 *   1. `back`  — the mass, behind the head and behind the clothes. In shadow.
 *   2. `knot`  — a bun, if there is one. Behind too, and placed where a bun of
 *                that kind is actually visible from the front.
 *   3. `front` — over the face. This is the shape that carries the haircut: it
 *                covers the skull and its lower edge is the hairline.
 *   4. `shine` — a highlight on the crown, a tone up.
 *   5. `over`  — locks, a tail or a plait, in front of the clothes.
 *
 * `front` is the important one and used to be an afterthought. It was a plain
 * ellipse scaled off the head with a separate fringe floating below it, which
 * is why every short cut came out as the same swimming cap.
 */

import type { Appearance } from "../domain/appearance";
import { HEAD_CY, headSize } from "./figure";
import { hairStyleById, type HairEdge, type HairStyle } from "./hair";

/**
 * One head unit below the chin, in the figure's own units.
 *
 * Fixed rather than scaled with the face: hair falling down a back should not
 * get longer because the face got longer. Above the chin the scale is the
 * head's own, so hair always fits the skull.
 */
const FALL = 22;

/** Where the body is, in the same units, so hair can be placed against it. */
export const V_CHIN = 1;
export const V_SHOULDER = 1.4;
export const V_WAIST = 4.5;

export interface Pen {
  x(u: number): number;
  y(v: number): number;
}

export function pen(rx: number, ry: number): Pen {
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    x: (u) => round(50 + u * rx),
    y: (v) => round(HEAD_CY + (v <= 1 ? v * ry : ry + (v - 1) * FALL)),
  };
}

/** A path written in head units. Every command takes (u, v) pairs. */
export interface Path {
  M(u: number, v: number): Path;
  L(u: number, v: number): Path;
  Q(cu: number, cv: number, u: number, v: number): Path;
  C(au: number, av: number, bu: number, bv: number, u: number, v: number): Path;
  Z(): Path;
  d(): string;
}

export function path(p: Pen): Path {
  const out: string[] = [];
  const api: Path = {
    M: (u, v) => (out.push(`M${p.x(u)} ${p.y(v)}`), api),
    L: (u, v) => (out.push(`L${p.x(u)} ${p.y(v)}`), api),
    Q: (cu, cv, u, v) => (out.push(`Q${p.x(cu)} ${p.y(cv)} ${p.x(u)} ${p.y(v)}`), api),
    C: (au, av, bu, bv, u, v) =>
      (out.push(`C${p.x(au)} ${p.y(av)} ${p.x(bu)} ${p.y(bv)} ${p.x(u)} ${p.y(v)}`), api),
    Z: () => (out.push("Z"), api),
    d: () => out.join(" "),
  };
  return api;
}

/**
 * Over the top of the head, from (-w, at) to (w, at), reaching `apex`.
 *
 * The control height is worked out from where the curve is wanted rather than
 * guessed: a symmetric cubic passes through (start + 3·ctrl) ÷ 4 at its
 * midpoint, so this solves for the control that puts the top exactly on the
 * style's own lift.
 */
function crown(t: Path, w: number, at: number, apex: number): Path {
  const ctrl = (8 * apex - 2 * at) / 6;
  return t.C(-w * 1.06, ctrl, w * 1.06, ctrl, w, at);
}

/**
 * Where each hairline sits at the temple and at the middle of the brow.
 *
 * The four of them are most of what tells one cut from another at this size.
 * A swept one is deliberately lopsided — that is what a side parting does to a
 * fringe — so it carries a left and a right.
 */
const BROW: Record<HairStyle["hairline"], { left: number; right: number; middle: number }> = {
  blunt: { left: -0.3, right: -0.3, middle: -0.34 },
  swept: { left: -0.2, right: -0.6, middle: -0.42 },
  parted: { left: -0.38, right: -0.38, middle: -0.73 },
  back: { left: -0.54, right: -0.54, middle: -0.68 },
};

/** Across the forehead, from the right temple to the left one. */
function brow(t: Path, kind: HairStyle["hairline"], w: number): Path {
  const b = BROW[kind];
  if (kind === "parted") {
    // Down at the temples and up to a point in the middle. That is the natural
    // hairline, and with the hair falling away from it either side it is what
    // a centre parting looks like from the front.
    t.C(w * 0.52, -0.46, w * 0.22, b.middle, 0, b.middle);
    return t.C(-w * 0.22, b.middle, -w * 0.52, -0.46, -w * 0.84, b.left);
  }
  return t.C(w * 0.42, b.middle, -w * 0.42, b.middle, -w * 0.84, b.left);
}

/**
 * The side of the face, from the ear up to the temple.
 *
 * A hairline that starts at the brow and runs straight across is a fringe
 * drawn by someone who has not looked at a head.
 */
function temple(t: Path, sign: 1 | -1, w: number, cheek: number, to: number, up: boolean): Path {
  const a = cheek - (cheek + 0.2) * 0.45;
  return up
    ? t.C(sign * w, a, sign * w * 0.97, to + 0.1, sign * w * 0.84, to)
    : t.C(sign * w * 0.97, to + 0.1, sign * w, a, sign * w, cheek);
}

/**
 * The piece that falls in front of the shoulder, down one side of the face.
 *
 * Part of the same shape as the hair on the head, which is the whole point.
 * It used to be two separate strips starting at the shoulder with nothing
 * joining them to anything, and they read as the straps of a pinafore — the
 * fair question asked of them was why they existed at all.
 *
 * Widest halfway down and tapering to a tip, because that is what a hank of
 * hair does.
 */
function fallFront(
  t: Path,
  sign: 1 | -1,
  w: number,
  cheek: number,
  to: number,
  tip: number,
  up: boolean,
): Path {
  const s = sign;
  const a = cheek + (tip - cheek) * 0.32;
  const b = cheek + (tip - cheek) * 0.72;
  const inner = cheek + (tip - cheek) * 0.55;

  if (up) {
    // Down the outside past the jaw, round the end, and back up the inside.
    t.C(s * w * 1.04, a, s * w * 1.03, b, s * w * 0.94, tip);
    t.C(s * w * 0.88, tip + 0.13, s * w * 0.78, tip + 0.11, s * w * 0.74, tip - 0.08);
    return t.C(s * w * 0.54, inner, s * w * 0.7, cheek + 0.2, s * w * 0.84, to);
  }
  // The same piece the other way round, off the temple.
  t.C(s * w * 0.7, cheek + 0.2, s * w * 0.54, inner, s * w * 0.74, tip - 0.08);
  t.C(s * w * 0.78, tip + 0.11, s * w * 0.88, tip + 0.13, s * w * 0.94, tip);
  return t.C(s * w * 1.03, b, s * w * 1.04, a, s * w, cheek);
}

/**
 * How wide the mass is, a fraction `k` of the way from the ears to the hem.
 *
 * Swells to its full spread around two-thirds of the way down and comes back in
 * towards the ends. Run as a straight taper, the mass was at its widest exactly
 * where it stopped, so long hair ended in a blunt horizontal line — which is a
 * cape, not a head of hair.
 */
function widthAt(k: number, crown: number, spread: number): number {
  return crown + (spread - crown) * Math.sin(Math.PI * Math.min(1, k * 0.78));
}

/** Where the hem sits, which the taper decides rather than the spread. */
export function hemWidth(crown: number, spread: number): number {
  return widthAt(1, crown, spread);
}

/** The falling side of the mass, from the ears down to the hem. */
function side(
  t: Path,
  edge: HairEdge,
  sign: 1 | -1,
  crown: number,
  spread: number,
  fromV: number,
  toV: number,
  down: boolean,
): Path {
  const steps = edge === "curl" ? 5 : edge === "wave" ? 3 : 2;
  // Walking back up the far side reverses k, so the two halves have to be
  // measured from the same end or the shape comes out lopsided.
  const at = (t0: number) => widthAt(down ? t0 : 1 - t0, crown, spread);
  const vAt = (t0: number) => fromV + (toV - fromV) * t0;

  for (let i = 1; i <= steps; i += 1) {
    const k0 = (i - 1) / steps;
    const k1 = i / steps;
    const km = (k0 + k1) / 2;
    // A wave alternates in and out; a curl pushes out on every bunch, which is
    // what makes the scalloped outline of curly hair rather than a zigzag.
    const bunch = down ? i : steps + 1 - i;
    const push = edge === "curl" ? 0.15 : edge === "wave" ? (bunch % 2 === 1 ? 0.11 : -0.08) : 0.02;
    t.Q(sign * (at(km) + push), vAt(km), sign * at(k1), vAt(k1));
  }
  return t;
}

/** The bottom, bowed down in the middle by however long the hair is. */
function hem(t: Path, edge: HairEdge, w: number, v: number, sag: number): Path {
  const steps = edge === "curl" ? 4 : edge === "wave" ? 3 : 2;
  const bow = (k: number) => v + sag * Math.sin(Math.PI * k);
  for (let i = 1; i <= steps; i += 1) {
    const k0 = (i - 1) / steps;
    const k1 = i / steps;
    const km = (k0 + k1) / 2;
    const push = edge === "curl" ? 0.1 : edge === "wave" && i % 2 === 1 ? 0.08 : 0;
    t.Q(w - 2 * w * km, bow(km) + push, w - 2 * w * k1, bow(k1));
  }
  return t;
}

function ellipse(t: Path, cu: number, cv: number, ru: number, rv: number): Path {
  const k = 0.5523;
  return t
    .M(cu - ru, cv)
    .C(cu - ru, cv - rv * k, cu - ru * k, cv - rv, cu, cv - rv)
    .C(cu + ru * k, cv - rv, cu + ru, cv - rv * k, cu + ru, cv)
    .C(cu + ru, cv + rv * k, cu + ru * k, cv + rv, cu, cv + rv)
    .C(cu - ru * k, cv + rv, cu - ru, cv + rv * k, cu - ru, cv)
    .Z();
}

export interface HairArt {
  /** Behind the head and the clothes, in the shadow tone. */
  back: string;
  /** A bun, behind, or empty. */
  knot: string;
  /** Over the face, in the base tone. This is the shape that is the haircut. */
  front: string;
  /** A tail or a plait, in front of the clothes. */
  over: string;
}

/**
 * How wide the mass has to be to be seen at all.
 *
 * Hair long enough to pass the shoulders has to clear them, or a solid figure
 * is the one whose hair disappears. Below the arms it may well go behind the
 * body, which is what happens in life and is what the locks over the shoulder
 * are for.
 */
export function spreadFor(style: HairStyle, rx: number, shoulder: number): number {
  if (style.reach <= V_SHOULDER) return style.spread;
  return Math.max(style.spread, (shoulder + 4) / rx);
}

export function hairArt(look: Appearance, shoulder: number): HairArt {
  const style = hairStyleById(look.hairStyle);
  const { rx, ry } = headSize(look);
  const p = pen(rx, ry);
  const spread = spreadFor(style, rx, shoulder);

  // --- the mass behind ---------------------------------------------------
  const hemHalf = hemWidth(style.crown, spread);
  const back = path(p).M(-style.crown, 0.16);
  crown(back, style.crown, 0.16, style.lift - 0.05);
  const sag = Math.min(0.4, (style.reach - 0.3) * 0.14) * hemHalf;
  side(back, style.edge, 1, style.crown, spread, 0.16, style.reach, true);
  hem(back, style.edge, hemHalf, style.reach, sag);
  side(back, style.edge, -1, style.crown, spread, style.reach, 0.16, false);
  back.Z();

  // --- over the face, and down the front if the cut does that ------------
  const c = style.crown;
  const b = BROW[style.hairline];
  const falls = style.frame > style.cheek + 0.2;
  const front = path(p).M(-c, style.cheek);
  crown(front, c, style.cheek, style.lift);
  if (falls) fallFront(front, 1, c, style.cheek, b.right, style.frame, true);
  else temple(front, 1, c, style.cheek, b.right, true);
  brow(front, style.hairline, c);
  if (falls) fallFront(front, -1, c, style.cheek, b.left, style.frame, false);
  else temple(front, -1, c, style.cheek, b.left, false);
  front.Z();

  return {
    back: back.d(),
    knot: knotPath(style, p),
    front: front.d(),
    over: overPath(style, p, shoulder),
  };
}

function knotPath(style: HairStyle, p: Pen): string {
  // Overlapping the crown rather than balanced above it. Clear of the mass, an
  // outlined circle with a gap under it reads as a ball on a stick.
  if (style.tie === "highBun") return ellipse(path(p), 0, style.lift - 0.26, 0.48, 0.4).d();
  // Wider than it is tall and low on the crown, because most of it is hidden
  // by the mass behind — a round one at the same size showed only its top and
  // read as a spike.
  if (style.tie === "halfUp") return ellipse(path(p), 0, style.lift - 0.14, 0.5, 0.26).d();
  // Level with the jaw, which is the only place a bun at the nape can be seen
  // on a figure facing you. Behind the head it was drawn every frame and
  // covered by the head every frame.
  if (style.tie === "lowBun") return ellipse(path(p), 0, 1.04, 0.9, 0.5).d();
  return "";
}

/**
 * A tail or a plait, over the shoulder.
 *
 * The only thing left in this layer. Hair falling in front used to be two
 * detached strips starting at the shoulder, joined to nothing, and they read
 * as the straps of a pinafore — it is part of the shape over the face now,
 * which is what it is on a head.
 */
function overPath(style: HairStyle, p: Pen, shoulder: number): string {
  if (style.tie !== "tail" && style.tie !== "braid") return "";

  const plait = style.tie === "braid";
  const x = 50 - shoulder * 0.8;
  const top = p.y(0.62);
  const drop = plait ? 122 : 112;
  const w = plait ? 6.8 : 7.6;
  const mid = top + (drop - top) * 0.45;

  const parts = [
    `M${x - w} ${top} C${x - w * 1.4} ${mid} ${x - w * 0.8} ${drop - 12} ${x - w * 0.4} ${drop}` +
      ` C${x} ${drop + 6} ${x + w * 0.4} ${drop + 2} ${x + w * 0.45} ${drop - 4}` +
      ` C${x + w * 1.1} ${mid} ${x + w} ${top + 6} ${x + w} ${top}` +
      ` C${x} ${top - 7} ${x - w} ${top - 4} ${x - w} ${top} Z`,
  ];
  if (plait) {
    for (let i = 0; i < 4; i += 1) {
      const y = top + 14 + i * ((drop - top - 14) / 4);
      parts.push(`M${x - w * 0.94} ${y} Q${x} ${y + 8} ${x + w * 0.94} ${y} Q${x} ${y + 15} ${x - w * 0.94} ${y} Z`);
    }
  }
  return parts.join(" ");
}

/**
 * The extremes of everything drawn, so the fit can be measured rather than
 * eyeballed.
 *
 * Reads the paths back, which is the only way the shape that is actually
 * emitted gets checked. Control points are included, so this is a little
 * generous — that is the safe direction for a test that asks whether hair is
 * wide enough to be seen.
 */
export function hairBounds(look: Appearance, shoulder: number): {
  minX: number;
  maxX: number;
  maxY: number;
} {
  const art = hairArt(look, shoulder);
  const numbers = [art.back, art.knot, art.front]
    .join(" ")
    .match(/-?\d+(\.\d+)?/g)!
    .map(Number);
  const xs = numbers.filter((_, i) => i % 2 === 0);
  const ys = numbers.filter((_, i) => i % 2 === 1);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}
