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

  const hairDrop = 46 + look.hairLength * 96;
  // Wide enough to be seen past all of it, whatever the build.
  const hairFlare = Math.max(3 + look.hairLength * 13, frontHalf - 27 + 7);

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
