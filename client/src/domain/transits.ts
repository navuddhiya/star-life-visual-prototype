/**
 * Today's sky, read against your own houses.
 *
 * Whole sign, like everything else here: a house *is* a sign, counted from the
 * rising sign, so a transiting planet's house falls straight out of the sign it
 * is in. No cusps, no birth time beyond the rising sign the player already gave.
 *
 * The prompts are composed rather than written out. Seven bodies times twelve
 * houses is eighty-four sentences to author and keep consistent; a phrase per
 * body and a phrase per house is nineteen, and the joins stay in one place so
 * the voice cannot drift between them.
 */

import type { HouseOrdinal, ZodiacSign } from "../content/types";
import type { JournalEntry } from "../persistence/repository";
import { houseOfSign } from "./chart";
import { bodyByKey, degreeInSign, previousVisits, signAt, TRANSIT_BODIES, type TransitBodyKey, type Visit } from "./ephemeris";
import type { ChartProfile } from "./types";

export interface Transit {
  key: TransitBodyKey;
  label: string;
  sign: ZodiacSign;
  /** Which of the player's houses that sign is. */
  house: HouseOrdinal;
  /** How far through the sign, 0-30. */
  degree: number;
  /** Stable id for storing entries and notes against. */
  id: string;
}

/** What each body is doing when it passes through. */
const BODY_ASKS: Record<TransitBodyKey, string> = {
  moon: "What are you feeling about",
  sun: "Where is your attention going in",
  mercury: "What are you working out about",
  venus: "What are you drawn to in",
  mars: "Where are you pushing in",
  // These two read as weather reports until they name the reader. Every prompt
  // is a question asked *of you*, and a test holds the whole set to it.
  jupiter: "What is opening up for you in",
  saturn: "What is asking for your patience in",
};

/** What each house is about, in the second half of the sentence. */
const HOUSE_FIELD: Record<HouseOrdinal, string> = {
  "1st": "how you come across and what you want to be",
  "2nd": "money, belongings and what you think you are worth",
  "3rd": "conversations, siblings and the everyday back and forth",
  "4th": "home, family and where you come from",
  "5th": "play, romance and what you make for its own sake",
  "6th": "daily work, routine and the body",
  "7th": "the person opposite you, in partnership or in conflict",
  "8th": "what is shared, what is owed, and what is ending",
  "9th": "travel, belief and what is further out than here",
  "10th": "work in public, and what you are known for",
  "11th": "friends, groups and what you are part of",
  "12th": "rest, retreat and what happens out of sight",
};

export function promptFor(transit: Transit): string {
  return `${BODY_ASKS[transit.key]} ${HOUSE_FIELD[transit.house]}?`;
}

export function headlineFor(transit: Transit): string {
  return `${transit.label} in ${transit.sign} — your ${transit.house} house`;
}

/** Everything overhead right now, ordered fastest-moving first. */
export function currentTransits(chart: ChartProfile, when: Date): Transit[] {
  const rising = chart.rising;
  if (!rising || rising.resolution !== "known") return [];

  return TRANSIT_BODIES.map((meta) => {
    const sign = signAt(meta.body, when);
    return {
      key: meta.key,
      label: meta.label,
      sign,
      house: houseOfSign(rising.value as ZodiacSign, sign),
      degree: degreeInSign(meta.body, when),
      // Sign rather than house, so a note keeps meaning if the chart is edited.
      id: `${meta.key}:${sign}`,
    };
  });
}

/**
 * The last few times this same transit ran.
 *
 * The point of the journal: not what today means, but what you wrote down the
 * last three times the same thing was overhead. Slow bodies return fewer, and
 * that is the honest answer rather than a padded table — the last time Saturn
 * was here you may have been a child, and there is only one of those.
 */
export function previousRuns(transit: Transit, before: Date, count = 3): Visit[] {
  return previousVisits(bodyByKey(transit.key).body, transit.sign, before, count);
}

/** A key for a note attached to one past occurrence. */
export function occurrenceKey(transit: Transit, visit: Visit): string {
  return `${transit.id}:${visit.entered.toISOString().slice(0, 10)}`;
}

/**
 * An entry, made from a transit and what was written against it.
 *
 * Built here rather than in the hook so it can be tested, and so everything an
 * entry needs to make sense on its own is decided in one place. It keeps its
 * own headline, prompt, sign and degree: the wording of a prompt may change,
 * and the sky will certainly have moved on, but an entry read back in five
 * years still has to say what it was answering.
 */
export function makeEntry(
  transit: Transit,
  text: string,
  date: string,
  writtenAt: number,
): JournalEntry {
  return {
    // One entry per transit per day; writing again replaces it.
    id: `${date}:${transit.id}`,
    date,
    writtenAt,
    transitId: transit.id,
    headline: headlineFor(transit),
    prompt: promptFor(transit),
    text: text.trim(),
    degree: transit.degree,
    sign: transit.sign,
  };
}

/** "14° Virgo", for placing an entry inside its transit. */
export function describeDegree(entry: { degree?: number; sign?: string }): string | null {
  if (entry.degree === undefined) return null;
  return `${Math.floor(entry.degree)}° ${entry.sign ?? ""}`.trim();
}
