/**
 * The figure's measurements and the shapes its hair makes.
 *
 * Pulled out of the drawing so they can be checked. The hair has been reported
 * wrong four times — a notch cut out of the middle, arms sitting on the edge
 * of it, a relative path finishing where nobody meant, a bare patch on top —
 * and every one of those was worked out by hand and looked at, rather than
 * read back and measured. The tests here do the reading.
 *
 * Everything about hair comes from the style. There is no separate length and
 * no separate texture, because a haircut is not a length and a texture: see
 * the note at the top of `hair.ts`.
 */

import type { Appearance } from "../domain/appearance";
import { EDGE, hairStyleById } from "./hair";
import { proportions } from "./outfit";

export const BOX_WIDTH = 100;
export const BOX_HEIGHT = 240;

/** Where the arms begin and end down the body. */
export const ARM_TOP = 80;
export const ARM_BOTTOM = 136;

/** Where the skull ends and the hair starts falling. */
const CROWN_Y = 46;

/** The centre of the head. Everything about the face is measured from it. */
export const HEAD_CY = 40;

/**
 * The head.
 *
 * Here rather than in the drawing because every hair shape has to fit around
 * it: the mass behind has to be visibly wider than it, the cap has to cover it,
 * and the fringe has to sit on it. A long face is narrower as well as taller,
 * which is what "long" means on a head rather than simply "bigger".
 */
export function headSize(look: Appearance): { rx: number; ry: number } {
  return { rx: 22.5 - look.faceLength * 4.5, ry: 20.5 + look.faceLength * 6.5 };
}

export interface FigureGeometry {
  torsoHalf: number;
  hipHalf: number;
  limb: number;
  legHalf: number;
  shoulder: number;
  hip: number;
  /** The widest half-width of anything drawn in front of the hair. */
  frontHalf: number;
  /** How far the hair falls, and the widest it gets on the way. */
  hairDrop: number;
  hairHalf: number;
  /** How wide the mass is at the ears. */
  crownHalf: number;
  /** How wide it is where it ends — narrower than the crown on a tapered cut. */
  hemHalf: number;
  /** The top of the mass, which sits just above the top of the head. */
  crownTop: number;
}

export function figureGeometry(look: Appearance): FigureGeometry {
  const torsoHalf = 13 + look.build * 6;
  const limb = 6.4 + look.build * 3;
  const legHalf = 3 + look.build * 1.6;
  const hipHalf = 20 + look.build * 7;
  const { shoulder, hip } = proportions(look.presentation, torsoHalf, hipHalf);

  // The arms are the outermost thing on the upper body; the skirt of a
  // flowing cut is the outermost thing on the lower one.
  const frontHalf = Math.max(shoulder + limb, hip * 1.15);

  const style = hairStyleById(look.hairStyle);
  const head = headSize(look);
  const hairDrop = CROWN_Y + style.fall * 150;

  // Measured off the head rather than off a constant, and given a wide enough
  // band of volume to tell the cuts apart. A fixed width and a narrow band made
  // every short cut the same helmet: a fade came out barely narrower than an
  // afro, because nothing setting the width knew about the skull it sat on and
  // volume was worth only a few units either way.
  const crownHalf = head.rx + 3 + style.volume * 13;
  // Above the cap, not merely above the head — a cap that pokes out of the top
  // of the mass behind it reads as a separate blob sitting on the skull.
  const crownTop = Math.max(2, HEAD_CY - head.ry * style.cap * 1.16 - 1.5 - style.volume * 3);

  // How much it opens out on the way down. A crop does not flare, however much
  // body it has, because there is no length for it to flare over.
  const flare = style.volume * 7 * Math.min(1, style.fall * 3);
  // Only hair that actually reaches the arms has to clear them.
  const wanted = crownHalf * style.nape + flare;
  const hemHalf = hairDrop < ARM_TOP ? wanted : Math.max(wanted, frontHalf + 7);

  return {
    torsoHalf,
    hipHalf,
    limb,
    legHalf,
    shoulder,
    hip,
    frontHalf,
    hairDrop,
    hairHalf: Math.max(crownHalf, hemHalf),
    crownHalf,
    hemHalf,
    crownTop,
  };
}

/**
 * How much hair is visible either side, in box units.
 *
 * Zero or less means something in front has swallowed it. What is in front
 * depends on the cut: hair that stops above the arms is only ever measured
 * against the head, and hair that reaches them is measured against the body.
 */
export function hairVisibility(look: Appearance): number {
  const g = figureGeometry(look);
  const inFront = g.hairDrop < ARM_TOP ? headSize(look).rx : g.frontHalf;
  return g.hairHalf - inFront;
}

export interface HairShape {
  d: string;
  minX: number;
  maxX: number;
  drop: number;
}

/**
 * How wide the hair is, a fraction `t` of the way down.
 *
 * Smoothed at both ends rather than linear, so it leaves the head parallel and
 * settles at the hem instead of opening into a triangle — which is what a
 * straight taper looked like, in both directions.
 */
function widthAt(t: number, crownHalf: number, hemHalf: number): number {
  return crownHalf + (hemHalf - crownHalf) * (t * t * (3 - 2 * t));
}

/**
 * The mass behind her, as one silhouette.
 *
 * Walked down one side and back up the other, with the style's edge deciding
 * how it wanders on the way. Absolute coordinates throughout: the version
 * before this was relative and finished the pen somewhere other than where it
 * was meant to, which put the whole shape off to one side with nothing in the
 * source looking wrong.
 */
export function hairShape(look: Appearance): HairShape {
  const { hairDrop: drop, hairHalf, crownHalf, hemHalf, crownTop } = figureGeometry(look);
  const style = hairStyleById(look.hairStyle);
  const spec = EDGE[style.edge];
  const fall = drop - CROWN_Y;

  const side = (sign: 1 | -1, downward: boolean): string => {
    const parts: string[] = [];
    for (let i = 1; i <= spec.segments; i += 1) {
      const from = (i - 1) / spec.segments;
      const to = i / spec.segments;
      const [a, b] = downward ? [from, to] : [1 - from, 1 - to];
      const y = CROWN_Y + fall * b;
      const x = 50 + sign * widthAt(b, crownHalf, hemHalf);

      const midT = (a + b) / 2;
      const segment = Math.abs(fall * (b - a));
      // Index by position on the head, not by order of drawing. Walking up the
      // left side reverses the order, so counting `i` there put a crest
      // opposite a trough and left the wavy silhouette lopsided.
      const at = downward ? i : spec.segments + 1 - i;
      const push = spec.bulge * segment * (spec.alternate && at % 2 === 0 ? -1 : 1);
      const cx = 50 + sign * (widthAt(midT, crownHalf, hemHalf) + push);
      parts.push(`Q${cx} ${CROWN_Y + fall * midT} ${x} ${y}`);
    }
    return parts.join(" ");
  };

  // How far the hem bows down in the middle. Long hair ends in a curve; a
  // blunt cut ends in a line. Drawn flat at every length, the longest smooth
  // styles read as a cape rather than as hair.
  const sag = hemHalf * 0.3 * Math.min(1, style.fall);
  const bow = (p: number) => sag * Math.sin(Math.PI * p);

  const hem = (): string => {
    const right = 50 + hemHalf;
    const left = 50 - hemHalf;
    const steps = Math.max(2, Math.round(spec.segments * 0.75));
    const span = (right - left) / steps;
    return Array.from({ length: steps }, (_, i) => {
      const from = right - span * i;
      const to = from - span;
      const push = spec.bulge * span * (spec.alternate && i % 2 === 1 ? -1 : 1);
      const at = (i + 0.5) / steps;
      return `Q${(from + to) / 2} ${drop + push + bow(at)} ${to} ${drop + bow((i + 1) / steps)}`;
    }).join(" ");
  };

  /**
   * The dome over the head, walked with the same edge as the sides.
   *
   * A plain arc here is why an afro came out as a wide bob: the texture only
   * ever reached the part of the outline that falls, which on a cut that stops
   * at the jaw is a couple of centimetres of the whole silhouette.
   */
  const crown = (): string => {
    const a = crownHalf;
    const b = CROWN_Y - crownTop;
    const n = spec.segments;
    const at = (k: number) => {
      const th = Math.PI - (Math.PI * k) / n;
      return { x: 50 + a * Math.cos(th), y: CROWN_Y - b * Math.sin(th), th };
    };
    // Roughly the arc length of one segment, held to a size that scallops the
    // dome rather than inflating it.
    const seg = Math.min(7, ((Math.PI * (a + b)) / 2 / n) * 0.6);
    const start = at(0);
    const parts = [`M${start.x} ${start.y}`];
    for (let k = 1; k <= n; k += 1) {
      const p = at(k);
      const m = at(k - 0.5);
      // Indexed by distance from the centre, so the two halves of the dome
      // alternate the same way as each other — counting up from one end put a
      // crest opposite a trough, which is the bug the sides already had.
      const mirrored = Math.min(k, n + 1 - k);
      const push = spec.bulge * seg * (spec.alternate && mirrored % 2 === 0 ? -1 : 1);
      parts.push(`Q${50 + (a + push) * Math.cos(m.th)} ${CROWN_Y - (b + push) * Math.sin(m.th)} ${p.x} ${p.y}`);
    }
    return parts.join(" ");
  };

  return {
    d: `${crown()} ${side(1, true)} ${hem()} ${side(-1, false)} Z`,
    minX: 50 - hairHalf,
    maxX: 50 + hairHalf,
    drop,
  };
}

/**
 * The cap: hair covering the skull, from the hairline up and over.
 *
 * Its absence is why every figure had a bare patch on top. The head is drawn
 * over the mass behind it, and the front only ever started at the brow — so
 * between the top of the head and the top of the fringe there was a band of
 * scalp on every style at every length.
 */
export function capPath(look: Appearance): string {
  const style = hairStyleById(look.hairStyle);
  const { rx, ry } = headSize(look);
  const w = rx * style.cap;
  const h = ry * style.cap;
  const hairline = HEAD_CY - ry * style.hairline;
  return `M${50 - w} ${hairline} Q${50 - w} ${HEAD_CY - h * 1.16} 50 ${HEAD_CY - h * 1.16} Q${50 + w} ${HEAD_CY - h * 1.16} ${50 + w} ${hairline} Q${50 + w * 0.6} ${hairline + ry * 0.1} 50 ${hairline + ry * 0.1} Q${50 - w * 0.6} ${hairline + ry * 0.1} ${50 - w} ${hairline} Z`;
}

/**
 * The parting.
 *
 * Drawn, rather than implied by the outline of a fringe — which is why
 * partings never showed. It is a narrow wedge running back from the hairline
 * over the crown, filled in a lighter tone of the hair so it reads as hair
 * falling away from a line rather than as a gap in it.
 *
 * Empty for the styles that have no parting: anything swept back, and anything
 * curly enough that the hair does not lie in a direction.
 */
export function partingPath(look: Appearance): string {
  const style = hairStyleById(look.hairStyle);
  if (style.parting === "none" || style.parting === "back") return "";

  const { rx, ry } = headSize(look);
  const x = style.parting === "centre" ? 50 : 50 - rx * 0.4;
  // Starts where the fringe leaves off and runs back over the crown. Stopping
  // short of the back of the head keeps it a line rather than a spike, which
  // is what a full-length wedge looked like.
  const front = HEAD_CY - ry * 0.66;
  const back = HEAD_CY - ry * style.cap * 1.09;
  const w = rx * 0.1;

  return `M${x} ${front} Q${x - w} ${(front + back) / 2} ${x - w * 0.6} ${back} L${x + w * 0.6} ${back} Q${x + w} ${(front + back) / 2} ${x} ${front} Z`;
}

/**
 * What the hair does at the forehead.
 *
 * The single most legible thing about a haircut on a figure this size, which
 * is why it is its own field on the style rather than something read off the
 * parting. When the only thing that varied here was where the parting sat,
 * eleven short cuts came out as the same helmet.
 *
 * Empty for a cut worn off the face — the cap already stops at a high hairline
 * and there is nothing in front of it.
 */
export function frontPath(look: Appearance): string {
  const style = hairStyleById(look.hairStyle);
  const { rx, ry } = headSize(look);
  const top = HEAD_CY - ry * 0.9;
  const w = rx * 1.02;

  if (style.fringe === "none") return "";

  // Straight across, just above the eyes.
  if (style.fringe === "blunt") {
    const brow = HEAD_CY - ry * 0.3;
    return `M${50 - w} ${top} L${50 + w} ${top} L${50 + w} ${brow} Q50 ${brow + ry * 0.07} ${50 - w} ${brow} Z`;
  }

  // Across on the diagonal, heavy on one side.
  if (style.fringe === "swept") {
    const low = HEAD_CY - ry * 0.26;
    const high = HEAD_CY - ry * 0.62;
    return `M${50 - w} ${top} L${50 + w} ${top} L${50 + w} ${high} Q${50 + rx * 0.12} ${high + ry * 0.1} ${50 - w} ${low} Z`;
  }

  // Split down the middle, falling to both sides with the forehead between.
  const brow = HEAD_CY - ry * 0.32;
  const gap = rx * 0.14;
  const peak = HEAD_CY - ry * 0.74;
  const lobe = (sign: 1 | -1) =>
    `M${50 + sign * w} ${top} L${50 + sign * gap} ${top} Q${50 + sign * gap} ${peak} ${50 + sign * gap * 2.2} ${brow} Q${50 + sign * w * 0.72} ${brow + ry * 0.05} ${50 + sign * w} ${brow - ry * 0.08} Z`;
  return `${lobe(-1)} ${lobe(1)}`;
}

/**
 * Strands over the shoulder.
 *
 * Scaled by the style rather than by a length, which is the bug this replaces:
 * a bun used to grow shoulder-length locks as the old slider went up, because
 * the locks read the slider and never asked what the hair was doing.
 */
export function locksPath(look: Appearance, shoulder: number): string {
  const style = hairStyleById(look.hairStyle);
  if (style.locks < 0.05) return "";

  const top = 58;
  const fall = 70 + style.locks * 110;
  const mid = (top + fall) / 2;
  // Wide where it leaves the shoulder and tapering to a tip. Drawn as an even
  // strip it came out as a shoulder strap rather than as a hank of hair.
  const w = 5 + style.locks * 5;

  const lock = (sign: 1 | -1) => {
    const cx = 50 + sign * shoulder * 0.78;
    const outer = cx + sign * w;
    const inner = cx - sign * w;
    return `M${outer} ${top} Q${outer + sign * 2.5} ${mid} ${cx + sign * w * 0.3} ${fall} Q${cx} ${fall + 6} ${cx - sign * w * 0.3} ${fall} Q${inner + sign * 1.5} ${mid} ${inner} ${top} Q${cx} ${top - 5} ${outer} ${top} Z`;
  };

  return `${lock(-1)} ${lock(1)}`;
}

/**
 * A knot or a bun, behind the head.
 *
 * Positioned off the head rather than at fixed heights. A top knot pinned to a
 * constant sat off the top of the figure on a long face and half inside the
 * skull on a round one, because the only thing it was measured against was the
 * number 16.
 *
 * A low bun sits under the jaw and either side of the neck, which is the only
 * place a bun at the nape is visible from the front. Put behind the head, it
 * was drawn every time and seen never.
 */
export function knotAt(look: Appearance): { cy: number; rx: number; ry: number } | null {
  const style = hairStyleById(look.hairStyle);
  const { ry } = headSize(look);
  const { crownTop } = figureGeometry(look);

  // On top of the crown, and never above the figure's own box.
  if (style.tie === "highBun") return { rx: 10, ry: 10, cy: Math.max(10, crownTop) };
  // Wider than it is tall, because it is mostly swallowed by the mass behind
  // it — a round one at the same size showed only its very top and read as a
  // spike rather than as hair gathered up.
  if (style.tie === "halfUp") return { rx: 11, ry: 7, cy: Math.max(7, crownTop - 1) };
  // Level with the jaw, where it shows either side of the neck. That is the
  // only place a bun at the nape can be seen on a figure facing you.
  if (style.tie === "lowBun") return { rx: 14, ry: 13, cy: HEAD_CY + ry };
  return null;
}

export function tiePath(look: Appearance): string {
  const knot = knotAt(look);
  if (!knot) return "";
  const { rx, ry, cy } = knot;
  return `M${50 - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
}

/**
 * A tail or a plait, brought over the shoulder.
 *
 * Drawn in front of the body rather than down her back. Behind is where a
 * ponytail goes in life and exactly where it cannot be seen on a figure facing
 * you — the first version put one there, and at every length it was a shape
 * the clothes covered completely.
 */
export function tailPath(look: Appearance, shoulder: number): string {
  const style = hairStyleById(look.hairStyle);
  if (style.tie !== "tail" && style.tie !== "braid") return "";

  const { ry } = headSize(look);
  const plait = style.tie === "braid";
  // Over one shoulder, off the centre line, so it sits against the clothes
  // rather than down the middle of them.
  const x = 50 - shoulder * 0.85;
  const from = HEAD_CY + ry * 0.66;
  const drop = plait ? 172 : 152;
  const w = plait ? 6.5 : 7.5;
  const mid = from + (drop - from) * 0.45;

  const body = `M${x - w} ${from} Q${x - w * 1.5} ${mid} ${x - w * 0.55} ${drop} Q${x} ${drop + 7} ${x + w * 0.55} ${drop} Q${x + w * 1.1} ${mid} ${x + w} ${from} Q${x} ${from - 6} ${x - w} ${from} Z`;
  if (!plait) return body;

  // Crossings down its length, which is what makes a plait a plait rather than
  // a tail with a different width.
  const parts = [body];
  for (let i = 0; i < 4; i += 1) {
    const y = from + 16 + i * ((drop - from - 16) / 4);
    parts.push(`M${x - w} ${y} Q${x} ${y + 8} ${x + w} ${y} Q${x} ${y + 14} ${x - w} ${y} Z`);
  }
  return parts.join(" ");
}
