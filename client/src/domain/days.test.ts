import { describe, expect, it } from "vitest";

import { closeDay, datesIn, doneToday, HISTORY_DAYS, isClosed, recordAction } from "./days";
import { createInitialState } from "./state";

const state = (over: Partial<ReturnType<typeof createInitialState>> = {}) => ({
  ...createInitialState(0),
  ...over,
});

describe("the record of days", () => {
  it("counts what was done, by family", () => {
    let days = recordAction(undefined, "2026-08-19", "eating", state({ body: 61 }));
    days = recordAction(days, "2026-08-19", "eating", state({ body: 68 }));
    days = recordAction(days, "2026-08-19", "manifestation", state({ body: 68, mind: 55 }));

    expect(days["2026-08-19"]!.did).toEqual({ eating: 2, manifestation: 1 });
    expect(doneToday(days, "2026-08-19")).toBe(3);
    expect(doneToday(days, "2026-08-20")).toBe(0);
  });

  it("keeps the stats as they stood after the last thing done", () => {
    let days = recordAction(undefined, "2026-08-19", "eating", state({ body: 61 }));
    days = recordAction(days, "2026-08-19", "eating", state({ body: 74 }));
    expect(days["2026-08-19"]!.body).toBe(74);
  });

  it("keeps days apart", () => {
    let days = recordAction(undefined, "2026-08-18", "eating", state());
    days = recordAction(days, "2026-08-19", "bedroom", state());
    expect(datesIn(days)).toEqual(["2026-08-18", "2026-08-19"]);
  });

  it("closes a day once and keeps the first closing", () => {
    // A second visit to the bedroom must not reopen and re-close today, or the
    // sheet comes back every time she walks in.
    const first = closeDay(undefined, "2026-08-19", state(), 1000);
    const again = closeDay(first, "2026-08-19", state(), 9999);
    expect(first["2026-08-19"]!.closedAt).toBe(1000);
    expect(again["2026-08-19"]!.closedAt).toBe(1000);
    expect(again).toBe(first);
  });

  it("can close a day nothing was done in", () => {
    // A day you left alone is still a day, and it still ends.
    const days = closeDay(undefined, "2026-08-19", state({ mind: 40 }), 1000);
    expect(isClosed(days, "2026-08-19")).toBe(true);
    expect(doneToday(days, "2026-08-19")).toBe(0);
    expect(days["2026-08-19"]!.mind).toBe(40);
  });

  it("goes on recording after a day is closed", () => {
    // Bedtime is not a lock. Someone who gets up again is still living today.
    let days = closeDay(undefined, "2026-08-19", state(), 1000);
    days = recordAction(days, "2026-08-19", "bedroom", state({ soul: 70 }));
    expect(days["2026-08-19"]!.closedAt).toBe(1000);
    expect(days["2026-08-19"]!.soul).toBe(70);
  });

  it("stays a file rather than an archive", () => {
    let days = {};
    for (let i = 0; i < HISTORY_DAYS + 40; i += 1) {
      const date = new Date(Date.UTC(2020, 0, 1 + i)).toISOString().slice(0, 10);
      days = recordAction(days, date, "eating", state());
    }
    const dates = datesIn(days);
    expect(dates.length).toBe(HISTORY_DAYS);
    // The oldest go, not the newest.
    expect(dates[dates.length - 1]).toBe(
      new Date(Date.UTC(2020, 0, HISTORY_DAYS + 40)).toISOString().slice(0, 10),
    );
  });

  it("says nothing about a record that has none", () => {
    expect(isClosed(undefined, "2026-08-19")).toBe(false);
    expect(doneToday(undefined, "2026-08-19")).toBe(0);
    expect(datesIn(undefined)).toEqual([]);
  });
});
