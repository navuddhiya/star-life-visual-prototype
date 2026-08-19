import { describe, expect, it } from "vitest";

import type { DayHistory } from "./days";
import { confidence, MIN_DAYS, observe } from "./learning";

/** A history where cooking days really do come out with a higher Body. */
function history(rows: Array<[cooked: boolean, body: number]>): DayHistory {
  return Object.fromEntries(
    rows.map(([cooked, body], i) => [
      `2026-08-${String(i + 1).padStart(2, "0")}`,
      { did: cooked ? { eating: 1 } : {}, mind: 50, body, soul: 50 },
    ]),
  );
}

describe("what your own days have told you", () => {
  it("says nothing until it has grounds", () => {
    const thin = history([
      [true, 80],
      [false, 40],
      [true, 78],
    ]);
    expect(Object.keys(thin).length).toBeLessThan(MIN_DAYS);
    expect(observe(thin)).toBeNull();
    expect(observe(undefined)).toBeNull();
    expect(observe({})).toBeNull();
  });

  it("finds the pattern the product owner asked for, in her words", () => {
    const found = observe(
      history([
        [true, 78],
        [false, 52],
        [true, 74],
        [false, 55],
        [true, 80],
        [false, 50],
      ]),
    );
    expect(found?.family).toBe("eating");
    expect(found?.stat).toBe("body");
    expect(found?.sentence).toBe("Your Body sits about 25 points higher on days you cook.");
  });

  it("says nothing when the gap is not worth mentioning", () => {
    const flat = history([
      [true, 52],
      [false, 50],
      [true, 51],
      [false, 50],
      [true, 53],
      [false, 51],
    ]);
    expect(observe(flat)).toBeNull();
  });

  it("says nothing when one side has almost no days", () => {
    // Five days of cooking and one day without is not a comparison.
    const lopsided = history([
      [true, 80],
      [true, 78],
      [true, 82],
      [true, 79],
      [true, 81],
      [false, 40],
    ]);
    expect(observe(lopsided)).toBeNull();
  });

  it("never reports a pattern in the unhelpful direction", () => {
    // "Your Body is lower on days you cook" is true, discouraging, and not
    // something an app about looking after yourself should volunteer.
    const worse = history([
      [true, 40],
      [false, 78],
      [true, 42],
      [false, 75],
      [true, 38],
      [false, 80],
    ]);
    expect(observe(worse)).toBeNull();
  });

  it("says one thing, and picks the widest gap when several qualify", () => {
    const days: DayHistory = {};
    for (let i = 0; i < 10; i += 1) {
      const cooked = i % 2 === 0;
      days[`2026-08-${String(i + 1).padStart(2, "0")}`] = {
        // Cooking days lift Body a lot and Soul a little.
        did: cooked ? { eating: 1 } : {},
        mind: 50,
        body: cooked ? 85 : 45,
        soul: cooked ? 60 : 52,
      };
    }
    const found = observe(days);
    expect(found?.stat).toBe("body");
    expect(found?.gap).toBe(40);
  });

  it("is honest about how much evidence it has", () => {
    const few = observe(
      history([
        [true, 78],
        [false, 52],
        [true, 74],
        [false, 55],
        [true, 80],
        [false, 50],
      ]),
    )!;
    expect(confidence(few)).toContain("hunch");
    expect(confidence({ ...few, withDays: 30, withoutDays: 30 })).toContain("real habit");
  });
});
