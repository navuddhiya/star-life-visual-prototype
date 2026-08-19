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
