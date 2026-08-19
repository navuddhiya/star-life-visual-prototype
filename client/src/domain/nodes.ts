/**
 * The lunar nodes, and what they have to do with your day.
 *
 * The rail at the bottom of the screen has always been labelled Ketu and Rahu
 * and has never had anything to do with either. It was `(mind + body + soul)/3`
 * minus a penalty for being away — a mood average wearing astrological
 * labels, which is the sort of thing this app exists not to do.
 *
 * The nodes are an axis worth having. Rahu, the north node, is the pull
 * towards what you have not done before; Ketu, the south, is the retreat into
 * what you already know how to do. Neither is the good one. A day spent
 * entirely at Ketu is a day of rest and a day spent entirely at Rahu is
 * exhausting, and the useful thing is knowing which one you have been having.
 *
 * So the rail is driven by what you actually did. Every action belongs to a
 * placement, every placement falls in a house, and how far that house sits
 * from the house holding Ketu is how far the action pulls.
 */

import { HOUSE_ORDINALS, type HouseOrdinal, type ZodiacSign } from "../content/types";
import type { ContentAction } from "../content/types";
import { houseOfSign, signIndex } from "./chart";
import { clamp } from "./state";
import { ZODIAC_SIGNS } from "../content/types";

/** The nodes are always opposite each other. */
export function southNodeOf(northNode: ZodiacSign): ZodiacSign {
  return ZODIAC_SIGNS[(signIndex(northNode) + 6) % 12]!;
}

export interface NodalAxis {
  /** Where you are being pulled towards. */
  rahuSign: ZodiacSign;
  rahuHouse: HouseOrdinal;
  /** Where you fall back to. */
  ketuSign: ZodiacSign;
  ketuHouse: HouseOrdinal;
}

export function nodalAxis(rising: ZodiacSign, northNode: ZodiacSign): NodalAxis {
  const ketuSign = southNodeOf(northNode);
  return {
    rahuSign: northNode,
    rahuHouse: houseOfSign(rising, northNode),
    ketuSign,
    ketuHouse: houseOfSign(rising, ketuSign),
  };
}

/**
 * Which house a placement falls in.
 *
 * Three shapes, because the content encodes it three ways. A `*_house`
 * category carries the house in its value. A `Nth_house_ruler` or
 * `Nth_house_sign` category carries it in its *name* — the value is the sign
 * that house holds, per the product owner's ruling that "6th House Ruler
 * Aries" means the sixth house is Aries. Everything else is a planet in a
 * sign, and the house follows from the rising sign.
 */
const NAMED_HOUSE: Record<string, HouseOrdinal> = {
  first: "1st",
  second: "2nd",
  third: "3rd",
  fourth: "4th",
  fifth: "5th",
  sixth: "6th",
  seventh: "7th",
  eighth: "8th",
  ninth: "9th",
  tenth: "10th",
  eleventh: "11th",
  twelfth: "12th",
};

export function houseOfPlacement(
  category: string,
  value: string,
  rising: ZodiacSign,
): HouseOrdinal | null {
  if (category.endsWith("_house")) {
    return HOUSE_ORDINALS.includes(value as HouseOrdinal) ? (value as HouseOrdinal) : null;
  }

  const named = NAMED_HOUSE[category.split("_")[0] ?? ""];
  if (named && (category.includes("_house_ruler") || category.includes("_house_sign"))) return named;

  return ZODIAC_SIGNS.includes(value as ZodiacSign) ? houseOfSign(rising, value as ZodiacSign) : null;
}

/** Steps between two houses the short way round the wheel, 0 to 6. */
function houseDistance(a: HouseOrdinal, b: HouseOrdinal): number {
  const gap = Math.abs(HOUSE_ORDINALS.indexOf(a) - HOUSE_ORDINALS.indexOf(b));
  return Math.min(gap, 12 - gap);
}

/**
 * How far an action pulls, from -1 at Ketu to +1 at Rahu.
 *
 * The nodes are opposite, so the distance from Ketu runs 0 to 6 and maps
 * cleanly across the whole axis. An action in a house square to both sits at
 * zero, which is right: it is neither a stretch nor a retreat.
 */
export function nodalPull(action: ContentAction, rising: ZodiacSign, axis: NodalAxis): number {
  const house = houseOfPlacement(action.placementCategory, action.placementValue, rising);
  if (!house) return 0;
  return (houseDistance(house, axis.ketuHouse) / 6) * 2 - 1;
}

/** How far one action can move the rail. Six or seven of them cross it. */
export const NODAL_STEP = 15;

/** Back towards the middle over a day, so the rail reads as recent. */
export const NODAL_SETTLE_PER_24H = 0.55;

export function applyNodalPull(current: number, pull: number): number {
  return clamp(current + pull * NODAL_STEP, -100, 100);
}

/**
 * Ease towards the middle with time.
 *
 * Not towards Ketu, though a case could be made that doing nothing is itself
 * a retreat into the familiar. The rail is a description of the last few days
 * and not a judgement on them, and one that drifted towards "you have been
 * resting" whenever the app was closed would be making one.
 */
export function settleNodal(current: number, elapsedHours: number): number {
  const settled = current * Math.max(0, 1 - (NODAL_SETTLE_PER_24H * elapsedHours) / 24);
  return Math.abs(settled) < 0.5 ? 0 : settled;
}

export type NodalBand = "ketu" | "ketu_leaning" | "even" | "rahu_leaning" | "rahu";

export function nodalBand(value: number): NodalBand {
  if (value <= -55) return "ketu";
  if (value <= -18) return "ketu_leaning";
  if (value < 18) return "even";
  if (value < 55) return "rahu_leaning";
  return "rahu";
}

/** What the rail is telling you. Descriptive, never a verdict. */
export const NODAL_READING: Record<NodalBand, string> = {
  ketu: "Deep in what you already know",
  ketu_leaning: "Mostly on familiar ground",
  even: "Even between the two",
  rahu_leaning: "Mostly reaching for something new",
  rahu: "Far out past what you know",
};
