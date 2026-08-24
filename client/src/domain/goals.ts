/**
 * Goals, set against the sky you are actually under.
 *
 * The point is in the constraint: you do not write your own goal from nothing,
 * you *choose one* from what the current transits are asking of your chart. A
 * transit is an energy with more than one outlet — Mars in the sixth can be a
 * week of picking fights about the washing up or it can be the week you finally
 * start the thing — and the list only ever offers the constructive one. That is
 * the whole feature: a positive expression of the energy you are already in.
 *
 * ---
 *
 * Horizons are not a filter, they are astrology.
 *
 * Which bodies can give you a goal depends on how long you are setting it for,
 * because that is how long the transit lasts. The Moon crosses a sign in two
 * and a bit days, so it can only ever suggest something for today. Saturn takes
 * about two and a half years, so it is the one to set a year by. Choosing a
 * horizon therefore teaches the thing the app exists to teach — that the sky
 * moves at seven different speeds and they mean different things.
 *
 * ---
 *
 * The goal texts are composed rather than written out, following the same
 * argument as the journal prompts in `transits.ts`: seven bodies times twelve
 * houses times three phrasings is two hundred and fifty-two sentences to author
 * and keep in one voice. Twenty-one shapes and twelve fields is thirty-three,
 * and the join lives in one place so the voice cannot drift.
 */

import type { HouseOrdinal } from "../content/types";
import type { TransitBodyKey } from "./ephemeris";
import type { Transit } from "./transits";

export type Horizon = "day" | "month" | "year";

export const HORIZONS: Horizon[] = ["day", "month", "year"];

export const HORIZON_LABEL: Record<Horizon, string> = {
  day: "Today",
  month: "This month",
  year: "This year",
};

/**
 * Which bodies are slow enough to set a goal by, at each horizon.
 *
 * Taken from how long each takes to cross a sign, which is exactly how long its
 * transit lasts: the Moon about two days, the Sun and the inner planets about a
 * month, Mars about two, Jupiter about a year, Saturn about two and a half.
 * Setting a year by the Moon would be setting it by weather.
 */
export const HORIZON_BODIES: Record<Horizon, TransitBodyKey[]> = {
  day: ["moon"],
  month: ["sun", "mercury", "venus", "mars"],
  year: ["jupiter", "saturn"],
};

export const HORIZON_NOTE: Record<Horizon, string> = {
  day: "The Moon changes sign every two and a bit days, so it is the only one that can tell you about today.",
  month: "The Sun and the inner planets spend about a month in a sign. Mars takes a little longer.",
  year: "Jupiter spends about a year in a sign and Saturn about two and a half. These are the slow ones.",
};

/**
 * What each body asks you to *do*, as opposed to what it asks you to notice.
 *
 * Three each, so there is a real choice rather than a single decree, and all
 * three are constructive by construction — the destructive expression of a
 * transit is real, and it is not something an app about looking after yourself
 * should be handing anybody as a suggestion.
 */
const BODY_MOVES: Record<TransitBodyKey, string[]> = {
  moon: [
    "Notice what you actually feel about {field}, and say it out loud once.",
    "Do one kind thing for yourself in {field}.",
    "Let one small thing in {field} be enough today.",
  ],
  sun: [
    "Put your name to something in {field}.",
    "Give {field} your best hour rather than your leftover one.",
    "Let yourself be seen doing {field}, rather than only the result.",
  ],
  mercury: [
    "Say the thing you have not said about {field}.",
    "Write down what you actually think about {field}.",
    "Sort out one muddle in {field} and leave it tidy.",
  ],
  venus: [
    "Make {field} a nicer place to be, in one specific way.",
    "Ask for what you are worth in {field}.",
    "Do one thing in {field} purely because you enjoy it.",
  ],
  mars: [
    "Start the thing in {field} you keep circling.",
    "Have the conversation about {field} you have been avoiding.",
    "Push properly on {field} once, then stop.",
  ],
  jupiter: [
    "Take up more room in {field} than feels comfortable.",
    "Teach someone what you know about {field}.",
    "Say yes to the larger version of {field}.",
  ],
  saturn: [
    "Build one thing in {field} that will still be there next year.",
    "Keep one weekly promise to yourself about {field}.",
    "Cut what does not hold in {field}, and do not replace it.",
  ],
};

/**
 * The house, as something a goal can be *about*.
 *
 * Shorter than the journal's version of the same twelve, because a prompt ends
 * a question and this has to sit mid-sentence.
 */
const HOUSE_FIELD: Record<HouseOrdinal, string> = {
  "1st": "how you show up",
  "2nd": "money and what you think you are worth",
  "3rd": "your everyday conversations",
  "4th": "home and where you come from",
  "5th": "play and what you make for its own sake",
  "6th": "your routine and your body",
  "7th": "the person opposite you",
  "8th": "what you share and what is ending",
  "9th": "belief, study and what is further out",
  "10th": "your work in public",
  "11th": "your friends and the groups you are part of",
  "12th": "rest and what you keep out of sight",
};

export interface Suggestion {
  /** Stable within a transit, so the same offer keeps the same identity. */
  id: string;
  text: string;
  /** The transit that produced it, kept so a goal reads back years later. */
  transitId: string;
  headline: string;
  body: TransitBodyKey;
  house: HouseOrdinal;
}

/**
 * What today's sky will let you set, at this horizon.
 *
 * Only the bodies slow enough to still be there when the goal is due, so a
 * yearly goal is never suggested by something that will have moved on by the
 * weekend.
 */
export function suggestionsFor(transits: Transit[], horizon: Horizon): Suggestion[] {
  const allowed = new Set(HORIZON_BODIES[horizon]);
  return transits
    .filter((transit) => allowed.has(transit.key))
    .flatMap((transit) =>
      BODY_MOVES[transit.key].map((shape, index) => ({
        id: `${transit.id}:${index}`,
        text: shape.replace("{field}", HOUSE_FIELD[transit.house]),
        transitId: transit.id,
        headline: `${transit.label} in ${transit.sign} — your ${transit.house} house`,
        body: transit.key,
        house: transit.house,
      })),
    );
}

// --- The goals themselves ---------------------------------------------------

export interface Goal {
  id: string;
  text: string;
  horizon: Horizon;
  /** Which transit suggested it. */
  transitId: string;
  /**
   * How that transit read when the goal was set.
   *
   * Kept on the goal for the same reason a journal entry keeps its prompt: the
   * sky will have moved on, and a goal read back next year still has to say
   * what it was an answer to.
   */
  headline: string;
  /** Local dates: when it was set, and the last day it counts for. */
  setOn: string;
  dueBy: string;
  completedAt?: number;
  /** Written when it is done, not before. */
  note?: string;
  /**
   * Kept off the friends feed.
   *
   * The feed is not built yet; this is. A privacy switch retrofitted after
   * people have written things under the old assumption is not a privacy
   * switch, so it exists from the first note.
   */
  notePrivate?: boolean;
}

/** The last local date a goal at this horizon still counts for. */
export function dueDateFor(horizon: Horizon, localDate: string): string {
  const [year, month] = localDate.split("-").map(Number) as [number, number, number];
  if (horizon === "day") return localDate;
  if (horizon === "year") return `${year}-12-31`;
  // Day zero of the next month is the last day of this one, and it handles
  // February in a leap year without a table.
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
}

export function makeGoal(
  suggestion: Suggestion,
  horizon: Horizon,
  localDate: string,
  now: number,
): Goal {
  return {
    id: `g-${now.toString(36)}-${suggestion.id}`,
    text: suggestion.text,
    horizon,
    transitId: suggestion.transitId,
    headline: suggestion.headline,
    setOn: localDate,
    dueBy: dueDateFor(horizon, localDate),
  };
}

export const isDone = (goal: Goal): boolean => goal.completedAt !== undefined;

/** Past its date and never done. Not a failure — just no longer this month's. */
export function isLapsed(goal: Goal, localDate: string): boolean {
  return !isDone(goal) && goal.dueBy < localDate;
}

export function isOpen(goal: Goal, localDate: string): boolean {
  return !isDone(goal) && !isLapsed(goal, localDate);
}

/**
 * Open first and soonest-due first, then everything else newest first.
 *
 * What is still live is the only part that is actionable, so it goes on top
 * whatever order it was set in.
 */
export function sortGoals(goals: Goal[], localDate: string): Goal[] {
  const rank = (goal: Goal) => (isOpen(goal, localDate) ? 0 : isDone(goal) ? 1 : 2);
  return [...goals].sort((a, b) => {
    const byRank = rank(a) - rank(b);
    if (byRank !== 0) return byRank;
    if (rank(a) === 0) return a.dueBy.localeCompare(b.dueBy);
    return (b.completedAt ?? 0) - (a.completedAt ?? 0) || b.setOn.localeCompare(a.setOn);
  });
}

/** How a set of goals is going, said without praising or scolding. */
export function describeGoals(goals: Goal[], localDate: string): string {
  if (goals.length === 0) return "Nothing set yet.";
  const open = goals.filter((goal) => isOpen(goal, localDate)).length;
  const done = goals.filter(isDone).length;
  if (open === 0 && done === 0) return "Nothing still running.";
  if (open === 0) return `${done} done, nothing still running.`;
  return `${open} still running${done > 0 ? `, ${done} done` : ""}.`;
}
