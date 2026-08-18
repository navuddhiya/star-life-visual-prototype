import { describe, expect, it } from "vitest";

import { absenceSince, describeAbsence, isNightAt, localHour } from "./daylight";

/** 2026-08-18T12:00:00Z, a Tuesday noon in UTC. */
const NOON_UTC = Date.UTC(2026, 7, 18, 12, 0, 0);
const HOUR = 3_600_000;

describe("the local hour", () => {
  it("is read in the player's own zone, not the machine's", () => {
    expect(localHour(NOON_UTC, "UTC")).toBe(12);
    expect(localHour(NOON_UTC, "Asia/Bangkok")).toBe(19);
    expect(localHour(NOON_UTC, "America/Toronto")).toBe(8);
  });

  it("reports midnight as zero", () => {
    expect(localHour(Date.UTC(2026, 7, 18, 0, 0, 0), "UTC")).toBe(0);
  });
});

describe("night", () => {
  it("falls at dusk and lifts at dawn", () => {
    const at = (hour: number) => isNightAt(Date.UTC(2026, 7, 18, hour, 30), "UTC");
    expect(at(5)).toBe(true);
    expect(at(6)).toBe(false);
    expect(at(12)).toBe(false);
    expect(at(18)).toBe(false);
    expect(at(19)).toBe(true);
    expect(at(23)).toBe(true);
  });

  it("is the player's night, not the server's", () => {
    // Noon in London is evening in Bangkok. Someone in Thailand should get a
    // dark window while someone in Britain does not.
    expect(isNightAt(NOON_UTC, "Asia/Bangkok")).toBe(true);
    expect(isNightAt(NOON_UTC, "Europe/London")).toBe(false);
  });
});

describe("absence", () => {
  it("says nothing about a short gap", () => {
    expect(absenceSince(NOON_UTC - 3 * HOUR, NOON_UTC).noticeable).toBe(false);
  });

  it("notices a day away", () => {
    const gap = absenceSince(NOON_UTC - 26 * HOUR, NOON_UTC);
    expect(gap.noticeable).toBe(true);
    expect(gap.days).toBe(1);
  });

  it("counts whole days", () => {
    expect(absenceSince(NOON_UTC - 75 * HOUR, NOON_UTC).days).toBe(3);
  });

  it("treats a clock that has gone backwards as no time at all", () => {
    const gap = absenceSince(NOON_UTC + 5 * HOUR, NOON_UTC);
    expect(gap.hours).toBe(0);
    expect(gap.noticeable).toBe(false);
  });

  it("phrases it without reproach", () => {
    // The wording is the feature. A self-care app that opens with a telling-off
    // is worse than one that says nothing at all.
    const said = [21, 30, 75].map((h) => describeAbsence(absenceSince(NOON_UTC - h * HOUR, NOON_UTC)));
    expect(said).toEqual(["Back after a while", "Back after a day", "Back after 3 days"]);
    for (const line of said) {
      expect(line).not.toMatch(/should|forgot|neglect|miss|sorry|finally/i);
    }
  });
});
