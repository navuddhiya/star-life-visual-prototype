/**
 * What is asking for attention, and where to go for it.
 *
 * The Tamagotchi beep, translated. The original interrupts you; this one only
 * points, because a self-care app that pesters is a worse thing than one that
 * waits. It answers a single question — if you looked at one room right now,
 * which one — and it declines to answer at all when nothing is actually low.
 *
 * Which room serves which stat is not hard-coded. It is measured from the
 * catalog, so it stays true when the content changes: the Kitchen leads on Body
 * because its actions do, not because a table here says so.
 */

import type { ContentAction, ContentFamily } from "../content/types";
import type { GameState } from "./types";

export type Stat = "mind" | "body" | "soul";

/** Nothing under this is worth pointing at. Half is an ordinary day. */
export const LOW_ENOUGH_TO_MENTION = 42;

/** And a room is only worth crossing for if it is clearly the better one. */
const MEANINGFUL_LEAD = 1.15;

export interface Need {
  stat: Stat;
  value: number;
  /** The content family whose actions most serve that stat. */
  family: ContentFamily;
}

/**
 * The stat each family raises most, averaged over everything it can offer.
 *
 * Averaged rather than summed: the Bedroom has 283 actions and the Kitchen 105,
 * and a sum would simply elect whichever room had the most content.
 */
export function familyStrengths(catalog: ContentAction[]): Map<ContentFamily, Record<Stat, number>> {
  const totals = new Map<ContentFamily, { mind: number; body: number; soul: number; n: number }>();

  for (const action of catalog) {
    const entry = totals.get(action.contentFamily) ?? { mind: 0, body: 0, soul: 0, n: 0 };
    entry.mind += action.mindDelta;
    entry.body += action.bodyDelta;
    entry.soul += action.soulDelta;
    entry.n += 1;
    totals.set(action.contentFamily, entry);
  }

  const out = new Map<ContentFamily, Record<Stat, number>>();
  for (const [family, t] of totals) {
    out.set(family, { mind: t.mind / t.n, body: t.body / t.n, soul: t.soul / t.n });
  }
  return out;
}

export function currentNeed(state: GameState, catalog: ContentAction[]): Need | null {
  const stats: Array<[Stat, number]> = [
    ["mind", state.mind],
    ["body", state.body],
    ["soul", state.soul],
  ];
  const [stat, value] = stats.reduce((low, next) => (next[1] < low[1] ? next : low));
  if (value >= LOW_ENOUGH_TO_MENTION) return null;

  const strengths = familyStrengths(catalog);
  let best: ContentFamily | null = null;
  let bestScore = 0;
  let runnerUp = 0;

  for (const [family, per] of strengths) {
    const score = per[stat];
    if (score > bestScore) {
      runnerUp = bestScore;
      bestScore = score;
      best = family;
    } else if (score > runnerUp) {
      runnerUp = score;
    }
  }

  // If two rooms serve it about equally there is no useful direction to give,
  // and a marker pointing at an arbitrary one is worse than no marker.
  if (!best || bestScore < runnerUp * MEANINGFUL_LEAD) return null;
  return { stat, value, family: best };
}

export const NEED_LABEL: Record<Stat, string> = {
  mind: "Mind",
  body: "Body",
  soul: "Soul",
};
