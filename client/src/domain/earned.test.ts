import { describe, expect, it } from "vitest";

import {
  allowanceLeft,
  DAILY_EARN_CAP,
  describeEarning,
  grantFor,
  POINTS_PER_ENERGY,
} from "./earned";
import { earnedToday, recordEarned } from "./days";
import { createInitialState } from "./state";
import { ENERGY_CAP } from "./types";

const state = createInitialState(0);

describe("what points are worth", () => {
  it("pays a point of energy for a hundred points", () => {
    expect(grantFor(100, 0, 0)).toEqual({ granted: 1, spent: 100, reason: "paid" });
    expect(grantFor(POINTS_PER_ENERGY * 3, 0, 0).granted).toBe(3);
  });

  it("pays nothing for a partial hundred, and charges nothing for it", () => {
    const grant = grantFor(99, 0, 0);
    expect(grant.granted).toBe(0);
    expect(grant.spent).toBe(0);
    expect(grant.reason).toBe("not_enough_points");
  });

  it("keeps the remainder unspent, so points are never quietly lost", () => {
    // A run at 250 has two points to collect and fifty still owed towards the
    // third; charging for all 250 would swallow them.
    expect(grantFor(250, 0, 0)).toEqual({ granted: 2, spent: 200, reason: "paid" });
  });
});

describe("the daily cap, which is what stops it being a grind", () => {
  it("never pays more than the day's allowance in one go", () => {
    // Energy is the scarcity that makes choosing between today's actions mean
    // anything. A loop that pays without limit removes it.
    const grant = grantFor(POINTS_PER_ENERGY * 20, 0, 0);
    expect(grant.granted).toBe(DAILY_EARN_CAP);
    expect(grant.spent).toBe(DAILY_EARN_CAP * POINTS_PER_ENERGY);
  });

  it("stops paying once the day is spent, however good the run", () => {
    const grant = grantFor(POINTS_PER_ENERGY * 5, DAILY_EARN_CAP, 0);
    expect(grant.granted).toBe(0);
    expect(grant.reason).toBe("day_spent");
  });

  it("counts a second run against the same day", () => {
    let days = recordEarned(undefined, "2026-08-20", 3, state);
    expect(allowanceLeft(earnedToday(days, "2026-08-20"))).toBe(DAILY_EARN_CAP - 3);
    // A fresh run cannot start the allowance over.
    expect(grantFor(POINTS_PER_ENERGY * 4, earnedToday(days, "2026-08-20"), 0).granted).toBe(
      DAILY_EARN_CAP - 3,
    );
    days = recordEarned(days, "2026-08-20", 1, state);
    expect(grantFor(POINTS_PER_ENERGY * 4, earnedToday(days, "2026-08-20"), 0).granted).toBe(0);
  });

  it("starts again tomorrow", () => {
    const days = recordEarned(undefined, "2026-08-20", DAILY_EARN_CAP, state);
    expect(earnedToday(days, "2026-08-21")).toBe(0);
    expect(grantFor(POINTS_PER_ENERGY, earnedToday(days, "2026-08-21"), 0).granted).toBe(1);
  });
});

describe("a full tank", () => {
  it("pays nothing, because there is nowhere to put it", () => {
    const grant = grantFor(POINTS_PER_ENERGY * 2, 0, ENERGY_CAP);
    expect(grant.granted).toBe(0);
    expect(grant.reason).toBe("already_full");
  });

  it("does not charge the day's allowance for it", () => {
    // Losing today's four because you happened to be rested would punish you
    // for having looked after her, which is the wrong lesson for this app.
    expect(grantFor(POINTS_PER_ENERGY * 2, 0, ENERGY_CAP).spent).toBe(0);
  });

  it("pays only into the room there is", () => {
    const grant = grantFor(POINTS_PER_ENERGY * 4, 0, ENERGY_CAP - 1);
    expect(grant.granted).toBe(1);
    expect(grant.spent).toBe(POINTS_PER_ENERGY);
  });
});

describe("how it is said", () => {
  it("says how far the next point is and how much is left", () => {
    expect(describeEarning(1, 40)).toBe("60 points to the next, 3 more available today.");
  });

  it("says the day is done without telling you to stop", () => {
    // Play on. It just stops paying — which is different from being shut out.
    expect(describeEarning(DAILY_EARN_CAP, 500)).toContain("Play on");
  });

  it("never celebrates", () => {
    const said = [describeEarning(0, 0), describeEarning(2, 250), describeEarning(DAILY_EARN_CAP, 0)];
    for (const line of said) expect(line).not.toMatch(/!|congrat|well done|amazing|great/i);
  });
});
