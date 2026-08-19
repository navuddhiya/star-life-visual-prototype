/**
 * The figure's measurements, in its own 100×240 box.
 *
 * Pulled out of the drawing so they can be checked. The hair has now been
 * reported invisible twice: once because its shape had a notch cut out of the
 * middle, and once because the arms hang outside the torso, are drawn after
 * the hair, and sat exactly on the edge of it. Both times the arithmetic was
 * done by hand in a shell and both times it missed something.
 *
 * Everything in front of the hair is measured here, so a test can assert the
 * thing that actually matters: that there is always some hair left to see.
 */

import type { Appearance } from "../domain/appearance";
import { proportions } from "./outfit";

export const BOX_WIDTH = 100;
export const BOX_HEIGHT = 240;

/** Where the arms begin and end down the body. */
export const ARM_TOP = 80;
export const ARM_BOTTOM = 136;

export interface FigureGeometry {
  torsoHalf: number;
  hipHalf: number;
  limb: number;
  legHalf: number;
  /** Half-widths after presentation has weighted them. */
  shoulder: number;
  hip: number;
  /** The widest half-width of anything drawn in front of the hair. */
  frontHalf: number;
  /** How far the hair falls, and how wide it is by the time it gets there. */
  hairDrop: number;
  hairHalf: number;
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

  // The style decides how much of the slider reaches the mass behind her, so
  // the same control means "how long is the bob" and "how long is the hair"
  // in the places each of those makes sense.
  const spec = STYLE[look.hairStyle] ?? STYLE.loose;
  const fall = Math.max(spec.floor, look.hairLength * spec.fall);
  const hairDrop = 46 + fall * 96;
  // Wide enough to be seen past all of it, whatever the build.
  const hairFlare = Math.max(3 + fall * 13, frontHalf - 27 + 7);

  return {
    torsoHalf,
    hipHalf,
    limb,
    legHalf,
    shoulder,
    hip,
    frontHalf,
    hairDrop,
    hairHalf: 27 + hairFlare,
  };
}

/**
 * How much hair is visible either side, in box units.
 *
 * Zero or less means the body has swallowed it. Hair that stops above the
 * arms never meets them, so a short cut is measured against nothing.
 */
export function hairVisibility(look: Appearance): number {
  const g = figureGeometry(look);
  if (g.hairDrop < ARM_TOP) return g.hairHalf;
  return g.hairHalf - g.frontHalf;
}

/** Where the skull ends and the hair starts falling. */
const CROWN_Y = 46;

/**
 * How each texture behaves along the edge of the silhouette.
 *
 * This is the whole of the difference between them. Hair reads through its
 * outline, so straight, wavy and curly are not three drawings — they are one
 * outline walked with three different edges.
 *
 * `bulge` is a fraction of the segment's own length, pushed outward from the
 * body. Alternating it gives waves; keeping it positive and using many short
 * segments gives the scalloped, cloud-like edge of a curl. `crown` is how much
 * volume sits at the head itself, which is what separates curly hair from
 * straight hair pushed outward at the bottom.
 */
const TEXTURE: Record<string, { segments: number; bulge: number; alternate: boolean; crown: number }> = {
  straight: { segments: 3, bulge: 0.05, alternate: false, crown: 0 },
  wavy: { segments: 4, bulge: 0.3, alternate: true, crown: 2 },
  curly: { segments: 8, bulge: 0.62, alternate: false, crown: 6 },
};

export const HAIR_STYLES = ["loose", "bob", "cropped", "sideSwept", "ponytail", "bun"] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];

export const HAIR_STYLE_LABEL: Record<HairStyle, string> = {
  loose: "Loose",
  bob: "Bob",
  cropped: "Cropped",
  sideSwept: "Side part",
  ponytail: "Ponytail",
  bun: "Bun",
};

/**
 * Six haircuts, chosen rather than inferred.
 *
 * The previous model derived a length and a texture from the chart and let the
 * presentation nudge the length, which meant there was no such thing as
 * choosing a haircut — only more or less of the one haircut there was.
 *
 * `fall` is how much of the length slider reaches the mass behind her: a bob
 * uses almost none of it and a loose cut uses all of it, so the same slider
 * means "how long is the bob" and "how long is the hair" in the right places.
 * `cap` and `hairline` decide how much skull the hair covers, and `tie` adds
 * the silhouette that makes a ponytail a ponytail.
 */
const STYLE: Record<
  HairStyle,
  { fall: number; floor: number; cap: number; hairline: number; fringe: "full" | "side" | "back" | "none"; tie: "none" | "tail" | "bun" }
> = {
  loose: { fall: 1, floor: 0.12, cap: 1.06, hairline: 0.3, fringe: "full", tie: "none" },
  bob: { fall: 0.3, floor: 0.16, cap: 1.08, hairline: 0.28, fringe: "full", tie: "none" },
  cropped: { fall: 0.1, floor: 0.02, cap: 1.05, hairline: 0.46, fringe: "back", tie: "none" },
  sideSwept: { fall: 0.92, floor: 0.1, cap: 1.06, hairline: 0.3, fringe: "side", tie: "none" },
  ponytail: { fall: 0.08, floor: 0.02, cap: 1.04, hairline: 0.42, fringe: "back", tie: "tail" },
  bun: { fall: 0.07, floor: 0.02, cap: 1.03, hairline: 0.34, fringe: "side", tie: "bun" },
};

/**
 * The crown, in absolute coordinates.
 *
 * Written absolute like everything below it. The wavy hem was built from
 * relative segments and quietly came up short: three scallops moved the pen
 * fifty-four units left when the mass was fifty-four *plus twice the flare*
 * wide, so the whole shape finished offset to the right and the left edge sat
 * inside the body. Nothing about a relative path makes that visible.
 */
const CROWN = `M23 ${CROWN_Y} Q23 10 50 10 Q77 10 77 ${CROWN_Y}`;

export interface HairShape {
  /** The mass drawn behind the body. */
  d: string;
  minX: number;
  maxX: number;
  drop: number;
}

/**
 * The cap: hair covering the skull, from the hairline up and over.
 *
 * Its absence is why every figure had a bare patch on top. The head is drawn
 * over the mass behind it, and the fringe only ever started at the brow — so
 * between the top of the head and the top of the fringe there was a band of
 * scalp on every style, at every length, with no hair on it at all.
 *
 * Drawn a little proud of the head, because hair sits on a head rather than
 * being painted onto it.
 */
export function capPath(rx: number, ry: number, style: HairStyle): string {
  const spec = STYLE[style];
  const w = rx * spec.cap;
  const h = ry * spec.cap;
  const hairline = 40 - ry * spec.hairline;
  return `M${50 - w} ${hairline} Q${50 - w} ${40 - h * 1.16} 50 ${40 - h * 1.16} Q${50 + w} ${40 - h * 1.16} ${50 + w} ${hairline} Q${50 + w * 0.6} ${hairline + ry * 0.1} 50 ${hairline + ry * 0.1} Q${50 - w * 0.6} ${hairline + ry * 0.1} ${50 - w} ${hairline} Z`;
}

/**
 * The front of the haircut, which is most of what makes it one.
 *
 * Length is not a hairstyle. The same hair at the same length reads completely
 * differently depending on what it does at the forehead, which is why this is
 * a named choice rather than something inferred from how the figure is built.
 */
export function fringePath(style: HairStyle, rx: number, ry: number): string {
  const spec = STYLE[style];
  const top = 40 - ry * 0.82;
  const brow = 40 - ry * 0.28;

  if (spec.fringe === "none") return "";

  if (spec.fringe === "back") {
    // Off the face entirely: the hairline lifts and nothing crosses the brow.
    const lift = 40 - ry * 0.56;
    return `M${50 - rx * 0.96} ${lift} Q${50 - rx * 0.5} ${top} 50 ${top} Q${50 + rx * 0.5} ${top} ${50 + rx * 0.96} ${lift} Q${50 + rx * 0.5} ${lift - ry * 0.26} 50 ${lift - ry * 0.22} Q${50 - rx * 0.5} ${lift - ry * 0.26} ${50 - rx * 0.96} ${lift} Z`;
  }

  if (spec.fringe === "side") {
    // Heavy on one side, the brow open on the other.
    return `M${50 - rx * 1.04} ${brow} Q${50 - rx * 0.6} ${top} 50 ${top} Q${50 + rx * 0.74} ${top} ${50 + rx * 1} ${40 - ry * 0.52} Q${50 + rx * 0.4} ${40 - ry * 0.66} ${50 - rx * 0.12} ${brow - ry * 0.04} Q${50 - rx * 0.6} ${brow + ry * 0.08} ${50 - rx * 1.04} ${brow} Z`;
  }

  // Full and level across the brow.
  return `M${50 - rx * 1.04} ${40 - ry * 0.34} Q${50 - rx * 0.68} ${top} 50 ${top} Q${50 + rx * 0.68} ${top} ${50 + rx * 1.04} ${40 - ry * 0.34} Q${50 + rx * 0.54} ${40 - ry * 0.72} 50 ${40 - ry * 0.72} Q${50 - rx * 0.54} ${40 - ry * 0.72} ${50 - rx * 1.04} ${40 - ry * 0.34} Z`;
}

/**
 * A tie-back: the tail of a ponytail or the knot of a bun.
 *
 * Returned separately because it sits behind the head rather than on it, and
 * it is the whole silhouette of those two styles.
 */
export function tiePath(style: HairStyle, look: Appearance): string {
  const spec = STYLE[style];
  if (spec.tie === "none") return "";

  const { hairHalf } = figureGeometry(look);

  if (spec.tie === "bun") {
    const r = 12 + look.hairLength * 7;
    return `M50 ${28 - r} m${-r} 0 a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
  }

  // A tail, gathered at the nape and falling narrow.
  const drop = 62 + look.hairLength * 120;
  const w = 7 + look.hairLength * 6;
  return `M${50 - w * 0.7} 58 Q${50 - w} ${(58 + drop) / 2} ${50 - w * 0.5} ${drop} Q50 ${drop + 9} ${50 + w * 0.5} ${drop} Q${50 + w} ${(58 + drop) / 2} ${50 + w * 0.7} 58 Q50 ${52} ${50 - w * 0.7} 58 Z`;
}

/**
 * How wide the hair is, a fraction `t` of the way down.
 *
 * Eased rather than linear so it swells away from the head instead of opening
 * into a triangle, which is what a straight taper looked like.
 */
function widthAt(t: number, crownHalf: number, hairHalf: number): number {
  return crownHalf + (hairHalf - crownHalf) * Math.pow(t, 0.7);
}

/**
 * The hair, as one silhouette.
 *
 * It used to be a trapezoid behind the body with circles bolted onto the sides
 * for a curly texture, which is exactly what it looked like — a slab with
 * circles on it. Hair is read from its outline, so this walks that outline
 * down one side and back up the other, and the texture only decides how the
 * edge behaves along the way.
 *
 * Absolute coordinates throughout. The last version was relative and finished
 * the pen somewhere other than where it was meant to, which put the whole mass
 * off to one side without anything in the source looking wrong.
 */
export function hairShape(look: Appearance): HairShape {
  const { hairDrop: drop, hairHalf } = figureGeometry(look);
  const spec = TEXTURE[look.hairTexture] ?? TEXTURE.straight!;
  const crownHalf = 27 + spec.crown;
  const fall = drop - CROWN_Y;

  /** One side, from the crown to the hem. `sign` is -1 left, 1 right. */
  const side = (sign: 1 | -1, downward: boolean): string => {
    const parts: string[] = [];
    for (let i = 1; i <= spec.segments; i += 1) {
      const from = (i - 1) / spec.segments;
      const to = i / spec.segments;
      // Walking up the left side means stepping backwards through the same
      // profile, so both edges are the same shape and the figure stays even.
      const [a, b] = downward ? [from, to] : [1 - from, 1 - to];
      const y = CROWN_Y + fall * b;
      const x = 50 + sign * widthAt(b, crownHalf, hairHalf);

      const midT = (a + b) / 2;
      const segment = Math.abs(fall * (b - a));
      // Index by position on the head, not by order of drawing. Walking up the
      // left side reverses the order, so counting `i` there put a crest
      // opposite a trough and left the wavy silhouette lopsided.
      const at = downward ? i : spec.segments + 1 - i;
      const push = spec.bulge * segment * (spec.alternate && at % 2 === 0 ? -1 : 1);
      const cx = 50 + sign * (widthAt(midT, crownHalf, hairHalf) + push);
      parts.push(`Q${cx} ${CROWN_Y + fall * midT} ${x} ${y}`);
    }
    return parts.join(" ");
  };

  /** The hem, with the same edge the sides have. */
  const hem = (): string => {
    const right = 50 + hairHalf;
    const left = 50 - hairHalf;
    const steps = Math.max(2, Math.round(spec.segments * 0.75));
    const span = (right - left) / steps;
    return Array.from({ length: steps }, (_, i) => {
      const from = right - span * i;
      const to = from - span;
      const push = spec.bulge * span * (spec.alternate && i % 2 === 1 ? -1 : 1);
      return `Q${(from + to) / 2} ${drop + push} ${to} ${drop}`;
    }).join(" ");
  };

  const crown = `M${50 - crownHalf} ${CROWN_Y} Q${50 - crownHalf} 10 50 10 Q${50 + crownHalf} 10 ${50 + crownHalf} ${CROWN_Y}`;

  return {
    d: `${crown} ${side(1, true)} ${hem()} ${side(-1, false)} Z`,
    minX: 50 - hairHalf,
    maxX: 50 + hairHalf,
    drop,
  };
}
