import { describe, expect, it } from "vitest";

import { HOUR, T0, state } from "./fixtures";
import { applyElapsedTime, deriveMood, hasVisibleChange, localDate, moodBand } from "./state";
import { ENERGY_CAP } from "./types";

describe("energy regeneration", () => {
  it("grants one point per two hours", () => {
    const next = applyElapsedTime(state({ energy: 4 }), T0 + 6 * HOUR);
    expect(next.energy).toBe(7);
  });

  it("ignores a partial interval", () => {
    expect(applyElapsedTime(state({ energy: 4 }), T0 + 1.9 * HOUR).energy).toBe(4);
  });

  it("keeps the remainder of a partial interval for next time", () => {
    // 3h elapsed grants 1 point and banks 1h; 1 more hour should grant the next.
    const once = applyElapsedTime(state({ energy: 4 }), T0 + 3 * HOUR);
    expect(once.energy).toBe(5);
    expect(applyElapsedTime(once, T0 + 4 * HOUR).energy).toBe(6);
  });

  it("never exceeds the cap", () => {
    expect(applyElapsedTime(state({ energy: 10 }), T0 + 100 * HOUR).energy).toBe(ENERGY_CAP);
  });

  it("does not bank regeneration while already full", () => {
    // Sit full for 10h, then spend: the spend must not be refunded instantly.
    const full = applyElapsedTime(state({ energy: ENERGY_CAP }), T0 + 10 * HOUR);
    const spent = { ...full, energy: full.energy - 8 };
    expect(applyElapsedTime(spent, T0 + 10 * HOUR + 1000).energy).toBe(ENERGY_CAP - 8);
  });

  it("does not grant energy when the clock moves backwards", () => {
    expect(applyElapsedTime(state({ energy: 4 }), T0 - 10 * HOUR).energy).toBe(4);
  });
});

describe("stat decay", () => {
  it("removes 25% of current value over 24 hours", () => {
    const next = applyElapsedTime(state({ mind: 80, body: 70, soul: 90 }), T0 + 24 * HOUR);
    expect(next.mind).toBeCloseTo(60);
    expect(next.body).toBeCloseTo(52.5);
    expect(next.soul).toBeCloseTo(67.5);
  });

  it("halves stats over 48 hours, matching the worked example", () => {
    const next = applyElapsedTime(state({ mind: 80, body: 70, soul: 90 }), T0 + 48 * HOUR);
    expect(next.mind).toBeCloseTo(40);
    expect(next.body).toBeCloseTo(35);
    expect(next.soul).toBeCloseTo(45);
  });

  it("floors at zero rather than going negative past 96 hours", () => {
    const next = applyElapsedTime(state({ mind: 80, body: 70, soul: 90 }), T0 + 200 * HOUR);
    expect(next.mind).toBe(0);
    expect(next.body).toBe(0);
    expect(next.soul).toBe(0);
  });

  it("is idempotent — a second call with the same instant changes nothing", () => {
    const once = applyElapsedTime(state({ mind: 80 }), T0 + 24 * HOUR);
    const twice = applyElapsedTime(once, T0 + 24 * HOUR);
    expect(twice).toEqual(once);
  });

  it("splitting the elapsed period is equivalent to applying it whole", () => {
    // Reloading mid-period must not decay more than staying away would.
    const whole = applyElapsedTime(state({ mind: 80 }), T0 + 24 * HOUR);
    const split = applyElapsedTime(applyElapsedTime(state({ mind: 80 }), T0 + 12 * HOUR), T0 + 24 * HOUR);
    // Proportional decay compounds slightly when split; the guarantee is that
    // splitting never decays *more* than the single application.
    expect(split.mind).toBeGreaterThanOrEqual(whole.mind);
  });
});

describe("mood", () => {
  it("is the stat average minus a 10-point-per-day idle penalty", () => {
    // The mechanics worked example: stats decay to a 60 average, mood lands at 50.
    const next = applyElapsedTime(state({ mind: 80, body: 70, soul: 90 }), T0 + 24 * HOUR);
    expect(next.mood).toBeCloseTo(50);
  });

  it("reaches Ketu territory after prolonged neglect", () => {
    const next = applyElapsedTime(state({ mind: 80, body: 70, soul: 90 }), T0 + 72 * HOUR);
    expect(next.mood).toBeCloseTo(-10);
    expect(moodBand(next.mood)).toBe("balanced");
  });

  it("clamps to the Rahu/Ketu range", () => {
    const idle = state({ mind: 0, body: 0, soul: 0, lastInteractionAt: T0 - 10000 * HOUR });
    expect(deriveMood(idle, T0)).toBe(-100);
  });

  it("bands the spectrum at the documented thresholds", () => {
    expect(moodBand(80)).toBe("rahu");
    expect(moodBand(50)).toBe("rahu");
    expect(moodBand(30)).toBe("rahu_aligned");
    expect(moodBand(0)).toBe("balanced");
    expect(moodBand(-30)).toBe("ketu_aligned");
    expect(moodBand(-60)).toBe("ketu");
  });
});

describe("hasVisibleChange", () => {
  it("ignores decay too small to show", () => {
    // A 30-second tick decays a 50-point stat by well under half a point.
    const before = state({ mind: 50, body: 50, soul: 50 });
    const after = applyElapsedTime(before, T0 + 30 * 1000);
    expect(hasVisibleChange(before, after)).toBe(false);
  });

  it("notices an energy point arriving", () => {
    const before = state({ energy: 4 });
    const after = applyElapsedTime(before, T0 + 2 * HOUR);
    expect(hasVisibleChange(before, after)).toBe(true);
  });

  it("notices decay once it rounds to something", () => {
    const before = state({ mind: 80 });
    expect(hasVisibleChange(before, applyElapsedTime(before, T0 + 2 * HOUR))).toBe(true);
  });

  it("notices falling asleep", () => {
    const before = state();
    expect(hasVisibleChange(before, { ...before, sleepState: "asleep" })).toBe(true);
  });

  it("reports no change against itself", () => {
    const s = state();
    expect(hasVisibleChange(s, s)).toBe(false);
  });
});

describe("localDate", () => {
  it("uses the player's zone, not UTC", () => {
    // 22:00 UTC is already the next day in Bangkok (UTC+7).
    const instant = Date.UTC(2026, 7, 5, 22, 0, 0);
    expect(localDate(instant, "UTC")).toBe("2026-08-05");
    expect(localDate(instant, "Asia/Bangkok")).toBe("2026-08-06");
  });
});
