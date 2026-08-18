/**
 * How you are carrying yourself, derived from state.
 *
 * This is the Tamagotchi half of the design. Three numbered rings tell you Mind
 * is 34; a person standing slumped in the middle of the room tells you the same
 * thing without you reading anything, and tells you before you have decided to
 * look. The creature is the gauge — the rings become confirmation rather than
 * the only source.
 *
 * Kept in the domain and out of the drawing, so it is testable and so the
 * mapping from state to posture is stated once rather than scattered through
 * an SVG. Nothing here knows what a shoulder is; it produces numbers, and
 * `character.tsx` decides what they look like.
 *
 * Deliberately not a score. There is no threshold that makes you good at this
 * and nothing to unlock — `AGENTS.md` rules out progression, and a creature
 * that looks tired is information, not a mark out of ten.
 */

import { clamp, deriveMood } from "./state";
import { ENERGY_CAP, type GameState } from "./types";

export interface Bearing {
  /** 0 upright, 1 fully slumped. */
  slump: number;
  /** 0 wide awake, 1 heavy-lidded. */
  weariness: number;
  /** -1 downturned mouth, 0 level, 1 smiling. */
  cheer: number;
  /** Seconds per breath. Slower when there is less to spend. */
  breathSeconds: number;
  /** Too little energy left to do much. Changes how she stands, not what she can do. */
  flagging: boolean;
}

/**
 * Each stat drives the part of a person it would actually show in.
 *
 * Body and energy go to posture, because tiredness reads across a room before
 * anything else does. Mind goes to the eyes. Soul goes to the mouth, with mood
 * allowed only a nudge — mood is already derived from all three stats plus how
 * long you have been away, so weighting it evenly would count them twice.
 */
export function bearing(state: GameState, now: number): Bearing {
  const energyFraction = clamp(state.energy / ENERGY_CAP, 0, 1);
  const mood = deriveMood(state, now);

  const carried = (state.body / 100) * 0.62 + energyFraction * 0.38;

  return {
    slump: clamp(1 - carried, 0, 1),
    // Held open until Mind is genuinely low. A straight inversion put the lids
    // a third of the way down at 50, so an ordinary day looked half asleep.
    weariness: clamp((0.62 - state.mind / 100) / 0.62, 0, 1),
    // Centred slightly below the midpoint, so a stat of 50 reads as level
    // rather than as unhappy. Half of everything is a normal day.
    cheer: clamp((state.soul / 100 - 0.45) * 2.2 + (mood / 100) * 0.5, -1, 1),
    breathSeconds: 3.4 + (1 - energyFraction) * 2.6,
    flagging: state.energy <= 2,
  };
}
