/**
 * Elapsed-time rules: energy regeneration, stat decay, and mood.
 *
 * All three are pure functions of (state, now). `applyElapsedTime` is
 * idempotent — calling it twice with the same `now` changes nothing the second
 * time — which is what FR-11 means by "no double decay on reload".
 */

import { settleNodal } from "./nodes";
import {
  DECAY_RATE_PER_24H,
  ENERGY_CAP,
  energyIntervalFor,
  HOUR_MS,
  MOOD_MAX,
  MOOD_MIN,
  MOOD_PENALTY_PER_24H,
  STAT_MAX,
  STAT_MIN,
  type GameState,
  type MoodBand,
} from "./types";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const clampStat = (value: number) => clamp(value, STAT_MIN, STAT_MAX);

/** The player's local calendar date, which is what a "day" means for bundles. */
export function localDate(now: number, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD, which sorts and compares correctly as a string.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(now));
}

export function createInitialState(now: number): GameState {
  return {
    mind: 50,
    body: 50,
    soul: 50,
    energy: ENERGY_CAP,
    mood: 50,
    sleepState: "awake",
    lastDecayAt: now,
    lastEnergyAt: now,
    lastInteractionAt: now,
  };
}

/** Mood from current stats and time since the player last did anything. */
export function deriveMood(state: GameState, now: number): number {
  const average = (state.mind + state.body + state.soul) / 3;
  const hoursIdle = Math.max(0, now - state.lastInteractionAt) / HOUR_MS;
  const penalty = (hoursIdle / 24) * MOOD_PENALTY_PER_24H;
  return clamp(average - penalty, MOOD_MIN, MOOD_MAX);
}

export function moodBand(mood: number): MoodBand {
  if (mood >= 50) return "rahu";
  if (mood >= 25) return "rahu_aligned";
  if (mood >= -25) return "balanced";
  if (mood >= -50) return "ketu_aligned";
  return "ketu";
}

/**
 * Whole regeneration intervals earned, and the timestamp they consume.
 *
 * The interval depends on whether she is asleep, which is safe to apply across
 * the whole elapsed window for a reason worth writing down: `sleepState` only
 * changes through a Bedroom transition, a transition only happens while the app
 * is open, and that transition settles this clock as it flips. So no window
 * this function ever integrates over contains a change of rate.
 */
function regenerateEnergy(state: GameState, now: number): Pick<GameState, "energy" | "lastEnergyAt"> {
  if (state.energy >= ENERGY_CAP) {
    // Already full: banking further time would grant a burst on the next spend.
    return { energy: ENERGY_CAP, lastEnergyAt: now };
  }

  const interval = energyIntervalFor(state.sleepState);
  // A backwards clock yields zero intervals rather than draining the timestamp.
  const intervals = Math.floor(Math.max(0, now - state.lastEnergyAt) / interval);
  if (intervals === 0) return { energy: state.energy, lastEnergyAt: state.lastEnergyAt };

  const energy = Math.min(ENERGY_CAP, state.energy + intervals);
  return {
    energy,
    // Keep the sub-interval remainder unless the cap absorbed the surplus.
    lastEnergyAt: energy >= ENERGY_CAP ? now : state.lastEnergyAt + intervals * interval,
  };
}

/** Proportional decay of the three wellbeing stats. */
function decayStats(state: GameState, now: number): Pick<GameState, "mind" | "body" | "soul" | "lastDecayAt"> {
  const elapsedHours = Math.max(0, now - state.lastDecayAt) / HOUR_MS;
  // Beyond 96 hours the linear model would go negative; the floor is zero.
  const factor = clamp(1 - (DECAY_RATE_PER_24H * elapsedHours) / 24, 0, 1);

  return {
    mind: clampStat(state.mind * factor),
    body: clampStat(state.body * factor),
    soul: clampStat(state.soul * factor),
    lastDecayAt: Math.max(state.lastDecayAt, now),
  };
}

/**
 * Whether two states differ by enough for a player to notice.
 *
 * Decay is continuous, so a naive comparison is always "changed" and would
 * re-render and re-persist on every tick. This asks the question the UI
 * actually cares about: has anything on screen moved?
 */
export function hasVisibleChange(before: GameState, after: GameState): boolean {
  if (after.energy !== before.energy) return true;
  if (after.sleepState !== before.sleepState) return true;
  return (
    Math.abs(after.mind - before.mind) >= 0.5 ||
    Math.abs(after.body - before.body) >= 0.5 ||
    Math.abs(after.soul - before.soul) >= 0.5 ||
    Math.abs(after.mood - before.mood) >= 0.5
  );
}

/**
 * Bring a persisted state up to date. Call this once on load, before reading
 * anything from the state, and never call it speculatively — it advances
 * timestamps.
 */
/** Hours since decay was last applied, never negative. */
function elapsedHoursSinceDecay(state: GameState, now: number): number {
  return Math.max(0, now - state.lastDecayAt) / HOUR_MS;
}

export function applyElapsedTime(state: GameState, now: number): GameState {
  const elapsed = elapsedHoursSinceDecay(state, now);
  const next: GameState = {
    ...state,
    ...regenerateEnergy(state, now),
    ...decayStats(state, now),
    // The rail eases back to the middle, so it describes the last few days
    // rather than everything you have ever done.
    ...(state.nodal === undefined ? {} : { nodal: settleNodal(state.nodal, elapsed) }),
  };
  return { ...next, mood: deriveMood(next, now) };
}
