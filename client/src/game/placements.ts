/**
 * Turning a content category into something a player can read and learn from.
 *
 * BRAND.md: chart notation over emoji where the audience can read it, but
 * "always with the word alongside — a marker that requires prior knowledge
 * teaches nobody". So every placement carries glyph, word and plain detail,
 * and the glyph is never shown on its own.
 *
 * Houses are numbered rather than glyphed: there is no conventional glyph for
 * "the 6th house", and inventing one would teach the wrong thing.
 */

export interface Placement {
  /** Chart notation, or a house number. Never displayed alone. */
  glyph: string;
  /** The word beside the glyph, e.g. VENUS. */
  word: string;
  /** Plain-language completion, e.g. "in Taurus" or "is Capricorn". */
  detail: string;
}

const PLANET_GLYPHS: Record<string, [glyph: string, word: string]> = {
  rising: ["AC", "RISING"],
  rising_sign: ["AC", "RISING"],
  moon_sign: ["☽", "MOON"],
  mercury_sign: ["☿", "MERCURY"],
  venus_sign: ["♀", "VENUS"],
  mars_sign: ["♂", "MARS"],
  mars_placement: ["♂", "MARS"],
  jupiter_sign: ["♃", "JUPITER"],
  saturn_placement: ["♄", "SATURN"],
  neptune_placement: ["♆", "NEPTUNE"],
};

/** A planet placed by house rather than by sign. */
const PLANET_HOUSES: Record<string, [glyph: string, word: string]> = {
  venus_house: ["♀", "VENUS"],
  jupiter_house: ["♃", "JUPITER"],
};

const HOUSE_NUMBER: Record<string, string> = {
  second_house_ruler: "2",
  second_house_sign: "2",
  fourth_house_sign: "4",
  sixth_house_ruler: "6",
  eighth_house_ruler: "8",
  twelfth_house_ruler: "12",
};

const ORDINAL: Record<string, string> = {
  "2": "2nd",
  "4": "4th",
  "6": "6th",
  "8": "8th",
  "12": "12th",
};

export function describePlacement(category: string, value: string): Placement {
  const planet = PLANET_GLYPHS[category];
  if (planet) return { glyph: planet[0], word: planet[1], detail: `in ${value}` };

  const byHouse = PLANET_HOUSES[category];
  if (byHouse) return { glyph: byHouse[0], word: byHouse[1], detail: `in your ${value} house` };

  const house = HOUSE_NUMBER[category];
  if (house) {
    return { glyph: house, word: `${ORDINAL[house]} HOUSE`, detail: `is ${value}` };
  }

  // Anything unmapped still reads as words rather than failing silently.
  return { glyph: "•", word: category.replace(/_/g, " ").toUpperCase(), detail: value };
}

/** One line naming the system, shown once during onboarding. */
export const SYSTEM_NOTE = "Tropical zodiac, whole sign houses.";
