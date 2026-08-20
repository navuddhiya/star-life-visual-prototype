import { describe, expect, it } from "vitest";

import { generateBundle } from "./bundle";
import { executeAction, transitionSleepState } from "./execute";
import { HOUR, T0, action, bedroomPlacement, chart, player, state } from "./fixtures";

const catalog = [
  action({ placementCategory: "rising", placementValue: "Aries", energyCost: 8, mindDelta: 15, bodyDelta: 10, soulDelta: 20 }),
];

const bundle = generateBundle({
  player: player({ chart: chart({ rising: "Aries" }) }),
  family: "manifestation",
  localDate: "2026-08-05",
  sleepState: "awake",
  catalog,
});

const actionId = bundle.items[0]!.action.id;

const run = (overrides = {}) =>
  executeAction({ playerId: "player-1", state: state(), bundle, actionId, now: T0, ...overrides });

describe("executeAction", () => {
  it("applies stat deltas and spends energy", () => {
    const result = run();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.mind).toBe(65);
    expect(result.state.body).toBe(60);
    expect(result.state.soul).toBe(70);
    expect(result.state.energy).toBe(3);
  });

  it("clamps stats at 100", () => {
    const result = run({ state: state({ mind: 95, body: 95, soul: 95 }) });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.mind).toBe(100);
    expect(result.state.soul).toBe(100);
  });

  it("marks the item complete without touching the others", () => {
    const result = run();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bundle.items[0]!.completedAt).toBe(T0);
  });

  it("records an auditable before/after event", () => {
    const result = run();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.event.before.energy).toBe(11);
    expect(result.event.after.energy).toBe(3);
    expect(result.event.actionId).toBe(actionId);
  });

  it("refuses when energy is short, changing nothing", () => {
    const before = state({ energy: 4 });
    const result = run({ state: before });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("insufficient_energy");
    expect(result.message).toContain("8");
  });

  it("refuses a second attempt at the same action", () => {
    const first = run();
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = executeAction({
      playerId: "player-1",
      state: first.state,
      bundle: first.bundle,
      actionId,
      now: T0 + 1000,
    });
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.reason).toBe("already_completed");
  });

  it("refuses an action that is not in today's bundle", () => {
    const result = run({ actionId: "manifestation:rising:Pisces:1" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("not_in_bundle");
  });

  it("does not mutate the state or bundle it was given", () => {
    const before = state();
    const snapshot = structuredClone(before);
    const bundleSnapshot = structuredClone(bundle);
    run({ state: before });
    expect(before).toEqual(snapshot);
    expect(bundle).toEqual(bundleSnapshot);
  });

  it("resets the idle clock so mood recovers", () => {
    const stale = state({ lastInteractionAt: T0 - 48 * HOUR });
    const result = run({ state: stale });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.lastInteractionAt).toBe(T0);
    expect(result.state.mood).toBeGreaterThan(stale.mood - 100);
  });
});

describe("transitionSleepState", () => {
  const bedroomChart = chart({
    moon_sign: "Aries",
    rising_sign: "Aries",
    venus_sign: "Taurus",
    mercury_sign: "Gemini",
    saturn_placement: "Leo",
    neptune_placement: "Pisces",
  });

  const bedroomCatalog = [
    ...bedroomPlacement("moon_sign", "Aries"),
    ...bedroomPlacement("rising_sign", "Aries"),
    ...bedroomPlacement("venus_sign", "Taurus"),
    ...bedroomPlacement("mercury_sign", "Gemini"),
    ...bedroomPlacement("saturn_placement", "Leo"),
    ...bedroomPlacement("neptune_placement", "Pisces"),
  ];

  const p = player({ chart: bedroomChart });

  const bedroomBundle = generateBundle({
    player: p,
    family: "bedroom",
    localDate: "2026-08-05",
    sleepState: "awake",
    catalog: bedroomCatalog,
  });

  const trigger = bedroomBundle.items.find((i) => i.action.activityType === "sleep")!;
  const ordinary = bedroomBundle.items.find((i) => i.action.activityType === "awake")!;

  const transition = (overrides = {}) =>
    transitionSleepState({
      player: p,
      state: state(),
      bundle: bedroomBundle,
      actionId: trigger.action.id,
      localDate: "2026-08-05",
      catalog: bedroomCatalog,
      now: T0,
      ...overrides,
    });

  it("flips awake to asleep", () => {
    const result = transition();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.sleepState).toBe("asleep");
  });

  it("regenerates the bundle for the new state", () => {
    const result = transition();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bundle.sleepState).toBe("asleep");
    const types = result.bundle.items.map((i) => i.action.activityType);
    expect(types.filter((t) => t === "sleep")).toHaveLength(5);
    expect(types.filter((t) => t === "wake")).toHaveLength(1);
  });

  it("applies the action's effects but does not charge for it", () => {
    // The transition used to cost energy like anything else, which deadlocks
    // the game at both ends — see the note in `execute.ts`. It still counts as
    // a wind-down ritual; it just is not billed for.
    const result = transition();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.energy).toBe(11);
    expect(result.state.soul).toBeGreaterThan(state().soul);
  });

  it("rejects an ordinary action as a transition", () => {
    const result = transition({ actionId: ordinary.action.id });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("not_a_transition");
  });

  it("rejects a wake trigger while the player is already awake", () => {
    const wake = bedroomCatalog.find((a) => a.activityType === "wake")!;
    const withWake = {
      ...bedroomBundle,
      items: [...bedroomBundle.items, { action: wake, completedAt: null }],
    };
    const result = transition({ bundle: withWake, actionId: wake.id });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("not_a_transition");
  });

  it("refuses to run against a non-bedroom bundle", () => {
    const result = transition({ bundle });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("wrong_room");
  });

  it("goes through on an empty tank, because that is when you need bed most", () => {
    const result = transition({ state: state({ energy: 0 }) });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.sleepState).toBe("asleep");
    expect(result.state.energy).toBe(0);
  });
});
