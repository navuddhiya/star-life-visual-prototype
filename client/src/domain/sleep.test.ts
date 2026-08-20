import { describe, expect, it } from "vitest";

import type { ContentAction } from "../content/types";
import { transitionSleepState } from "./execute";
import { applyElapsedTime, createInitialState } from "./state";
import { energyIntervalFor, ENERGY_REGEN_INTERVAL_MS, type DailyBundle, type GameState, type Player } from "./types";

const HOUR = 60 * 60 * 1000;

const player: Player = { id: "p1", timeZone: "UTC", chart: {} };

const action = (over: Partial<ContentAction> = {}): ContentAction =>
  ({
    id: "a1",
    contentFamily: "bedroom",
    placementCategory: "moon_sign",
    placementValue: "Libra",
    title: "Drift into dreams",
    stationId: "bed",
    energyCost: 6,
    mindDelta: 2,
    bodyDelta: 2,
    soulDelta: 2,
    why: "",
    ...over,
  }) as ContentAction;

const bundle = (a: ContentAction): DailyBundle => ({
  family: "bedroom",
  localDate: "2026-08-20",
  sleepState: "awake",
  items: [{ action: a, completedAt: null }],
});

const state = (over: Partial<GameState> = {}): GameState => ({
  ...createInitialState(0),
  ...over,
});

describe("going to bed and getting up", () => {
  it("is free, so being exhausted cannot trap you awake", () => {
    // The transitions carried an energy cost like everything else, which
    // deadlocked the game at exactly the moment a person most needs to sleep.
    const a = action({ activityType: "sleep", energyCost: 8 });
    const result = transitionSleepState({
      player,
      state: state({ energy: 0 }),
      bundle: bundle(a),
      actionId: "a1",
      localDate: "2026-08-20",
      catalog: [a],
      now: HOUR,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.sleepState).toBe("asleep");
    expect(result.state.energy).toBe(0);
  });

  it("is free the other way too, so being exhausted cannot trap you asleep", () => {
    // Worse than the first: waking is the only thing that ends the state where
    // energy returns fastest, so being stuck asleep is being stuck.
    const a = action({ activityType: "wake", energyCost: 8 });
    const result = transitionSleepState({
      player,
      state: state({ energy: 0, sleepState: "asleep" }),
      bundle: { ...bundle(a), sleepState: "asleep" },
      actionId: "a1",
      localDate: "2026-08-20",
      catalog: [a],
      now: HOUR,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.sleepState).toBe("awake");
  });

  it("still gives the transition action its own effect on the three", () => {
    // Free of energy, not free of meaning: "Drift into dreams" is a wind-down
    // ritual and still counts as one.
    const a = action({ activityType: "sleep", soulDelta: 9 });
    const result = transitionSleepState({
      player,
      state: state({ energy: 0, soul: 40 }),
      bundle: bundle(a),
      actionId: "a1",
      localDate: "2026-08-20",
      catalog: [a],
      now: HOUR,
    });
    expect(result.ok && result.state.soul).toBe(49);
  });

  it("settles the energy clock as it flips, so neither rate claims the other's time", () => {
    const a = action({ activityType: "sleep" });
    const result = transitionSleepState({
      player,
      state: state({ energy: 3, lastEnergyAt: 0 }),
      bundle: bundle(a),
      actionId: "a1",
      localDate: "2026-08-20",
      catalog: [a],
      now: 5 * HOUR,
    });
    expect(result.ok && result.state.lastEnergyAt).toBe(5 * HOUR);
  });

  it("refuses a wake action while awake, and a sleep action while asleep", () => {
    const a = action({ activityType: "wake" });
    const result = transitionSleepState({
      player,
      state: state(),
      bundle: bundle(a),
      actionId: "a1",
      localDate: "2026-08-20",
      catalog: [a],
      now: HOUR,
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("not_a_transition");
  });
});

describe("sleep is rest", () => {
  it("returns energy twice as fast asleep", () => {
    expect(energyIntervalFor("asleep")).toBe(ENERGY_REGEN_INTERVAL_MS / 2);
    expect(energyIntervalFor("awake")).toBe(ENERGY_REGEN_INTERVAL_MS);
  });

  it("gives eight hours in bed twice what eight hours up would", () => {
    // The point of the mechanic, stated as the comparison a player would make.
    const from = state({ energy: 0, lastEnergyAt: 0 });
    const up = applyElapsedTime(from, 8 * HOUR);
    const down = applyElapsedTime({ ...from, sleepState: "asleep" }, 8 * HOUR);
    expect(up.energy).toBe(4);
    expect(down.energy).toBe(8);
  });

  it("still stops at the cap, and does not bank the surplus", () => {
    const rested = applyElapsedTime(
      state({ energy: 0, lastEnergyAt: 0, sleepState: "asleep" }),
      60 * HOUR,
    );
    expect(rested.energy).toBe(22);
    expect(rested.lastEnergyAt).toBe(60 * HOUR);
  });

  it("keeps the sub-interval remainder, so an hour asleep is never lost", () => {
    const rested = applyElapsedTime(
      state({ energy: 0, lastEnergyAt: 0, sleepState: "asleep" }),
      2.5 * HOUR,
    );
    expect(rested.energy).toBe(2);
    // Half an hour of the third point is still owed.
    expect(rested.lastEnergyAt).toBe(2 * HOUR);
  });

  it("is still idempotent, which is what stops a reload paying twice", () => {
    const once = applyElapsedTime(state({ energy: 0, lastEnergyAt: 0, sleepState: "asleep" }), 3 * HOUR);
    const twice = applyElapsedTime(once, 3 * HOUR);
    expect(twice.energy).toBe(once.energy);
    expect(twice.lastEnergyAt).toBe(once.lastEnergyAt);
  });
});
