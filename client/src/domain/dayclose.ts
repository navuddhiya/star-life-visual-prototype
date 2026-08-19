/**
 * The end of a day.
 *
 * Days had no shape. Energy regenerated on a two-hour clock, stats decayed on a
 * twenty-four-hour one, and neither of those is an ending — there was no moment
 * where today stopped being today, so there was nothing to look back at and
 * nothing to look forward from. A Tamagotchi has bedtime; that is most of why
 * it feels like a thing you keep rather than a thing you check.
 *
 * So the day closes when she goes to bed, and closing it says three things:
 * what you did, where the three readings ended up, and what the sky is doing
 * next. No score. AGENTS.md rules out scoring and it would be the wrong shape
 * anyway — the point of a closing is that it is over, not that it was graded.
 */

import type { ContentFamily } from "../content/types";
import type { DayLog } from "./days";
import type { Observation } from "./learning";
import type { SkyEvent } from "./sky";

export const FAMILY_ROOM: Record<ContentFamily, string> = {
  manifestation: "the hobby",
  eating: "the kitchen",
  bedroom: "the bedroom",
};

export interface DayClose {
  date: string;
  /** What was done, biggest first, already worded. */
  did: Array<{ family: ContentFamily; count: number; line: string }>;
  total: number;
  mind: number;
  body: number;
  soul: number;
  /** Which reading came out highest, for the one line that names a day. */
  strongest: "mind" | "body" | "soul";
  /** How the day reads, in a sentence. Never a grade. */
  summary: string;
  /** Something true about tomorrow, if the sky has anything to say. */
  ahead: string | null;
  /** At most one pattern from the whole record. */
  learned: Observation | null;
}

const STAT_WORD = { mind: "Mind", body: "Body", soul: "Soul" } as const;

/**
 * How a day reads.
 *
 * Bands rather than a number, and the words avoid both praise and reproach: a
 * quiet day is a quiet day, not a failure, and AGENTS.md is explicit that there
 * is nothing to win here.
 */
function summarise(total: number): string {
  if (total === 0) return "A day you left alone. That is allowed, and it is not nothing.";
  if (total === 1) return "One thing, done. Days like this still count as days.";
  if (total <= 3) return "A steady sort of day.";
  if (total <= 6) return "A full day.";
  return "A lot, for one day. Tomorrow can be quieter.";
}

export function closeOf(
  date: string,
  day: DayLog,
  sky: SkyEvent | null,
  learned: Observation | null,
): DayClose {
  const did = (Object.entries(day.did) as Array<[ContentFamily, number]>)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([family, count]) => ({
      family,
      count,
      line: `${count} in ${FAMILY_ROOM[family]}`,
    }));

  const total = did.reduce((sum, entry) => sum + entry.count, 0);
  const readings = [
    ["mind", day.mind],
    ["body", day.body],
    ["soul", day.soul],
  ] as const;
  const strongest = [...readings].sort((a, b) => b[1] - a[1])[0]![0];

  return {
    date,
    did,
    total,
    mind: Math.round(day.mind),
    body: Math.round(day.body),
    soul: Math.round(day.soul),
    strongest,
    summary: summarise(total),
    ahead: sky ? `${sky.headline}. ${STAT_WORD[sky.touches]} things may land differently.` : null,
    learned,
  };
}
