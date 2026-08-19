import { describe, expect, it } from "vitest";

import type { ContentAction } from "../content/types";
import { budgetFor, stationState } from "./budget";
import type { BundleItem } from "./types";

const item = (energyCost: number, done = false): BundleItem => ({
  action: { id: `a${energyCost}${done}`, energyCost } as ContentAction,
  completedAt: done ? 1 : null,
});

describe("what a station's actions cost", () => {
  it("counts what is still on offer", () => {
    expect(budgetFor([item(3), item(4, true), item(5)], 22).offered).toBe(2);
  });

  it("fills the budget cheapest first, which is the honest ceiling", () => {
    // Not a recommendation to do the cheap ones — the largest number of things
    // that could still be done is the question a hotspot is answering.
    const b = budgetFor([item(9), item(3), item(4), item(8)], 10);
    expect(b.affordable).toBe(2);
    expect(b.cheapest).toBe(3);
  });

  it("stops when the energy runs out rather than skipping ahead", () => {
    expect(budgetFor([item(6), item(4), item(3)], 7).affordable).toBe(2);
    expect(budgetFor([item(6), item(4), item(3)], 6).affordable).toBe(1);
  });

  it("counts none when nothing is affordable, and still says how far off", () => {
    const b = budgetFor([item(5), item(7)], 3);
    expect(b.affordable).toBe(0);
    expect(b.cheapest).toBe(5);
  });

  it("has nothing to say about an empty station", () => {
    expect(budgetFor([], 22)).toEqual({ offered: 0, affordable: 0, cheapest: null });
  });
});

describe("how a station reads at a glance", () => {
  it("is done when everything here is done", () => {
    expect(stationState([item(3, true), item(4, true)], 22)).toBe("done");
    expect(stationState([], 22)).toBe("done");
  });

  it("is ready when there is something here you could do now", () => {
    expect(stationState([item(3), item(9)], 4)).toBe("ready");
  });

  it("is waiting when there is something here but not yet", () => {
    // The distinction the hotspot is drawn from: not "you have failed", just
    // "not now". Nothing is refused, it simply costs more than is in hand.
    expect(stationState([item(5), item(7)], 4)).toBe("waiting");
  });

  it("goes from waiting to ready the moment the energy arrives", () => {
    const items = [item(5), item(7)];
    expect(stationState(items, 4)).toBe("waiting");
    expect(stationState(items, 5)).toBe("ready");
  });

  it("ignores what has already been done here", () => {
    // A station whose only expensive action is finished is ready, not waiting.
    expect(stationState([item(20, true), item(2)], 3)).toBe("ready");
  });
});
