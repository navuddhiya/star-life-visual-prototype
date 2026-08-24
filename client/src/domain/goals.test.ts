import { describe, expect, it } from "vitest";

import type { HouseOrdinal } from "../content/types";
import type { TransitBodyKey } from "./ephemeris";
import {
  describeGoals,
  dueDateFor,
  HORIZON_BODIES,
  HORIZONS,
  isDone,
  isLapsed,
  isOpen,
  makeGoal,
  sortGoals,
  suggestionsFor,
  type Goal,
} from "./goals";
import type { Transit } from "./transits";

const transit = (key: TransitBodyKey, house: HouseOrdinal): Transit => ({
  key,
  label: key[0]!.toUpperCase() + key.slice(1),
  sign: "Virgo",
  house,
  degree: 12,
  id: `${key}:Virgo`,
});

const ALL: Transit[] = [
  transit("moon", "4th"),
  transit("sun", "6th"),
  transit("mercury", "3rd"),
  transit("venus", "2nd"),
  transit("mars", "6th"),
  transit("jupiter", "9th"),
  transit("saturn", "10th"),
];

const goal = (over: Partial<Goal> = {}): Goal => ({
  id: "g1",
  text: "Start the thing",
  horizon: "month",
  transitId: "mars:Virgo",
  headline: "Mars in Virgo — your 6th house",
  setOn: "2026-08-24",
  dueBy: "2026-08-31",
  ...over,
});

describe("which bodies can set which horizon", () => {
  it("lets only the Moon speak for today", () => {
    // It crosses a sign in two and a bit days. Anything slower is not talking
    // about today, and anything faster does not exist.
    expect(HORIZON_BODIES.day).toEqual(["moon"]);
    const offered = suggestionsFor(ALL, "day");
    expect(new Set(offered.map((s) => s.body))).toEqual(new Set(["moon"]));
  });

  it("gives the month to the bodies that take about a month", () => {
    expect(new Set(suggestionsFor(ALL, "month").map((s) => s.body))).toEqual(
      new Set(["sun", "mercury", "venus", "mars"]),
    );
  });

  it("gives the year to the two slow ones", () => {
    // Setting a year by the Moon would be setting it by weather.
    expect(new Set(suggestionsFor(ALL, "year").map((s) => s.body))).toEqual(
      new Set(["jupiter", "saturn"]),
    );
  });

  it("uses every body exactly once across the three horizons", () => {
    const used = HORIZONS.flatMap((h) => HORIZON_BODIES[h]);
    expect(new Set(used).size).toBe(used.length);
    expect(used).toHaveLength(7);
  });
});

describe("what it offers", () => {
  it("gives a real choice at each horizon rather than one decree", () => {
    for (const horizon of HORIZONS) {
      expect(suggestionsFor(ALL, horizon).length, horizon).toBeGreaterThanOrEqual(3);
    }
  });

  it("names the transit that asked, on every one", () => {
    for (const suggestion of suggestionsFor(ALL, "month")) {
      expect(suggestion.headline).toContain("your");
      expect(suggestion.transitId).toContain(":");
    }
  });

  it("composes the house into the sentence rather than leaving a slot", () => {
    const offered = suggestionsFor([transit("mars", "6th")], "month");
    expect(offered.every((s) => !s.text.includes("{field}"))).toBe(true);
    expect(offered.some((s) => s.text.includes("your routine and your body"))).toBe(true);
  });

  it("changes what it offers when the house changes", () => {
    const sixth = suggestionsFor([transit("mars", "6th")], "month").map((s) => s.text);
    const seventh = suggestionsFor([transit("mars", "7th")], "month").map((s) => s.text);
    expect(sixth).not.toEqual(seventh);
  });

  it("only ever suggests the constructive expression", () => {
    // A transit has more than one outlet and the destructive one is real. It is
    // not something an app about looking after yourself hands anybody.
    const all = HORIZONS.flatMap((h) => suggestionsFor(ALL, h).map((s) => s.text));
    for (const text of all) {
      expect(text, text).not.toMatch(/\b(avoid|stop worrying|don't|never|fail|lose|argue with)\b/i);
      // Every one is something to do, so every one starts with a verb.
      expect(text[0], text).toBe(text[0]!.toUpperCase());
    }
  });

  it("offers nothing when the chart cannot place a house", () => {
    expect(suggestionsFor([], "day")).toEqual([]);
  });

  it("gives every suggestion a stable id", () => {
    const once = suggestionsFor(ALL, "month").map((s) => s.id);
    expect(new Set(once).size).toBe(once.length);
    expect(suggestionsFor(ALL, "month").map((s) => s.id)).toEqual(once);
  });
});

describe("when a goal is due", () => {
  it("gives a daily goal today", () => {
    expect(dueDateFor("day", "2026-08-24")).toBe("2026-08-24");
  });

  it("gives a monthly goal the end of its month, and knows about February", () => {
    expect(dueDateFor("month", "2026-08-24")).toBe("2026-08-31");
    expect(dueDateFor("month", "2026-02-10")).toBe("2026-02-28");
    // 2028 is a leap year.
    expect(dueDateFor("month", "2028-02-10")).toBe("2028-02-29");
  });

  it("gives a yearly goal the end of its year", () => {
    expect(dueDateFor("year", "2026-08-24")).toBe("2026-12-31");
  });

  it("keeps the transit's wording, so it reads back years later", () => {
    const made = makeGoal(
      suggestionsFor([transit("saturn", "10th")], "year")[0]!,
      "year",
      "2026-08-24",
      1000,
    );
    expect(made.headline).toBe("Saturn in Virgo — your 10th house");
    expect(made.dueBy).toBe("2026-12-31");
    expect(isDone(made)).toBe(false);
  });
});

describe("how a goal stands", () => {
  it("is open until it is done or its window closes", () => {
    const live = goal();
    expect(isOpen(live, "2026-08-24")).toBe(true);
    expect(isLapsed(live, "2026-08-24")).toBe(false);
    expect(isLapsed(live, "2026-09-01")).toBe(true);
    expect(isOpen(live, "2026-09-01")).toBe(false);
  });

  it("counts a done goal as done however late the day is", () => {
    const done = goal({ completedAt: 5 });
    expect(isDone(done)).toBe(true);
    expect(isLapsed(done, "2027-01-01")).toBe(false);
  });

  it("puts what is still live on top, soonest first", () => {
    const sorted = sortGoals(
      [
        goal({ id: "done", completedAt: 9 }),
        goal({ id: "later", dueBy: "2026-08-31" }),
        goal({ id: "lapsed", dueBy: "2026-08-01" }),
        goal({ id: "sooner", dueBy: "2026-08-25" }),
      ],
      "2026-08-24",
    );
    expect(sorted.map((g) => g.id)).toEqual(["sooner", "later", "done", "lapsed"]);
  });

  it("says how it is going without praising or scolding", () => {
    expect(describeGoals([], "2026-08-24")).toBe("Nothing set yet.");
    expect(describeGoals([goal()], "2026-08-24")).toBe("1 still running.");
    expect(describeGoals([goal(), goal({ id: "b", completedAt: 1 })], "2026-08-24")).toBe(
      "1 still running, 1 done.",
    );
    for (const said of [describeGoals([goal({ completedAt: 1 })], "2026-08-24")]) {
      expect(said).not.toMatch(/!|well done|great|keep it up/i);
    }
  });
});
