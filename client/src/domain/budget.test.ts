import { describe, expect, it } from "vitest";

import type { ContentAction } from "../content/types";
import { budgetFor, dayBudget, describeBudget } from "./budget";
import type { BundleItem, DailyBundle } from "./types";

const item = (energyCost: number, done = false): BundleItem => ({
  action: { id: `a${energyCost}${done}`, energyCost } as ContentAction,
  completedAt: done ? 1 : null,
});

const bundle = (localDate: string, items: BundleItem[]): DailyBundle => ({
  family: "eating",
  localDate,
  sleepState: null,
  items,
});

describe("what the energy will actually buy", () => {
  it("counts what is still on offer and what is done", () => {
    const b = budgetFor([item(3), item(4, true), item(5)], 22);
    expect(b.offered).toBe(2);
    expect(b.done).toBe(1);
  });

  it("fills the budget cheapest first, which is the honest ceiling", () => {
    // Not a recommendation to do the cheap ones — the largest number of things
    // that could still be done is what a player wants to know.
    const b = budgetFor([item(9), item(3), item(4), item(8)], 10);
    expect(b.affordable).toBe(2);
    expect(b.cheapest).toBe(3);
  });

  it("stops at the point the money runs out rather than skipping ahead", () => {
    // Six then four then three would be three things for thirteen; cheapest
    // first is the same three for the same thirteen. What must never happen is
    // counting a cheap one that a spent budget could no longer reach.
    expect(budgetFor([item(6), item(4), item(3)], 7).affordable).toBe(2);
    expect(budgetFor([item(6), item(4), item(3)], 6).affordable).toBe(1);
  });

  it("counts none when nothing is affordable, and says how far off", () => {
    const b = budgetFor([item(5), item(7)], 3);
    expect(b.affordable).toBe(0);
    expect(describeBudget(b)).toBe("Not enough for anything yet — the cheapest is 5.");
  });

  it("adds up every room, because the choice spans the whole flat", () => {
    const b = dayBudget(
      {
        eating: bundle("2026-08-19", [item(3), item(4)]),
        manifestation: bundle("2026-08-19", [item(5), item(6, true)]),
        bedroom: bundle("2026-08-19", [item(2)]),
      },
      10,
      "2026-08-19",
    );
    expect(b.offered).toBe(4);
    expect(b.done).toBe(1);
    // 2 + 3 + 4 = 9, and the 5 would take it to 14.
    expect(b.affordable).toBe(3);
  });

  it("ignores a bundle left over from another day", () => {
    const b = dayBudget(
      {
        eating: bundle("2026-08-19", [item(3)]),
        bedroom: bundle("2026-08-18", [item(3), item(3)]),
      },
      22,
      "2026-08-19",
    );
    expect(b.offered).toBe(1);
  });

  it("says it as a number of things, not as a proportion", () => {
    expect(describeBudget(budgetFor([item(3), item(4), item(5)], 22))).toBe("Enough for all 3.");
    expect(describeBudget(budgetFor([item(3), item(4), item(5)], 8))).toBe("Enough for 2 of 3.");
    expect(describeBudget(budgetFor([item(3, true)], 22))).toBe("Nothing left on offer today.");
  });
});
