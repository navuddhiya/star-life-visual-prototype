/**
 * Your own read on how you are, once a day.
 *
 * Everything else in the app infers your state from what you tapped. This is
 * the one place you get to say it directly, and it is asked when the journal
 * opens because that is already the reflective moment — a second daily ritual
 * would be one too many.
 *
 * It pulls the tracked stat towards what you reported rather than setting it.
 * Setting it would make a week of play irrelevant to a single tap; a pull keeps
 * both readings in the room and lets them disagree.
 */

import { clamp } from "./state";
import { STAT_MAX, STAT_MIN, type GameState } from "./types";

/** Five steps, because a person can tell you a fifth but not a percentage. */
export const SELF_CHECK_STEPS = 5;

/**
 * How far the stat moves towards your answer.
 *
 * A tenth was the first instinct and is too little to see: stats decay a
 * quarter every day, so from 50 a tenth-pull to "great" is +5, less than half
 * of what the day takes off you anyway — invisible, and therefore pointless.
 * A fifth lands around +10, roughly one action's worth, which reads as
 * noticeable without letting one tap overrule a week of play.
 */
export const SELF_CHECK_PULL = 0.2;

export interface SelfCheck {
  /** 1 to 5. */
  mind: number;
  body: number;
  soul: number;
}

/** Step 1-5 to the 0-100 the stats are kept in. */
export function stepToValue(step: number): number {
  return ((clamp(step, 1, SELF_CHECK_STEPS) - 1) / (SELF_CHECK_STEPS - 1)) * 100;
}

export function applySelfCheck(state: GameState, check: SelfCheck, today: string): GameState {
  const pull = (current: number, step: number) =>
    clamp(current + (stepToValue(step) - current) * SELF_CHECK_PULL, STAT_MIN, STAT_MAX);

  return {
    ...state,
    mind: pull(state.mind, check.mind),
    body: pull(state.body, check.body),
    soul: pull(state.soul, check.soul),
    lastSelfCheckOn: today,
  };
}

export function needsSelfCheck(state: GameState, today: string): boolean {
  return state.lastSelfCheckOn !== today;
}
