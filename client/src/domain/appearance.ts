/**
 * What you look like, before you change it.
 *
 * Traditional astrology has a real doctrine here — Ptolemy's Tetrabiblos III,
 * Lilly's Christian Astrology, Al-Biruni — and it works in three layers, which
 * is how this is built rather than as a hundred and forty-four hand-written
 * combinations:
 *
 *   1. The rising sign gives the form: stature, build, the shape of the face.
 *   2. The ruler of that sign gives its own signature on top — Saturn dries and
 *      lengthens, Jupiter fills out, Venus softens, Mars sharpens.
 *   3. The sign that ruler sits in adds the temperament of its element.
 *
 * Three small tables instead of a hundred and forty-four, and each layer can be
 * read and argued with on its own.
 *
 * ---
 *
 * Colouring is deliberately not derived. The classical sources do describe
 * complexion, but they were describing the people in front of them in the
 * second-century Mediterranean and seventeenth-century London, and turning
 * "Aries rising is ruddy" into a rule that assigns skin colour by birth chart
 * would be both wrong and worse than wrong. What survives the translation is
 * structure — height, build, the length of a face, how sharp its features are —
 * and that is all this derives. Skin and hair colour belong to the player, and
 * the mirror is where they say so.
 */

import { OPENING_STYLE, stylesFor } from "../scene/hair";
import { signIndex, type ChartInput } from "./chart";
import { clamp } from "./state";
import type { ZodiacSign } from "../content/types";

/**
 * How the figure is built.
 *
 * Asked, never derived. A birth chart does not know anyone's gender, and any
 * rule that claimed to would be inventing one. It sets the silhouette — the
 * ratio of shoulder to hip — and which cut of each outfit is drawn.
 */
export const PRESENTATIONS = ["feminine", "neutral", "masculine"] as const;
export type Presentation = (typeof PRESENTATIONS)[number];

/**
 * The four cuts, which are Venus's four elements wearing clothes.
 *
 * Venus is the significator of taste, so the cut follows the element she sits
 * in: fire wants the striking uncomplicated thing, earth wants weight and
 * layers, air wants structure and detail, water wants something that moves.
 * Every presentation has all four; they are drawn differently for each.
 */
export const OUTFIT_CUTS = ["simple", "layered", "structured", "flowing"] as const;
export type OutfitCut = (typeof OUTFIT_CUTS)[number];

const CUT_BY_ELEMENT: Record<string, OutfitCut> = {
  fire: "simple",
  earth: "layered",
  air: "structured",
  water: "flowing",
};

export interface Appearance {
  /** 0 short, 1 tall. */
  height: number;
  /** 0 slight, 1 solid. */
  build: number;
  /** 0 round face, 1 long face. */
  faceLength: number;
  /** 0 soft features, 1 sharp. */
  features: number;
  /**
   * Which haircut, by id from `scene/hair`.
   *
   * The only hair control there is. Length and texture used to be separate
   * sliders, which meant no combination of them was a haircut anybody would
   * ask for — see the note at the top of `scene/hair.ts`.
   */
  hairStyle: string;
  /** Indices into the ladders in `scene/palette`. The player's own choice. */
  skinTone: number;
  hairColour: number;
  eyeColour: number;
  /** Asked at the start, never derived. */
  presentation: Presentation;
  /** Which of the four, defaulting to whatever Venus suggests. */
  outfitCut: OutfitCut;
  outfitMain: number;
  outfitAccent: number;
}

/** The parts of `Appearance` the chart actually decides. */
export type DerivedAppearance = Omit<
  Appearance,
  | "skinTone"
  | "hairColour"
  | "eyeColour"
  | "presentation"
  | "outfitMain"
  | "outfitAccent"
  | "hairStyle"
>;

/** Traditional rulerships. No modern rulers: Uranus, Neptune and Pluto sit out. */
export const TRADITIONAL_RULER: Record<ZodiacSign, RulerKey> = {
  Aries: "mars",
  Taurus: "venus",
  Gemini: "mercury",
  Cancer: "moon",
  Leo: "sun",
  Virgo: "mercury",
  Libra: "venus",
  Scorpio: "mars",
  Sagittarius: "jupiter",
  Capricorn: "saturn",
  Aquarius: "saturn",
  Pisces: "jupiter",
};

export type RulerKey = "sun" | "moon" | "mercury" | "venus" | "mars" | "jupiter" | "saturn";

/**
 * The rising sign's own form.
 *
 * Read off the classical descriptions: Gemini "tall and upright", Capricorn
 * "lean and dry, narrow chin", Pisces "short and fleshy, soft", Taurus "short,
 * thick neck, full lips, dark curling hair", and so on.
 */
type RisingForm = Omit<DerivedAppearance, "outfitCut">;

const RISING_FORM: Record<ZodiacSign, RisingForm> = {
  Aries: { height: 0.55, build: 0.38, faceLength: 0.68, features: 0.85 },
  Taurus: { height: 0.34, build: 0.74, faceLength: 0.26, features: 0.28 },
  Gemini: { height: 0.78, build: 0.3, faceLength: 0.6, features: 0.58 },
  Cancer: { height: 0.3, build: 0.6, faceLength: 0.2, features: 0.22 },
  Leo: { height: 0.72, build: 0.68, faceLength: 0.44, features: 0.55 },
  Virgo: { height: 0.5, build: 0.33, faceLength: 0.56, features: 0.64 },
  Libra: { height: 0.74, build: 0.44, faceLength: 0.34, features: 0.32 },
  Scorpio: { height: 0.46, build: 0.72, faceLength: 0.4, features: 0.78 },
  Sagittarius: { height: 0.82, build: 0.54, faceLength: 0.64, features: 0.48 },
  Capricorn: { height: 0.36, build: 0.3, faceLength: 0.76, features: 0.8 },
  Aquarius: { height: 0.6, build: 0.54, faceLength: 0.46, features: 0.42 },
  Pisces: { height: 0.38, build: 0.62, faceLength: 0.22, features: 0.18 },
};

/** What the ruling planet does to that form, wherever it happens to be. */
const RULER_SIGNATURE: Record<RulerKey, Partial<RisingForm>> = {
  sun: { height: 0.05, build: 0.06, features: 0.04 },
  moon: { build: 0.08, faceLength: -0.12, features: -0.12 },
  mercury: { height: 0.06, build: -0.09, features: 0.08 },
  venus: { build: 0.04, faceLength: -0.1, features: -0.16 },
  mars: { build: 0.09, features: 0.18 },
  jupiter: { height: 0.08, build: 0.15, faceLength: 0.04 },
  saturn: { height: -0.06, build: -0.15, faceLength: 0.13, features: 0.12 },
};

/** And the temperament of the element the ruler is sitting in. */
const ELEMENT_TEMPER: Record<string, Partial<RisingForm>> = {
  fire: { height: 0.06, build: -0.04, features: 0.08 },
  earth: { height: -0.06, build: 0.11, features: -0.02 },
  air: { height: 0.11, build: -0.07, faceLength: 0.04 },
  water: { build: 0.07, faceLength: -0.06, features: -0.09 },
};

const ELEMENTS = ["fire", "earth", "air", "water"] as const;

export function elementOf(sign: ZodiacSign): (typeof ELEMENTS)[number] {
  return ELEMENTS[signIndex(sign) % 4]!;
}

/**
 * The chart's own suggestion.
 *
 * `rulerSign` is where the ruler of the rising sign actually sits. Leo rising
 * is ruled by the Sun, which this app's chart model does not collect — it asks
 * for a rising sign and seven planets, and the Sun is not among them — so Leo
 * falls back to reading its ruler as being in Leo. The same fallback covers any
 * placement the player has not filled in. It produces an undiluted version of
 * the rising sign, which is the right answer when there is nothing to dilute it
 * with.
 *
 * Hair is no longer among what it decides. The chart shapes the body; the
 * haircut is chosen, from a list that depends on how the figure is built.
 */
export function deriveAppearance(
  rising: ZodiacSign,
  rulerSign: ZodiacSign | null,
  venusSign?: ZodiacSign | null,
  presentation: Presentation = "neutral",
): DerivedAppearance {
  const base = RISING_FORM[rising];
  const where = rulerSign ?? rising;
  const ruler = RULER_SIGNATURE[TRADITIONAL_RULER[rising]];
  const temper = ELEMENT_TEMPER[elementOf(where)]!;

  void presentation;
  const blend = (key: keyof RisingForm) =>
    clamp(base[key] + (ruler[key] ?? 0) + (temper[key] ?? 0), 0, 1);

  return {
    height: blend("height"),
    build: blend("build"),
    faceLength: blend("faceLength"),
    features: blend("features"),
    // Venus dresses her. With no Venus placement the rising sign stands in,
    // which is the same fallback the rest of the derivation uses.
    outfitCut: CUT_BY_ELEMENT[elementOf(venusSign ?? rising)]!,
  };
}

/**
 * Where the ruler of the rising sign actually sits.
 *
 * Null when the chart cannot say. That is not an edge case: Leo rising is ruled
 * by the Sun, and this app asks for a rising sign and seven planets with the
 * Sun not among them, so every Leo ascendant lands here. `deriveAppearance`
 * reads null as "no second opinion" and gives back the undiluted sign.
 */
export function rulerSignOf(chart: ChartInput): ZodiacSign | null {
  const ruler = TRADITIONAL_RULER[chart.rising];
  if (ruler === "sun") return null;
  return chart[ruler] ?? null;
}

/**
 * Everything the chart has no business deciding.
 *
 * Colouring, for the reason at the top of this file. Presentation, because a
 * birth chart does not know anyone's gender and a rule that claimed to would
 * be inventing one — it is asked during setup. And the outfit's colours, which
 * are taste rather than fate; only its cut comes from Venus.
 */
export const DEFAULT_CHOICES = {
  skinTone: 3,
  hairColour: 0,
  eyeColour: 0,
  presentation: "feminine" as Presentation,
  outfitMain: 2,
  outfitAccent: 5,
};

/** A full appearance: the chart's suggestion, with anything the player changed. */
export function appearanceFor(
  chart: ChartInput,
  chosen?: Partial<Appearance>,
): Appearance {
  // Presentation is settled before the chart is read, because it decides which
  // haircuts are on offer.
  const presentation = chosen?.presentation ?? DEFAULT_CHOICES.presentation;
  const merged = {
    ...deriveAppearance(chart.rising, rulerSignOf(chart), chart.venus, presentation),
    ...DEFAULT_CHOICES,
    hairStyle: OPENING_STYLE[presentation],
    ...chosen,
  };

  // A saved haircut that this vibe is not offered goes back to the vibe's
  // opening cut. That covers both a profile written before the catalogue was
  // rebuilt and the moment you change vibe, which is meant to change what is
  // on your head — and it keeps the mirror's dropdown from showing a value
  // that is not in its own list.
  const offered = stylesFor(presentation).some((style) => style.id === merged.hairStyle);
  return offered ? merged : { ...merged, hairStyle: OPENING_STYLE[presentation] };
}
