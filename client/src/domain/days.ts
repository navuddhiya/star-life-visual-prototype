/**
 * What each day was.
 *
 * Three of the four things the product owner asked for need the same thing
 * underneath: a record of days rather than only of the present moment. A day
 * cannot end if nothing knows what happened in it, and nothing can be learned
 * from "your Body is highest on days you cook" without days to compare.
 *
 * Deliberately small. One row per local date holding counts by family and the
 * three stats as they stood at the close, which is enough for both and is a few
 * dozen bytes a day — a year of play is under 20 kB, which matters when the
 * whole record has to fit in a file the player can email themselves.
 *
 * Pure, like everything else here: `now` and the local date are always passed
 * in, never read.
 */

import type { ContentFamily } from "../content/types";
import type { GameState } from "./types";

export interface DayLog {
  /** How many actions were completed, by the family they came from. */
  did: Partial<Record<ContentFamily, number>>;
  /** The three stats when the day was last touched. */
  mind: number;
  body: number;
  soul: number;
  /**
   * Energy earned at the computer today.
   *
   * Here rather than in `GameState` because the cap is a *daily* one, and this
   * is the thing that already knows what a day is. It is also what makes the
   * cap survive a reload and a second run of the game.
   */
  earned?: number;
  /** Set when the day was closed, so it closes once. */
  closedAt?: number;
  /**
   * Set when the closing has been read.
   *
   * Separate from `closedAt`, and persisted rather than held in the session,
   * because "has this day ended" and "have you seen it end" are different
   * questions. Kept in session state, the closing reappeared every single time
   * the app was opened for the rest of that day — the day was still closed, and
   * a fresh session had no memory of having shown it.
   */
  closeSeenAt?: number;
}

export type DayHistory = Record<string, DayLog>;

/**
 * How many days are kept.
 *
 * Long enough for the learning layer to have something to say and for a season
 * of transits to be visible against it; short enough that the record stays a
 * file rather than an archive.
 */
export const HISTORY_DAYS = 400;

const emptyDay = (state: GameState): DayLog => ({
  did: {},
  mind: state.mind,
  body: state.body,
  soul: state.soul,
});

/** Note a completed action against today, and where the stats stand after it. */
export function recordAction(
  history: DayHistory | undefined,
  localDate: string,
  family: ContentFamily,
  state: GameState,
): DayHistory {
  const days = history ?? {};
  const today = days[localDate] ?? emptyDay(state);
  return trim({
    ...days,
    [localDate]: {
      ...today,
      did: { ...today.did, [family]: (today.did[family] ?? 0) + 1 },
      mind: state.mind,
      body: state.body,
      soul: state.soul,
    },
  });
}

/**
 * Mark today as closed.
 *
 * Idempotent: closing a day that is already closed keeps the first timestamp,
 * so a second visit to the bedroom does not reopen and re-close it.
 */
export function closeDay(
  history: DayHistory | undefined,
  localDate: string,
  state: GameState,
  now: number,
): DayHistory {
  const days = history ?? {};
  const today = days[localDate] ?? emptyDay(state);
  if (today.closedAt) return days;
  return trim({
    ...days,
    [localDate]: { ...today, mind: state.mind, body: state.body, soul: state.soul, closedAt: now },
  });
}

export function isClosed(history: DayHistory | undefined, localDate: string): boolean {
  return Boolean(history?.[localDate]?.closedAt);
}

/** Add to what the computer has paid out today. */
export function recordEarned(
  history: DayHistory | undefined,
  localDate: string,
  energy: number,
  state: GameState,
): DayHistory {
  const days = history ?? {};
  const today = days[localDate] ?? emptyDay(state);
  return trim({ ...days, [localDate]: { ...today, earned: (today.earned ?? 0) + energy } });
}

export function earnedToday(history: DayHistory | undefined, localDate: string): number {
  return history?.[localDate]?.earned ?? 0;
}

/** Note that the day's closing has been read, so it is shown once and no more. */
export function markCloseSeen(
  history: DayHistory | undefined,
  localDate: string,
  now: number,
): DayHistory {
  const days = history ?? {};
  const today = days[localDate];
  // A day that has not ended has no closing to read, and marking one would
  // swallow the closing when it does arrive.
  if (!today?.closedAt || today.closeSeenAt) return days;
  return { ...days, [localDate]: { ...today, closeSeenAt: now } };
}

/** A day that has ended and has not been looked at yet. */
export function needsClosing(history: DayHistory | undefined, localDate: string): boolean {
  const today = history?.[localDate];
  return Boolean(today?.closedAt && !today.closeSeenAt);
}

/** Everything done today, in one number. */
export function doneToday(history: DayHistory | undefined, localDate: string): number {
  const day = history?.[localDate];
  if (!day) return 0;
  return Object.values(day.did).reduce((sum, count) => sum + (count ?? 0), 0);
}

/** Dates present, oldest first. */
export function datesIn(history: DayHistory | undefined): string[] {
  return Object.keys(history ?? {}).sort();
}

/** Keep the record a file rather than an archive. */
function trim(days: DayHistory): DayHistory {
  const dates = Object.keys(days).sort();
  if (dates.length <= HISTORY_DAYS) return days;
  const keep = dates.slice(dates.length - HISTORY_DAYS);
  return Object.fromEntries(keep.map((date) => [date, days[date]!]));
}
