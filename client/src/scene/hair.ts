/**
 * Haircuts.
 *
 * This is the fifth attempt. The four before it were all the same mistake in
 * different clothes, and the mistake was not in the numbers — it was in what
 * the numbers were measured against.
 *
 * Every previous version described hair in the figure's own box: "thirty-one
 * units wide", "falls to y=196". None of those numbers knew anything about the
 * head the hair was sitting on, so hair fitted the skull by luck, and when the
 * face got longer or narrower it stopped fitting. Worse, a box unit is not a
 * quantity anybody has a feel for, so every value was a guess and every fix was
 * another guess.
 *
 * Everything here is measured in **head units**. `u` is a multiple of the
 * head's half-width, so u = 1 is exactly the side of the head; `v` is a
 * multiple of its half-height from the centre of the face, so v = -1 is the top
 * of the skull and v = 1 is the chin. Below the chin one unit is a fixed
 * length, because hair falling down a back should not get longer when the face
 * does.
 *
 * That makes the whole catalogue readable. "Spread 1.3" is a bob — a fraction
 * wider than the head. "Spread 1.8" is an afro. "Reach 4.3" is waist-length,
 * because the waist is at v = 4.5. The old equivalents were 34 and 196, and
 * neither told you anything at all.
 *
 * Three other things this version fixes, all of them about drawing rather than
 * about geometry:
 *
 *   - Hair is outlined. Every other part of the figure has a line around it and
 *     hair had none, which is most of why it read as pasted on.
 *   - Hair has three tones: the mass behind is in shadow, what falls over the
 *     face is the base colour, and the crown catches a highlight.
 *   - Long hair stops at the waist. It used to reach the hip, which is why it
 *     read as a cape.
 *
 * The drawings themselves are in `haircuts.ts`.
 */

import type { Presentation } from "../domain/appearance";

export type HairEdge = "smooth" | "wave" | "curl";
/** What the hair does where it meets the face. */
export type Hairline = "blunt" | "swept" | "parted" | "back";
export type TieBack = "none" | "highBun" | "lowBun" | "halfUp" | "tail" | "braid";

/** How the list is broken up in the mirror, so twenty cuts stay scannable. */
export type HairGroup = "Long" | "Mid-length" | "Short" | "Tied up";
export const HAIR_GROUPS: HairGroup[] = ["Long", "Mid-length", "Short", "Tied up"];

/**
 * The ties that gather all of it.
 *
 * A half-up knot is the one tie that leaves most of the hair down, so it is the
 * one tied style that still has strands over the shoulder.
 */
export const GATHERS_ALL: Record<TieBack, boolean> = {
  none: false,
  halfUp: false,
  highBun: true,
  lowBun: true,
  tail: true,
  braid: true,
};

export interface HairStyle {
  id: string;
  label: string;
  group: HairGroup;
  /** Which vibes offer it. Most suit more than one. */
  vibes: Presentation[];

  /** Half-width where it leaves the head, at the ears. 1 is the head itself. */
  crown: number;
  /** Half-width at its widest. Under 1.1 is tight to the skull; 1.8 is an afro. */
  spread: number;
  /** Where it ends. 1 is the chin, 1.4 the shoulder, 2.5 the chest, 4.5 the waist. */
  reach: number;
  /** The top of the mass. Just above the skull for most; well above it for volume. */
  lift: number;

  edge: HairEdge;
  hairline: Hairline;
  /** How far down the side of the face the front comes. 0.6 covers the cheek. */
  cheek: number;

  tie: TieBack;
  /**
   * How far the piece in front of the shoulder falls, in the same units as
   * reach. Zero for a cut that keeps nothing in front, and for anything
   * gathered. It is part of the same shape as the hair on the head rather than
   * a separate strip, which is what the strips before it looked like.
   */
  frame: number;
}

const ALL: Presentation[] = ["feminine", "neutral", "masculine"];

/**
 * The catalogue.
 *
 * Every texture appears at more than one length and on every vibe, because hair
 * type and how you wear it are independent of each other in life and ought to
 * be here.
 *
 * Neutral is the union. Feminine and masculine each drop only the handful most
 * strongly read as the other's, and keep everything else — which is why long
 * hair, an afro and a braid are on all three. The rule is about what a cut
 * reads as, not about who is allowed it, and where those two disagree the cut
 * stays on the list.
 */
export const HAIR_STYLES: HairStyle[] = [
  // --- Long -------------------------------------------------------------
  {
    id: "longStraight",
    label: "Long & sleek",
    group: "Long",
    vibes: ALL,
    crown: 1.16,
    spread: 1.7,
    reach: 3.2,
    lift: -1.16,
    edge: "smooth",
    hairline: "parted",
    cheek: 0.55,
    tie: "none",
    frame: 2.6,
  },
  {
    id: "longWaves",
    label: "Long waves",
    group: "Long",
    vibes: ALL,
    crown: 1.22,
    spread: 1.82,
    reach: 3.1,
    lift: -1.2,
    edge: "wave",
    hairline: "parted",
    cheek: 0.5,
    tie: "none",
    frame: 2.5,
  },
  {
    id: "longCurls",
    label: "Long curls",
    group: "Long",
    vibes: ALL,
    crown: 1.38,
    spread: 1.96,
    reach: 2.9,
    lift: -1.32,
    edge: "curl",
    hairline: "parted",
    cheek: 0.45,
    tie: "none",
    frame: 2.3,
  },
  {
    id: "halfUp",
    label: "Half up",
    group: "Long",
    vibes: ["feminine", "neutral"],
    crown: 1.12,
    spread: 1.7,
    reach: 3,
    lift: -1.14,
    edge: "wave",
    hairline: "parted",
    cheek: 0.4,
    tie: "halfUp",
    frame: 2.4,
  },

  // --- Mid --------------------------------------------------------------
  {
    id: "shag",
    label: "Shoulder shag",
    group: "Mid-length",
    vibes: ALL,
    crown: 1.24,
    spread: 1.64,
    reach: 1.9,
    lift: -1.22,
    edge: "wave",
    hairline: "swept",
    cheek: 0.5,
    tie: "none",
    frame: 1.6,
  },
  {
    id: "curlyShoulder",
    label: "Shoulder curls",
    group: "Mid-length",
    vibes: ALL,
    crown: 1.36,
    spread: 1.88,
    reach: 1.85,
    lift: -1.3,
    edge: "curl",
    hairline: "parted",
    cheek: 0.45,
    tie: "none",
    frame: 1.5,
  },
  {
    id: "lob",
    label: "Blunt lob",
    group: "Mid-length",
    vibes: ["feminine", "neutral"],
    crown: 1.18,
    spread: 1.44,
    reach: 1.45,
    lift: -1.16,
    edge: "smooth",
    hairline: "blunt",
    cheek: 0.6,
    tie: "none",
    frame: 1.3,
  },

  // --- Short ------------------------------------------------------------
  {
    id: "bob",
    label: "Bob",
    group: "Short",
    vibes: ["feminine", "neutral"],
    crown: 1.16,
    spread: 1.3,
    reach: 1.08,
    lift: -1.18,
    edge: "smooth",
    hairline: "blunt",
    cheek: 0.62,
    tie: "none",
    frame: 1,
  },
  {
    id: "curlyBob",
    label: "Curly bob",
    group: "Short",
    vibes: ALL,
    crown: 1.38,
    spread: 1.66,
    reach: 1.12,
    lift: -1.32,
    edge: "curl",
    hairline: "parted",
    cheek: 0.45,
    tie: "none",
    frame: 1,
  },
  {
    id: "curtains",
    label: "Curtains",
    group: "Short",
    vibes: ["neutral", "masculine"],
    crown: 1.1,
    spread: 1.2,
    reach: 0.95,
    lift: -1.14,
    edge: "wave",
    hairline: "parted",
    cheek: 0.35,
    tie: "none",
    frame: 0.9,
  },
  {
    id: "afro",
    label: "Afro",
    group: "Short",
    vibes: ALL,
    crown: 1.64,
    spread: 1.82,
    reach: 0.92,
    lift: -1.82,
    edge: "curl",
    hairline: "back",
    cheek: 0.28,
    tie: "none",
    frame: 0,
  },
  {
    id: "pixie",
    label: "Pixie",
    group: "Short",
    vibes: ALL,
    crown: 1.08,
    spread: 1.16,
    reach: 0.78,
    lift: -1.2,
    edge: "smooth",
    hairline: "swept",
    cheek: 0.3,
    tie: "none",
    frame: 0,
  },
  {
    id: "curlyCrop",
    label: "Curly crop",
    group: "Short",
    vibes: ALL,
    crown: 1.3,
    spread: 1.42,
    reach: 0.68,
    lift: -1.5,
    edge: "curl",
    hairline: "back",
    cheek: 0.25,
    tie: "none",
    frame: 0,
  },
  {
    id: "crop",
    label: "Crop",
    group: "Short",
    vibes: ["neutral", "masculine"],
    crown: 1.05,
    spread: 1.11,
    reach: 0.52,
    lift: -1.14,
    edge: "smooth",
    hairline: "swept",
    cheek: 0.22,
    tie: "none",
    frame: 0,
  },
  {
    id: "slickBack",
    label: "Swept back",
    group: "Short",
    vibes: ["neutral", "masculine"],
    crown: 1.04,
    spread: 1.1,
    reach: 0.5,
    lift: -1.46,
    edge: "smooth",
    hairline: "back",
    cheek: 0.2,
    tie: "none",
    frame: 0,
  },
  {
    id: "fade",
    label: "Fade",
    group: "Short",
    vibes: ["neutral", "masculine"],
    crown: 1,
    spread: 1.03,
    reach: 0.22,
    lift: -1.02,
    edge: "smooth",
    hairline: "back",
    cheek: 0.1,
    tie: "none",
    frame: 0,
  },

  // --- Tied up ----------------------------------------------------------
  {
    id: "ponytail",
    label: "Ponytail",
    group: "Tied up",
    vibes: ALL,
    crown: 1.04,
    spread: 1.09,
    reach: 0.45,
    lift: -1.1,
    edge: "smooth",
    hairline: "back",
    cheek: 0.2,
    tie: "tail",
    frame: 0,
  },
  {
    id: "braid",
    label: "Braid",
    group: "Tied up",
    vibes: ALL,
    crown: 1.06,
    spread: 1.11,
    reach: 0.5,
    lift: -1.1,
    edge: "smooth",
    hairline: "parted",
    cheek: 0.22,
    tie: "braid",
    frame: 0,
  },
  {
    id: "lowBun",
    label: "Low bun",
    group: "Tied up",
    vibes: ALL,
    crown: 1.07,
    spread: 1.13,
    reach: 0.5,
    lift: -1.12,
    edge: "smooth",
    hairline: "parted",
    cheek: 0.22,
    tie: "lowBun",
    frame: 0,
  },
  {
    id: "topKnot",
    label: "Top knot",
    group: "Tied up",
    vibes: ALL,
    crown: 1.03,
    spread: 1.08,
    reach: 0.42,
    lift: -1.08,
    edge: "smooth",
    hairline: "back",
    cheek: 0.18,
    tie: "highBun",
    frame: 0,
  },
];

const BY_ID = new Map(HAIR_STYLES.map((style) => [style.id, style]));

export function hairStyleById(id: string): HairStyle {
  return BY_ID.get(id) ?? HAIR_STYLES[0]!;
}

/** What this vibe is offered, in catalogue order. */
export function stylesFor(presentation: Presentation): HairStyle[] {
  return HAIR_STYLES.filter((style) => style.vibes.includes(presentation));
}

/** The same list, broken into the four groups the mirror shows. */
export function stylesByGroup(presentation: Presentation): Array<[HairGroup, HairStyle[]]> {
  const offered = stylesFor(presentation);
  return HAIR_GROUPS.map(
    (group) => [group, offered.filter((style) => style.group === group)] as [HairGroup, HairStyle[]],
  ).filter(([, styles]) => styles.length > 0);
}

/**
 * Where each vibe starts.
 *
 * A starting point, not a rule — every style listed for a vibe is one tap away
 * and most are listed for all three.
 */
export const OPENING_STYLE: Record<Presentation, string> = {
  feminine: "longWaves",
  neutral: "shag",
  masculine: "crop",
};
