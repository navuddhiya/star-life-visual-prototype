/**
 * Haircuts.
 *
 * This is the fourth attempt and the first one built the right way round.
 *
 * The three before it treated hair as a length and a texture that could be set
 * independently, with the haircut emerging from whatever combination you
 * landed on. That is not how hair works. Nobody has "0.6 length, wavy" — they
 * have a shoulder-length shag, or a curly bob, or a low bun, and the length
 * and the texture are part of what that *is*. Separating them produced
 * combinations nobody would ever ask for and made every real haircut
 * impossible to specify.
 *
 * So a style is one whole thing. It knows how far it falls, how much volume it
 * carries, what its edge does, where it parts, what it does at the front, and
 * whether any of it is tied up. Nothing else about hair is adjustable, because
 * nothing else about a haircut is.
 *
 * That also fixes two bugs by construction. Locks over the shoulder are a
 * property of the cut, so a bun no longer grows them as the old length slider
 * went up. And a parting is drawn rather than implied by the shape of a
 * fringe, which is why partings never showed.
 *
 * ---
 *
 * On which cuts each vibe is offered.
 *
 * Neutral is the union: every cut in the catalogue. Feminine and masculine
 * each drop only the handful most strongly read as the other's — a blunt lob,
 * a fade — and keep everything else, which is why long hair, an afro and a
 * braid appear on all three. The rule is about what a cut reads as, not about
 * who is allowed to have it, and where those two disagree the cut stays.
 */

import type { Presentation } from "../domain/appearance";

export type HairEdge = "smooth" | "wave" | "curl";
export type Parting = "centre" | "side" | "back" | "none";
export type TieBack = "none" | "highBun" | "lowBun" | "tail" | "braid" | "halfUp";

/**
 * What it does at the forehead.
 *
 * The single most legible thing about a haircut on a small front-facing
 * figure, and for four attempts the only thing that varied here was the
 * parting — so eleven short cuts came out as the same helmet.
 */
export type Fringe = "blunt" | "swept" | "parted" | "none";

/** How the list is broken up in the mirror, so twenty cuts stay scannable. */
export type HairGroup = "Long" | "Mid-length" | "Short" | "Tied up";
export const HAIR_GROUPS: HairGroup[] = ["Long", "Mid-length", "Short", "Tied up"];

/**
 * The ties that gather all of it.
 *
 * A half-up knot is a tie that leaves most of the hair down, so it is the one
 * tied style that still has strands over the shoulder.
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
  /** How far the mass falls, 0 at the jaw to 1 at the waist. */
  fall: number;
  /** How much it stands away from the head at the ears. */
  volume: number;
  /**
   * How wide it is where it ends, against how wide it is at the ears.
   *
   * The other half of what tells one short cut from another. Under 1 it tapers
   * in — a fade, a crop, the underside of an afro. At 1 it drops blunt, which
   * is a bob. Over 1 it opens out, which is what long hair does.
   */
  nape: number;
  edge: HairEdge;
  /** How much skull it covers, and where the hairline sits. */
  cap: number;
  hairline: number;
  fringe: Fringe;
  parting: Parting;
  tie: TieBack;
  /** How much comes forward over the shoulders. Zero for anything gathered. */
  locks: number;
}

const ALL: Presentation[] = ["feminine", "neutral", "masculine"];

/**
 * The catalogue.
 *
 * Every texture appears at more than one length and on every vibe, because
 * hair type and how you wear it are independent of each other in life and
 * ought to be here.
 */
export const HAIR_STYLES: HairStyle[] = [
  // --- Long -------------------------------------------------------------
  {
    id: "longStraight",
    label: "Long & sleek",
    group: "Long",
    vibes: ALL,
    fall: 1,
    volume: 0.4,
    nape: 1,
    edge: "smooth",
    cap: 1.06,
    hairline: 0.3,
    fringe: "parted",
    parting: "centre",
    tie: "none",
    locks: 0.75,
  },
  {
    id: "longWaves",
    label: "Long waves",
    group: "Long",
    vibes: ALL,
    fall: 0.94,
    volume: 0.55,
    nape: 1.18,
    edge: "wave",
    cap: 1.07,
    hairline: 0.3,
    fringe: "parted",
    parting: "centre",
    tie: "none",
    locks: 0.7,
  },
  {
    id: "longCurls",
    label: "Long curls",
    group: "Long",
    vibes: ALL,
    fall: 0.88,
    volume: 0.95,
    nape: 1.06,
    edge: "curl",
    cap: 1.12,
    hairline: 0.32,
    fringe: "parted",
    parting: "none",
    tie: "none",
    locks: 0.5,
  },
  {
    id: "halfUp",
    label: "Half up",
    group: "Long",
    vibes: ["feminine", "neutral"],
    fall: 0.82,
    volume: 0.45,
    nape: 1.15,
    edge: "wave",
    cap: 1.05,
    hairline: 0.34,
    fringe: "parted",
    parting: "centre",
    tie: "halfUp",
    locks: 0.4,
  },

  // --- Mid --------------------------------------------------------------
  {
    id: "shag",
    label: "Shoulder shag",
    group: "Mid-length",
    vibes: ALL,
    fall: 0.46,
    volume: 0.55,
    nape: 1.15,
    edge: "wave",
    cap: 1.07,
    hairline: 0.3,
    fringe: "swept",
    parting: "side",
    tie: "none",
    locks: 0.5,
  },
  {
    id: "curlyShoulder",
    label: "Shoulder curls",
    group: "Mid-length",
    vibes: ALL,
    fall: 0.44,
    volume: 0.85,
    nape: 1.05,
    edge: "curl",
    cap: 1.13,
    hairline: 0.32,
    fringe: "parted",
    parting: "none",
    tie: "none",
    locks: 0.35,
  },
  {
    id: "lob",
    label: "Blunt lob",
    group: "Mid-length",
    vibes: ["feminine", "neutral"],
    fall: 0.38,
    volume: 0.34,
    nape: 1.05,
    edge: "smooth",
    cap: 1.05,
    hairline: 0.28,
    fringe: "blunt",
    parting: "centre",
    tie: "none",
    locks: 0.5,
  },

  // --- Short ------------------------------------------------------------
  {
    id: "bob",
    label: "Bob",
    group: "Short",
    vibes: ["feminine", "neutral"],
    fall: 0.2,
    volume: 0.3,
    nape: 1,
    edge: "smooth",
    cap: 1.08,
    hairline: 0.26,
    fringe: "blunt",
    parting: "side",
    tie: "none",
    locks: 0.3,
  },
  {
    id: "curlyBob",
    label: "Curly bob",
    group: "Short",
    vibes: ALL,
    fall: 0.22,
    volume: 0.78,
    nape: 0.95,
    edge: "curl",
    cap: 1.14,
    hairline: 0.3,
    fringe: "parted",
    parting: "none",
    tie: "none",
    locks: 0.2,
  },
  {
    id: "curtains",
    label: "Curtains",
    group: "Short",
    vibes: ["neutral", "masculine"],
    fall: 0.14,
    volume: 0.26,
    nape: 0.9,
    edge: "wave",
    cap: 1.02,
    hairline: 0.2,
    fringe: "parted",
    parting: "centre",
    tie: "none",
    locks: 0,
  },
  {
    id: "afro",
    label: "Afro",
    group: "Short",
    vibes: ALL,
    fall: 0.09,
    volume: 1,
    nape: 0.82,
    edge: "curl",
    cap: 1.2,
    hairline: 0.34,
    fringe: "none",
    parting: "none",
    tie: "none",
    locks: 0,
  },
  {
    id: "pixie",
    label: "Pixie",
    group: "Short",
    vibes: ALL,
    fall: 0.1,
    volume: 0.26,
    nape: 0.72,
    edge: "smooth",
    cap: 1.06,
    hairline: 0.34,
    fringe: "swept",
    parting: "side",
    tie: "none",
    locks: 0,
  },
  {
    id: "curlyCrop",
    label: "Curly crop",
    group: "Short",
    vibes: ALL,
    fall: 0.05,
    volume: 0.5,
    nape: 0.72,
    edge: "curl",
    cap: 1.16,
    hairline: 0.38,
    fringe: "none",
    parting: "none",
    tie: "none",
    locks: 0,
  },
  {
    id: "crop",
    label: "Crop",
    group: "Short",
    vibes: ["neutral", "masculine"],
    fall: 0.02,
    volume: 0.1,
    nape: 0.5,
    edge: "smooth",
    cap: 1.02,
    hairline: 0.46,
    fringe: "swept",
    parting: "side",
    tie: "none",
    locks: 0,
  },
  {
    id: "slickBack",
    label: "Swept back",
    group: "Short",
    vibes: ["neutral", "masculine"],
    fall: 0.06,
    volume: 0.22,
    nape: 0.6,
    edge: "smooth",
    cap: 1.16,
    hairline: 0.6,
    fringe: "none",
    parting: "back",
    tie: "none",
    locks: 0,
  },
  {
    id: "fade",
    label: "Fade",
    group: "Short",
    vibes: ["neutral", "masculine"],
    fall: 0.01,
    volume: 0.06,
    nape: 0.45,
    edge: "smooth",
    cap: 0.98,
    hairline: 0.5,
    fringe: "none",
    parting: "back",
    tie: "none",
    locks: 0,
  },

  // --- Tied up ----------------------------------------------------------
  {
    id: "ponytail",
    label: "Ponytail",
    group: "Tied up",
    vibes: ALL,
    fall: 0.05,
    volume: 0.14,
    nape: 0.6,
    edge: "smooth",
    cap: 1.04,
    hairline: 0.42,
    fringe: "none",
    parting: "back",
    tie: "tail",
    locks: 0,
  },
  {
    id: "braid",
    label: "Braid",
    group: "Tied up",
    vibes: ALL,
    fall: 0.06,
    volume: 0.18,
    nape: 0.7,
    edge: "smooth",
    cap: 1.04,
    hairline: 0.34,
    fringe: "parted",
    parting: "centre",
    tie: "braid",
    locks: 0,
  },
  {
    id: "lowBun",
    label: "Low bun",
    group: "Tied up",
    vibes: ALL,
    fall: 0.04,
    volume: 0.16,
    nape: 0.75,
    edge: "smooth",
    cap: 1.03,
    hairline: 0.32,
    fringe: "parted",
    parting: "centre",
    tie: "lowBun",
    locks: 0,
  },
  {
    id: "topKnot",
    label: "Top knot",
    group: "Tied up",
    vibes: ALL,
    fall: 0.03,
    volume: 0.1,
    nape: 0.55,
    edge: "smooth",
    cap: 0.99,
    hairline: 0.46,
    fringe: "none",
    parting: "back",
    tie: "highBun",
    locks: 0,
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

/**
 * The edge of the silhouette, which is the whole of what separates the
 * textures. Straight hair barely wanders; a wave alternates in and out; a curl
 * pushes outward on every short segment, which is what makes the scalloped,
 * cloud-like outline of curly hair.
 */
export const EDGE: Record<HairEdge, { segments: number; bulge: number; alternate: boolean }> = {
  smooth: { segments: 3, bulge: 0.05, alternate: false },
  wave: { segments: 4, bulge: 0.3, alternate: true },
  curl: { segments: 8, bulge: 0.62, alternate: false },
};
