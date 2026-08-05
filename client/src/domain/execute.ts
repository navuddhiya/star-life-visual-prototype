/**
 * Action execution and the Bedroom sleep/wake transition.
 *
 * Every state change goes through here so validation cannot be bypassed by the
 * UI. Failures are returned as values rather than thrown — an insufficient-energy
 * attempt is an ordinary outcome the interface must explain (FR-07), not an
 * exceptional one.
 */

import type { ContentAction } from "../content/types";
import { ensureDailyBundle, generateBundle } from "./bundle";
import { clamp, deriveMood } from "./state";
import {
  STAT_MAX,
  STAT_MIN,
  type ActionEvent,
  type DailyBundle,
  type GameState,
  type Player,
  type SleepState,
} from "./types";

export type ExecuteFailure =
  | "not_in_bundle"
  | "already_completed"
  | "insufficient_energy"
  | "not_a_transition"
  | "wrong_room";

export type ExecuteResult =
  | { ok: true; state: GameState; bundle: DailyBundle; event: ActionEvent }
  | { ok: false; reason: ExecuteFailure; message: string };

const fail = (reason: ExecuteFailure, message: string): ExecuteResult => ({
  ok: false,
  reason,
  message,
});

function applyAction(state: GameState, action: ContentAction, now: number): GameState {
  const next: GameState = {
    ...state,
    mind: clamp(state.mind + action.mindDelta, STAT_MIN, STAT_MAX),
    body: clamp(state.body + action.bodyDelta, STAT_MIN, STAT_MAX),
    soul: clamp(state.soul + action.soulDelta, STAT_MIN, STAT_MAX),
    energy: state.energy - action.energyCost,
    lastInteractionAt: now,
  };
  return { ...next, mood: deriveMood(next, now) };
}

function completeItem(bundle: DailyBundle, actionId: string, now: number): DailyBundle {
  return {
    ...bundle,
    items: bundle.items.map((item) =>
      item.action.id === actionId ? { ...item, completedAt: now } : item,
    ),
  };
}

export interface ExecuteActionParams {
  playerId: string;
  state: GameState;
  bundle: DailyBundle;
  actionId: string;
  now: number;
}

/**
 * Perform a bundle action.
 *
 * Assumes `applyElapsedTime` has already brought the state up to date, since
 * energy availability depends on it.
 */
export function executeAction(p: ExecuteActionParams): ExecuteResult {
  const item = p.bundle.items.find((i) => i.action.id === p.actionId);
  if (!item) {
    return fail("not_in_bundle", "That action is not part of today's bundle.");
  }
  if (item.completedAt !== null) {
    return fail("already_completed", "You have already done this one today.");
  }
  if (p.state.energy < item.action.energyCost) {
    return fail(
      "insufficient_energy",
      `Needs ${item.action.energyCost} energy; you have ${p.state.energy}.`,
    );
  }

  const after = applyAction(p.state, item.action, p.now);

  return {
    ok: true,
    state: after,
    bundle: completeItem(p.bundle, p.actionId, p.now),
    event: {
      playerId: p.playerId,
      actionId: p.actionId,
      occurredAt: p.now,
      before: p.state,
      after,
    },
  };
}

export interface TransitionSleepParams {
  player: Player;
  state: GameState;
  bundle: DailyBundle;
  actionId: string;
  localDate: string;
  catalog: ContentAction[];
  now: number;
}

/**
 * Complete a Bedroom transition action, flip AWAKE/ASLEEP, and regenerate the
 * Bedroom bundle for the new state — all as one step, so a caller cannot leave
 * the player asleep while still holding the awake bundle.
 */
export function transitionSleepState(p: TransitionSleepParams): ExecuteResult {
  if (p.bundle.family !== "bedroom") {
    return fail("wrong_room", "Sleep transitions only happen in the Bedroom.");
  }

  const item = p.bundle.items.find((i) => i.action.id === p.actionId);
  if (!item) {
    return fail("not_in_bundle", "That action is not part of today's bundle.");
  }

  const expected = p.state.sleepState === "awake" ? "sleep" : "wake";
  if (item.action.activityType !== expected) {
    return fail(
      "not_a_transition",
      `Expected a "${expected}" action to change state, not "${item.action.activityType}".`,
    );
  }

  const executed = executeAction({
    playerId: p.player.id,
    state: p.state,
    bundle: p.bundle,
    actionId: p.actionId,
    now: p.now,
  });
  if (!executed.ok) return executed;

  const sleepState: SleepState = p.state.sleepState === "awake" ? "asleep" : "awake";
  const state: GameState = { ...executed.state, sleepState };

  return {
    ok: true,
    state,
    // The old bundle belonged to the previous state, so it is replaced outright.
    bundle: generateBundle({
      player: p.player,
      family: "bedroom",
      localDate: p.localDate,
      sleepState,
      catalog: p.catalog,
    }),
    event: { ...executed.event, after: state },
  };
}

export { ensureDailyBundle };
