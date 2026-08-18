/**
 * Where the planets actually are, and when they were last here.
 *
 * Everything else in this app works from signs the player typed in once. This
 * is the first part that has to know real sky, because a transit is a fact
 * about today and the whole point of the journal is to line today up against
 * the last few times the same thing was overhead.
 *
 * Tropical, to match the rest of the product: ecliptic longitude measured from
 * the vernal equinox, which is what `Ecliptic(GeoVector(...))` returns. The
 * frame matters — `EclipticLongitude` in the same library is heliocentric, and
 * using it would put every planet in the wrong sign.
 *
 * Geocentric, because a transit is what is overhead from here.
 */

import { Body, Ecliptic, GeoVector } from "astronomy-engine";

import { ZODIAC_SIGNS, type ZodiacSign } from "../content/types";

/**
 * The bodies worth tracking, with how long each takes to cross one sign.
 *
 * The dwell time is what makes a body searchable: it sets how coarsely we can
 * step back through time without stepping over an entire visit. Halved again
 * when sampling, so a retrograde dip in and out of a sign is not missed.
 */
export const TRANSIT_BODIES = [
  { key: "moon", body: Body.Moon, label: "Moon", dwellDays: 2.3 },
  { key: "sun", body: Body.Sun, label: "Sun", dwellDays: 30.4 },
  { key: "mercury", body: Body.Mercury, label: "Mercury", dwellDays: 25 },
  { key: "venus", body: Body.Venus, label: "Venus", dwellDays: 25 },
  { key: "mars", body: Body.Mars, label: "Mars", dwellDays: 55 },
  { key: "jupiter", body: Body.Jupiter, label: "Jupiter", dwellDays: 361 },
  { key: "saturn", body: Body.Saturn, label: "Saturn", dwellDays: 880 },
] as const;

export type TransitBodyKey = (typeof TRANSIT_BODIES)[number]["key"];

const DAY_MS = 86_400_000;

/** How far back a search will ever look: about a lifetime. */
export const SEARCH_WINDOW_YEARS = 60;

export function bodyByKey(key: TransitBodyKey) {
  return TRANSIT_BODIES.find((b) => b.key === key)!;
}

/** Tropical geocentric ecliptic longitude, 0-360, measured from the equinox. */
export function longitudeAt(body: Body, when: Date): number {
  const lon = Ecliptic(GeoVector(body, when, true)).elon;
  return ((lon % 360) + 360) % 360;
}

export function signOfLongitude(longitude: number): ZodiacSign {
  return ZODIAC_SIGNS[Math.floor((((longitude % 360) + 360) % 360) / 30)]!;
}

export function signAt(body: Body, when: Date): ZodiacSign {
  return signOfLongitude(longitudeAt(body, when));
}

/** Degrees into the current sign, for showing how far through a transit it is. */
export function degreeInSign(body: Body, when: Date): number {
  return longitudeAt(body, when) % 30;
}

export interface Visit {
  /** When the body entered the sign. */
  entered: Date;
  /** When it left. Always set: the visit in progress is never returned. */
  left: Date;
}

/**
 * Narrow a known sign change down to the hour it happened.
 *
 * Bisection rather than a finer scan: a body crosses a sign boundary once
 * within the bracket, so halving converges in about a dozen steps whatever the
 * body, where a linear walk at hourly resolution would take thousands.
 */
function boundaryBetween(body: Body, inside: Date, outside: Date, sign: ZodiacSign): Date {
  let a = outside.getTime();
  let b = inside.getTime();

  for (let i = 0; i < 40 && Math.abs(b - a) > 3_600_000; i += 1) {
    const mid = (a + b) / 2;
    if (signAt(body, new Date(mid)) === sign) b = mid;
    else a = mid;
  }
  return new Date(b);
}

/**
 * The last `count` times this body was in this sign, most recent first.
 *
 * Walks backwards in steps sized to the body, stopping as soon as it has
 * enough — so the Moon costs a few months of sampling and Saturn costs
 * decades, but neither costs the whole window unless it has to.
 *
 * Retrograde visits are reported separately rather than merged. A planet that
 * enters a sign, backs out and returns really did visit twice, and for someone
 * tracking what was happening in their life at the time, those are two
 * different fortnights.
 */
export function previousVisits(
  body: Body,
  sign: ZodiacSign,
  before: Date,
  count: number,
  windowYears = SEARCH_WINDOW_YEARS,
): Visit[] {
  const meta = TRANSIT_BODIES.find((b) => b.body === body);
  const step = Math.max(0.25, (meta?.dwellDays ?? 30) / 6) * DAY_MS;
  const floor = before.getTime() - windowYears * 365.25 * DAY_MS;

  /**
   * A retrograde dip out of a sign and straight back in is one era, not two.
   *
   * Saturn crossing a sign boundary typically does it three times over a few
   * months, and reporting those as "the last three times" would fill the table
   * with one long-ago period wearing three dates. Anything separated by less
   * than the body's own dwell time is the same visit interrupted.
   */
  const mergeWithin = (meta?.dwellDays ?? 30) * DAY_MS;

  const inSignNow = signAt(body, before) === sign;

  // Collect raw runs first, merge second, and only then drop the era in
  // progress. Skipping the current run during the walk was wrong: a slow
  // planet's first pass through a sign is separated from the pass happening
  // now by a retrograde dip, and with the current run held out of the list
  // there was nothing for that first pass to merge into. Saturn reported the
  // front half of this very era as though it were a previous one.
  //
  // A few extra runs are gathered because merging collapses them.
  const runs: Array<{ entered: Date; left: Date }> = [];
  let cursor = before.getTime();
  let insideHere = inSignNow;
  let pendingLeft: Date | null = inSignNow ? before : null;

  while (cursor > floor && runs.length < count + 4) {
    const earlier = cursor - step;
    const insideEarlier = signAt(body, new Date(earlier)) === sign;

    if (insideEarlier && !insideHere) {
      // Inside earlier, outside here: it left between the two.
      pendingLeft = boundaryBetween(body, new Date(earlier), new Date(cursor), sign);
    } else if (!insideEarlier && insideHere) {
      // Outside earlier, inside here: it entered between the two.
      const entered = boundaryBetween(body, new Date(cursor), new Date(earlier), sign);
      if (pendingLeft) runs.push({ entered, left: pendingLeft });
      pendingLeft = null;
    }

    insideHere = insideEarlier;
    cursor = earlier;
  }

  const merged: Visit[] = [];
  for (const run of runs) {
    const latest = merged[merged.length - 1];
    if (latest && latest.entered.getTime() - run.left.getTime() < mergeWithin) {
      latest.entered = run.entered;
    } else {
      merged.push({ ...run });
    }
  }

  const from = inSignNow ? 1 : 0;
  return merged.slice(from, from + count);
}
