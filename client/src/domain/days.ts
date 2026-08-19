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
  /** Set when the day was closed, so it closes once. */
  closedAt?: number;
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
