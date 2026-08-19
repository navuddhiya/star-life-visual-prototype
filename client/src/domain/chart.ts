/**
 * Chart resolution — whole sign, tropical.
 *
 * Every house-based category is the *sign occupying that house*, counted from
 * the ascendant. The datasets label some of them "Nth House Ruler", but that
 * wording means the same thing: "2nd House Ruler Capricorn" means the 2nd house
 * is Capricorn. It does not mean "the ruler of the 2nd house is in Capricorn" —
 * looking up rulers and their placements is a layer this product deliberately
 * does not model (product owner, 2026-08-05).
 *
 * In whole sign there are no house cusps: each house is exactly one sign, so
 * house position is arithmetic on sign indices and nothing else.
 */

import { HOUSE_ORDINALS, ZODIAC_SIGNS, type HouseOrdinal, type ZodiacSign } from "../content/types";
import type { ChartProfile } from "./types";

/** Everything Phase 1 needs from a birth chart. */
export interface ChartInput {
  rising: ZodiacSign;
  moon: ZodiacSign;
  mercury: ZodiacSign;
  venus: ZodiacSign;
  mars: ZodiacSign;
  jupiter: ZodiacSign;
  saturn: ZodiacSign;
  neptune: ZodiacSign;
  /**
   * The north node, Rahu.
   *
   * Optional because records written before the nodal rail existed do not have
   * it, and the rail simply stays quiet rather than guessing. Ketu is always
   * the opposite sign, so one field gives both.
   */
  northNode?: ZodiacSign;
}

export function signIndex(sign: ZodiacSign): number {
  return ZODIAC_SIGNS.indexOf(sign);
}

/** The sign occupying house `n` (1-12), counted from the ascendant. */
export function houseSign(rising: ZodiacSign, n: number): ZodiacSign {
  return ZODIAC_SIGNS[(signIndex(rising) + n - 1) % 12]!;
}

/** Which house a planet falls in, given its sign. */
export function houseOfSign(rising: ZodiacSign, sign: ZodiacSign): HouseOrdinal {
  const offset = (signIndex(sign) - signIndex(rising) + 12) % 12;
  return HOUSE_ORDINALS[offset]!;
}

/**
 * Expand a chart into the category map the content catalog is keyed by.
 *
 * Categories shared across rooms (`venus_sign`, `moon_sign`,
 * `sixth_house_ruler`) resolve once and serve every family.
 */
export function resolveChart(input: ChartInput): ChartProfile {
  const known = (value: string) => ({ resolution: "known" as const, value });
  const house = (n: number) => known(houseSign(input.rising, n));

  return {
    // Manifestation
    rising: known(input.rising),
    jupiter_sign: known(input.jupiter),
    jupiter_house: known(houseOfSign(input.rising, input.jupiter)),
    venus_house: known(houseOfSign(input.rising, input.venus)),
    second_house_ruler: house(2),

    // Eating
    moon_sign: known(input.moon),
    venus_sign: known(input.venus),
    mars_sign: known(input.mars),
    second_house_sign: house(2),
    fourth_house_sign: house(4),
    sixth_house_ruler: house(6),

    // Bedroom
    rising_sign: known(input.rising),
    mercury_sign: known(input.mercury),
    saturn_placement: known(input.saturn),
    neptune_placement: known(input.neptune),
    mars_placement: known(input.mars),
    eighth_house_ruler: house(8),
    twelfth_house_ruler: house(12),
  };
}

/** Navu's own chart — the development and playtest fixture. */
export const FIXTURE_CHART: ChartInput = {
  rising: "Sagittarius",
  moon: "Libra",
  mercury: "Cancer",
  venus: "Taurus",
  mars: "Virgo",
  jupiter: "Libra",
  saturn: "Pisces",
  neptune: "Capricorn",
};
