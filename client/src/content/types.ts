/**
 * The canonical action shape.
 *
 * `PHASE_1_REQUIREMENTS.md` ("Content contract") specifies these fields. The
 * three authoring CSVs have different column layouts; the importer normalises
 * all of them to this one shape so the engine never sees a CSV quirk.
 */

export const ZODIAC_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export const HOUSE_ORDINALS = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
  "11th",
  "12th",
] as const;

export type HouseOrdinal = (typeof HOUSE_ORDINALS)[number];

export type ContentFamily = "manifestation" | "eating" | "bedroom";

/** Bedroom actions are filtered by this rather than by column position (FR-13). */
export type ActivityType = "awake" | "sleep" | "wake";

/** Energy costs are a closed set per the mechanics document. */
export const VALID_ENERGY_COSTS = [4, 6, 8] as const;

/** Stat deltas are authored within this range; anything outside is a data error. */
export const MIN_STAT_DELTA = -25;
export const MAX_STAT_DELTA = 25;

export interface ContentAction {
  /** Stable identity: `${family}:${placementCategory}:${placementValue}:${variationId}`. */
  id: string;
  contentFamily: ContentFamily;
  /** e.g. `rising`, `jupiter_house`, `moon_sign`. */
  placementCategory: string;
  /** A sign name, or a house ordinal for house-based categories. */
  placementValue: string;
  /** 1, 2 or 3 — which of the authored variations this is. */
  variationId: number;
  title: string;
  stationId: string;
  animationId: string;
  energyCost: number;
  mindDelta: number;
  bodyDelta: number;
  soulDelta: number;
  why: string;
  /** Kitchen only: the countertop element this action activates. */
  customElement?: string;
  /** Bedroom only. */
  activityType?: ActivityType;
  /** Bedroom only: contribution to the room's neatness band. */
  neatnessDelta?: number;
}

export interface ContentIssue {
  severity: "error" | "warning";
  family: ContentFamily;
  /** 1-based row number in the source CSV, excluding the header. */
  sourceRow: number;
  placement: string;
  field: string;
  message: string;
}

export interface ContentCatalog {
  actions: ContentAction[];
  issues: ContentIssue[];
}

/** Count words the way the 3–4 word rule means it. */
export function wordCount(title: string): number {
  return title.trim().split(/\s+/).filter(Boolean).length;
}
