import { describe, expect, it } from "vitest";

import catalogJson from "../content/generated/catalog.json";
import type { ContentAction } from "../content/types";
import { state } from "./fixtures";
import { currentNeed, familyStrengths, LOW_ENOUGH_TO_MENTION } from "./needs";

const catalog = catalogJson as unknown as ContentAction[];

describe("what each room is good for", () => {
  it("is measured from the content, not declared", () => {
    const strengths = familyStrengths(catalog);
    expect([...strengths.keys()].sort()).toEqual(["bedroom", "eating", "manifestation"]);
    for (const per of strengths.values()) {
      // Averages, so no room wins simply by having the most actions.
      expect(per.mind).toBeLessThan(100);
      expect(per.body).toBeLessThan(100);
      expect(per.soul).toBeLessThan(100);
    }
  });
});

describe("what is asking", () => {
  it("says nothing when nothing is low", () => {
    expect(currentNeed(state({ mind: 80, body: 80, soul: 80 }), catalog)).toBeNull();
  });

  it("says nothing on an ordinary day", () => {
    // Half of everything is normal. A marker that shows up at 50 would be on
    // almost always, and a signal that is always on is decoration.
    expect(currentNeed(state({ mind: 50, body: 50, soul: 50 }), catalog)).toBeNull();
  });

  it("picks out the lowest of the three", () => {
    const need = currentNeed(state({ mind: 15, body: 70, soul: 70 }), catalog);
    expect(need?.stat).toBe("mind");
  });

  it("only speaks once a stat is genuinely low", () => {
    expect(currentNeed(state({ mind: LOW_ENOUGH_TO_MENTION, body: 90, soul: 90 }), catalog)).toBeNull();
    expect(currentNeed(state({ mind: LOW_ENOUGH_TO_MENTION - 1, body: 90, soul: 90 }), catalog)).not.toBeNull();
  });

  it("names a room that exists", () => {
    for (const stat of ["mind", "body", "soul"] as const) {
      const need = currentNeed(state({ mind: 90, body: 90, soul: 90, [stat]: 5 }), catalog);
      if (need) expect(["manifestation", "eating", "bedroom"]).toContain(need.family);
    }
  });

  it("declines to point when two rooms serve it about equally", () => {
    // Sending someone across the house for a rounding error is worse than
    // saying nothing, so a near-tie produces no direction.
    const flat: ContentAction[] = [
      { ...catalog[0]!, contentFamily: "manifestation", mindDelta: 20, bodyDelta: 1, soulDelta: 1 },
      { ...catalog[0]!, contentFamily: "eating", mindDelta: 20, bodyDelta: 1, soulDelta: 1 },
    ];
    expect(currentNeed(state({ mind: 5, body: 90, soul: 90 }), flat)).toBeNull();
  });
});
