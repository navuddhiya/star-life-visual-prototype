import { describe, expect, it } from "vitest";

import { state } from "./fixtures";
import { applySelfCheck, needsSelfCheck, SELF_CHECK_PULL, stepToValue } from "./selfcheck";

const TODAY = "2026-08-18";

describe("the daily self-check", () => {
  it("maps five steps across the whole range", () => {
    expect(stepToValue(1)).toBe(0);
    expect(stepToValue(3)).toBe(50);
    expect(stepToValue(5)).toBe(100);
  });

  it("pulls towards your answer rather than setting it", () => {
    // Setting it would make a week of play irrelevant to one tap.
    const before = state({ mind: 50, body: 50, soul: 50 });
    const after = applySelfCheck(before, { mind: 5, body: 5, soul: 5 }, TODAY);
    expect(after.mind).toBe(50 + 50 * SELF_CHECK_PULL);
    expect(after.mind).toBeLessThan(100);
  });

  it("pulls down as readily as up", () => {
    const after = applySelfCheck(state({ mind: 80, body: 80, soul: 80 }), { mind: 1, body: 1, soul: 1 }, TODAY);
    expect(after.mind).toBeLessThan(80);
  });

  it("moves enough to be worth doing", () => {
    // The stats lose a quarter of themselves a day. A change smaller than that
    // is lost in the noise, which is what a tenth-pull would have been.
    const before = state({ mind: 50 });
    const after = applySelfCheck(before, { mind: 5, body: 3, soul: 3 }, TODAY);
    expect(after.mind - before.mind).toBeGreaterThan(8);
  });

  it("leaves the middle step almost alone", () => {
    const before = state({ mind: 50, body: 50, soul: 50 });
    const after = applySelfCheck(before, { mind: 3, body: 3, soul: 3 }, TODAY);
    expect(after.mind).toBe(50);
  });

  it("stays inside the stat range at both extremes", () => {
    const high = applySelfCheck(state({ mind: 100, body: 100, soul: 100 }), { mind: 5, body: 5, soul: 5 }, TODAY);
    const low = applySelfCheck(state({ mind: 0, body: 0, soul: 0 }), { mind: 1, body: 1, soul: 1 }, TODAY);
    for (const value of [high.mind, high.body, high.soul, low.mind, low.body, low.soul]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  it("is asked once a day and not again", () => {
    const before = state({});
    expect(needsSelfCheck(before, TODAY)).toBe(true);
    const after = applySelfCheck(before, { mind: 3, body: 3, soul: 3 }, TODAY);
    expect(needsSelfCheck(after, TODAY)).toBe(false);
    expect(needsSelfCheck(after, "2026-08-19")).toBe(true);
  });

  it("does not touch energy or mood", () => {
    // It is a report on how you feel, not a way to buy back a turn.
    const before = state({ energy: 7, mood: 12 });
    const after = applySelfCheck(before, { mind: 5, body: 5, soul: 5 }, TODAY);
    expect(after.energy).toBe(before.energy);
    expect(after.mood).toBe(before.mood);
  });
});
