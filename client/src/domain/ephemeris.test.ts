import { Body } from "astronomy-engine";
import { describe, expect, it } from "vitest";

import { degreeInSign, longitudeAt, previousVisits, signAt, TRANSIT_BODIES } from "./ephemeris";

const at = (iso: string) => new Date(iso);

describe("the frame is tropical and geocentric", () => {
  it("puts the Sun at the Aries point on the March equinox", () => {
    // This is the definition of the tropical zero, so it is the one check that
    // proves the frame. A heliocentric or sidereal longitude fails it badly.
    const lon = longitudeAt(Body.Sun, at("2026-03-20T14:46:00Z"));
    expect(Math.min(lon, 360 - lon)).toBeLessThan(0.2);
  });

  it("puts the Sun where the calendar says", () => {
    // Tropical sign dates are fixed to the seasons, so these never drift.
    expect(signAt(Body.Sun, at("2026-01-15T12:00:00Z"))).toBe("Capricorn");
    expect(signAt(Body.Sun, at("2026-04-15T12:00:00Z"))).toBe("Aries");
    expect(signAt(Body.Sun, at("2026-08-18T12:00:00Z"))).toBe("Leo");
    expect(signAt(Body.Sun, at("2026-11-15T12:00:00Z"))).toBe("Scorpio");
  });

  it("crosses into the next sign at thirty degrees", () => {
    const degree = degreeInSign(Body.Sun, at("2026-08-18T12:00:00Z"));
    expect(degree).toBeGreaterThanOrEqual(0);
    expect(degree).toBeLessThan(30);
  });
});

describe("finding earlier visits", () => {
  const now = at("2026-08-18T12:00:00Z");

  it("finds the Moon's last three visits to a sign", () => {
    const sign = signAt(Body.Moon, now);
    const visits = previousVisits(Body.Moon, sign, now, 3);
    expect(visits).toHaveLength(3);

    for (const visit of visits) {
      expect(visit.entered.getTime()).toBeLessThan(now.getTime());
      expect(visit.left.getTime()).toBeGreaterThan(visit.entered.getTime());
      // The Moon holds a sign for two to three days.
      const days = (visit.left.getTime() - visit.entered.getTime()) / 86_400_000;
      expect(days).toBeGreaterThan(1.5);
      expect(days).toBeLessThan(3.5);
    }
  });

  it("returns them most recent first", () => {
    const sign = signAt(Body.Moon, now);
    const visits = previousVisits(Body.Moon, sign, now, 3);
    for (let i = 1; i < visits.length; i += 1) {
      expect(visits[i]!.entered.getTime()).toBeLessThan(visits[i - 1]!.entered.getTime());
    }
  });

  it("excludes the visit currently in progress", () => {
    // Otherwise the table would open with today, which is the one date the
    // player already knows about.
    const sign = signAt(Body.Moon, now);
    const visits = previousVisits(Body.Moon, sign, now, 3);
    for (const visit of visits) expect(visit.left.getTime()).toBeLessThan(now.getTime());
  });

  it("spaces the Moon's visits about a month apart", () => {
    const sign = signAt(Body.Moon, now);
    const [first, second] = previousVisits(Body.Moon, sign, now, 2);
    const gap = (first!.entered.getTime() - second!.entered.getTime()) / 86_400_000;
    expect(gap).toBeGreaterThan(26);
    expect(gap).toBeLessThan(30);
  });

  it("spaces the Sun's visits a year apart", () => {
    const sign = signAt(Body.Sun, now);
    const [first, second] = previousVisits(Body.Sun, sign, now, 2);
    const gap = (first!.entered.getTime() - second!.entered.getTime()) / 86_400_000;
    expect(gap).toBeGreaterThan(363);
    expect(gap).toBeLessThan(368);
  });

  it("returns fewer for a slow body rather than reaching past the window", () => {
    // Saturn takes about 29 years to come back round, so a sixty-year window
    // holds one or two prior eras and no amount of asking produces three.
    const sign = signAt(Body.Saturn, now);
    const visits = previousVisits(Body.Saturn, sign, now, 3);
    expect(visits.length).toBeLessThanOrEqual(2);
    for (const visit of visits) {
      expect(visit.entered.getTime()).toBeGreaterThan(now.getTime() - 61 * 365.25 * 86_400_000);
    }
  });

  it("treats a retrograde dip as one era, not three", () => {
    // A slow planet crosses a sign boundary three times over a few months.
    // Reported separately, "the last three times" would be one period from
    // decades ago wearing three dates — useless for spotting a pattern.
    const sign = signAt(Body.Saturn, now);
    const visits = previousVisits(Body.Saturn, sign, now, 3);
    for (let i = 1; i < visits.length; i += 1) {
      const gapYears =
        (visits[i - 1]!.entered.getTime() - visits[i]!.left.getTime()) / (365.25 * 86_400_000);
      expect(gapYears).toBeGreaterThan(20);
    }
  });

  it("finds nothing outside a window that is too short to contain anything", () => {
    const sign = signAt(Body.Jupiter, now);
    expect(previousVisits(Body.Jupiter, sign, now, 3, 2)).toHaveLength(0);
  });

  it("stays quick enough to run on a phone", () => {
    const started = performance.now();
    for (const meta of TRANSIT_BODIES) {
      previousVisits(meta.body, signAt(meta.body, now), now, 3);
    }
    expect(performance.now() - started).toBeLessThan(4000);
  });
});
