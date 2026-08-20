/**
 * Energy earned at the computer.
 *
 * The product owner's call, and it reverses a boundary I argued for two days
 * ago — that Star Check should be sealed off from Star Life completely. The
 * argument against was AGENTS.md's ban on "artificial reward loops". The
 * argument for is better than I gave it credit for: a mini-game with no
 * connection at all to the thing it sits inside is a curiosity nobody opens
 * twice, and in this product's own terms *learning to read a chart is a
 * self-care act*. That is the whole thesis. Paying for it is not arbitrary.
 *
 * What the ban is actually about is farming — a loop you can run indefinitely
 * for a resource the rest of the game rations. So the reward is capped by the
 * day, not by the score:
 *
 *   - A hundred points is a point of energy.
 *   - Four points of energy a day, and no more. That is one action's worth —
 *     the cheapest cost four — so a good run can buy you one extra thing to do
 *     and can never buy you a day.
 *   - Past the cap you can still play. It simply stops paying, and says so.
 *   - The score is still not saved between runs, so there is no ladder to
 *     climb, only today's allowance to reach.
 *
 * The cap is what keeps energy scarce, and energy scarcity is the only reason
 * choosing between today's actions means anything.
 */

import { ENERGY_CAP } from "./types";

/** What a point of energy costs at the computer. */
export const POINTS_PER_ENERGY = 100;

/**
 * The most Star Check can give in one local day.
 *
 * One action's worth. Both numbers are here rather than in the game so the
 * product owner can retune the exchange without touching the loop.
 */
export const DAILY_EARN_CAP = 4;

export interface Grant {
  /** Energy actually added. Zero when the day's allowance is spent or she is full. */
  granted: number;
  /** Points consumed doing it, which is what the game should mark as paid. */
  spent: number;
  /** Why nothing came of it, when nothing did. */
  reason: "paid" | "day_spent" | "already_full" | "not_enough_points";
}

const NOTHING = (reason: Grant["reason"]): Grant => ({ granted: 0, spent: 0, reason });

/**
 * What an unpaid score is worth right now.
 *
 * `unpaid` is the part of the run's score that has not been exchanged yet, so
 * a run pays as it goes rather than all at the end — quitting halfway should
 * not forfeit what you already read correctly.
 *
 * A full tank is deliberately *not* charged to the day's allowance: losing
 * today's four because you happened to be rested would be a punishment for
 * having looked after her, which is the wrong lesson for this app to teach.
 */
export function grantFor(unpaid: number, earnedToday: number, energy: number): Grant {
  const due = Math.floor(unpaid / POINTS_PER_ENERGY);
  if (due <= 0) return NOTHING("not_enough_points");

  const dayLeft = Math.max(0, DAILY_EARN_CAP - earnedToday);
  if (dayLeft === 0) return NOTHING("day_spent");

  const roomLeft = Math.max(0, ENERGY_CAP - energy);
  if (roomLeft === 0) return NOTHING("already_full");

  const granted = Math.min(due, dayLeft, roomLeft);
  // Only what was actually paid for is marked as spent. Points the cap refused
  // stay unpaid, so an allowance that frees up tomorrow is not owed backwards
  // and a full tank does not silently eat the run's score.
  return { granted, spent: granted * POINTS_PER_ENERGY, reason: "paid" };
}

/** How much of today's allowance is left. */
export function allowanceLeft(earnedToday: number): number {
  return Math.max(0, DAILY_EARN_CAP - earnedToday);
}

/**
 * The state of the exchange, in a phrase.
 *
 * Never a celebration. A point of energy is a point of energy, and the app
 * that refuses to congratulate you for going for a walk is not going to throw
 * confetti for a quiz.
 */
export function describeEarning(earnedToday: number, unpaid: number): string {
  const left = allowanceLeft(earnedToday);
  if (left === 0) return "That is today's energy earned. Play on, but it stops paying here.";
  const away = POINTS_PER_ENERGY - (unpaid % POINTS_PER_ENERGY);
  return `${away} points to the next, ${left} more available today.`;
}
