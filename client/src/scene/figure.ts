/**
 * The figure's measurements.
 *
 * Pulled out of the drawing so they can be checked. The head is here rather
 * than in `character.tsx` because the hair is measured entirely against it —
 * see the note at the top of `hair.ts` — and a head defined in two places
 * drifts.
 *
 * The hair itself is drawn in `haircuts.ts`.
 */

import type { Appearance } from "../domain/appearance";
import { proportions } from "./outfit";

export const BOX_WIDTH = 100;
export const BOX_HEIGHT = 240;

/** Where the arms begin and end down the body. */
export const ARM_TOP = 80;
export const ARM_BOTTOM = 136;

/** The centre of the head. Everything about the face is measured from it. */
export const HEAD_CY = 40;

/**
 * The head.
 *
 * A long face is narrower as well as taller, which is what "long" means on a
 * head rather than simply "bigger".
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

  return { torsoHalf, hipHalf, limb, legHalf, shoulder, hip, frontHalf };
}
