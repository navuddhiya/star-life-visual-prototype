/**
 * What your own days have already told you.
 *
 * The app spends a lot of words explaining why an action suits your chart. This
 * is the other half of that argument and the more convincing one: not "Mars in
 * the sixth suggests this", but "your Body reading is eight points higher on
 * the days you cook". One is doctrine and the other is your own record, and the
 * second is the thing that makes the first worth believing.
 *
 * The rules it plays by:
 *
 *   - It only speaks when it has grounds. Six days of history, at least two
 *     days on each side of the comparison, and a gap worth mentioning.
 *   - It says one thing. A list of nine correlations is a dashboard, and a
 *     dashboard is exactly what an anti-gamified app should not become.
 *   - It never prescribes. "Your Body is highest on days you cook" is an
 *     observation; "so cook more" would be a quest, and AGENTS.md rules those
 *     out.
 *   - It is honest about being weak evidence. Nine days is nine days.
 */

import type { ContentFamily } from "../content/types";
import type { DayHistory } from "./days";

export type Stat = "mind" | "body" | "soul";

export const STATS: Stat[] = ["mind", "body", "soul"];

export const STAT_LABEL: Record<Stat, string> = {
  mind: "Mind",
  body: "Body",
  soul: "Soul",
};

/** What each room's family is, said the way a person would say it. */
export const FAMILY_DOING: Record<ContentFamily, string> = {
  manifestation: "you spend time on the hobby",
  eating: "you cook",
  bedroom: "you look after the bedroom",
};

/** How much history before it is allowed an opinion at all. */
export const MIN_DAYS = 6;
/** How many days each side of a comparison. */
export const MIN_EACH_SIDE = 2;
/** How big a gap is worth saying out loud. */
export const MIN_GAP = 5;

export interface Observation {
  family: ContentFamily;
  stat: Stat;
  /** The average on days that family was touched, and on days it was not. */
  withAverage: number;
  withoutAverage: number;
  gap: number;
  withDays: number;
  withoutDays: number;
  /** The whole thing, as one sentence. */
  sentence: string;
}

const round = (n: number) => Math.round(n * 10) / 10;

/**
 * The strongest single pattern in the record, or nothing.
 *
 * Every family against every stat, split into the days it happened and the days
 * it did not, and the widest honest gap wins. Ties are broken by how much
 * evidence sits behind each, so a pattern seen over twenty days beats the same
 * gap seen over four.
 */
export function observe(history: DayHistory | undefined): Observation | null {
  const days = Object.values(history ?? {});
  if (days.length < MIN_DAYS) return null;

  const families = Object.keys(FAMILY_DOING) as ContentFamily[];
  let best: Observation | null = null;

  for (const family of families) {
    const withIt = days.filter((day) => (day.did[family] ?? 0) > 0);
    const without = days.filter((day) => (day.did[family] ?? 0) === 0);
    if (withIt.length < MIN_EACH_SIDE || without.length < MIN_EACH_SIDE) continue;

    for (const stat of STATS) {
      const a = withIt.reduce((sum, day) => sum + day[stat], 0) / withIt.length;
      const b = without.reduce((sum, day) => sum + day[stat], 0) / without.length;
      const gap = a - b;
      if (gap < MIN_GAP) continue;

      const evidence = Math.min(withIt.length, without.length);
      const bestEvidence = best ? Math.min(best.withDays, best.withoutDays) : 0;
      if (best && (gap < best.gap || (gap === best.gap && evidence <= bestEvidence))) continue;

      best = {
        family,
        stat,
        withAverage: round(a),
        withoutAverage: round(b),
        gap: round(gap),
        withDays: withIt.length,
        withoutDays: without.length,
        sentence:
          `Your ${STAT_LABEL[stat]} sits about ${Math.round(gap)} points higher on days ` +
          `${FAMILY_DOING[family]}.`,
      };
    }
  }

  return best;
}

/**
 * How much to trust it, said plainly rather than as a p-value.
 *
 * The app is not going to claim significance from nine days of a self-reported
 * game, and pretending otherwise would be the dishonest kind of gamification.
 */
export function confidence(observation: Observation): string {
  const days = observation.withDays + observation.withoutDays;
  if (days >= 40) return `Across ${days} days, so it is a real habit rather than a good week.`;
  if (days >= 14) return `Across ${days} days. Worth noticing, not yet worth planning around.`;
  return `Only ${days} days so far, so treat it as a hunch.`;
}
