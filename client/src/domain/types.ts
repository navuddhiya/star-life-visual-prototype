/**
 * Domain types and tuning constants.
 *
 * Every value the product owner might recalibrate lives here rather than being
 * scattered through logic — the game guide's "tuning values as data" rule.
 * Nothing in this directory reads the clock or touches storage; `now` is always
 * passed in, which is what keeps the engine testable and portable to a server
 * later (see ADR-0001).
 */

import type { ContentAction, ContentFamily } from "../content/types";

// --- Tuning -----------------------------------------------------------------

/** Natural energy ceiling (D-05, amended by the product owner from 11 to 22). */
export const ENERGY_CAP = 22;

/** One energy point returns per this interval (D-05). */
export const ENERGY_REGEN_INTERVAL_MS = 2 * 60 * 60 * 1000;

/**
 * How much faster energy returns while asleep.
 *
 * Sleep was a label. You could be "asleep" and still cook, the figure stood up
 * in whatever room you were looking at, and going to bed changed nothing you
 * could measure — which made the one decision the Bedroom exists for
 * meaningless.
 *
 * Rest is the thing sleep is for, so rest is what it does: a point an hour
 * instead of a point every two. That is not a reward for playing — nothing is
 * earned, no stat moves, and the day has already been closed. It is the
 * opposite of a grind: the way to get energy back fastest is to stop.
 */
export const ENERGY_REGEN_ASLEEP_MULTIPLIER = 2;

export function energyIntervalFor(sleepState: SleepState): number {
  return sleepState === "asleep"
    ? ENERGY_REGEN_INTERVAL_MS / ENERGY_REGEN_ASLEEP_MULTIPLIER
    : ENERGY_REGEN_INTERVAL_MS;
}

/** Stats lose this proportion of their *current* value per 24 elapsed hours. */
export const DECAY_RATE_PER_24H = 0.25;

/** Mood loses this many points per 24 hours since the last interaction. */
export const MOOD_PENALTY_PER_24H = 10;

export const STAT_MIN = 0;
export const STAT_MAX = 100;
export const MOOD_MIN = -100;
export const MOOD_MAX = 100;

export const HOUR_MS = 60 * 60 * 1000;

/** Mood presentation bands (mechanics doc, "Mood Ranges & Effects"). */
export type MoodBand = "ketu" | "ketu_aligned" | "balanced" | "rahu_aligned" | "rahu";

export type SleepState = "awake" | "asleep";

// --- Player -----------------------------------------------------------------

/**
 * FR-02 requires every placement to carry an explicit resolution state, so an
 * unknown birth time is distinguishable from a missing lookup.
 */
export type PlacementResolution = "known" | "unknown" | "unavailable";

export interface ChartPlacement {
  resolution: PlacementResolution;
  /** Sign name or house ordinal; only meaningful when resolution is "known". */
  value?: string;
}

/** Keyed by the same category keys the content catalog uses. */
export type ChartProfile = Record<string, ChartPlacement>;

export interface Player {
  id: string;
  /** IANA zone, e.g. "Asia/Bangkok" — daily rollover is local, not UTC. */
  timeZone: string;
  chart: ChartProfile;
}

// --- State ------------------------------------------------------------------

export interface GameState {
  mind: number;
  body: number;
  soul: number;
  energy: number;
  mood: number;
  sleepState: SleepState;
  /** Epoch ms. Advanced atomically whenever decay is applied. */
  lastDecayAt: number;
  /** Epoch ms. Advanced by whole regeneration intervals only. */
  lastEnergyAt: number;
  /** Epoch ms of the last completed action; drives the mood time penalty. */
  lastInteractionAt: number;
  /**
   * Where the last few days have sat on the Ketu-Rahu axis, -100 to 100.
   *
   * Separate from `mood`, which stays what it always was and still warms the
   * scene. This is not how you feel; it is what you have been doing.
   */
  nodal?: number;
  /**
   * Local date of the last self-check, so it is asked once a day.
   *
   * A date rather than a timestamp: the question is "have you answered today",
   * and a timestamp would ask again at whatever hour the last one landed.
   */
  lastSelfCheckOn?: string;
}

// --- Bundles ----------------------------------------------------------------

export interface BundleItem {
  action: ContentAction;
  /** Set when the player completes it; null while still available. */
  completedAt: number | null;
}

export interface DailyBundle {
  family: ContentFamily;
  /** Local calendar date, `YYYY-MM-DD`, in the player's zone. */
  localDate: string;
  /** Bedroom bundles are regenerated on transition, so they record the state. */
  sleepState: SleepState | null;
  items: BundleItem[];
}

// --- Events -----------------------------------------------------------------

export interface ActionEvent {
  playerId: string;
  actionId: string;
  occurredAt: number;
  before: GameState;
  after: GameState;
}
