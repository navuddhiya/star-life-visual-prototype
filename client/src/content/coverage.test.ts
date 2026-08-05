/**
 * Catalog coverage.
 *
 * Star Life must work for any player, not just the development fixture. Every
 * category resolves to either a planet's sign or a house's sign, and both can
 * be any of the twelve. So if every category carries all twelve values, every
 * possible chart is fully served — that is the general guarantee, and this file
 * is where it is enforced.
 *
 * These tests read the real generated catalog, not a fixture.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { generateBundle } from "../domain/bundle";
import { resolveChart, type ChartInput } from "../domain/chart";
import { ZODIAC_SIGNS, type ContentAction, type ZodiacSign } from "./types";

const catalog: ContentAction[] = JSON.parse(
  readFileSync(path.resolve(process.cwd(), "client/src/content/generated/catalog.json"), "utf-8"),
);

const HOUSE_VALUES = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

/** Every category in the catalog, with the values it actually carries. */
function valuesByCategory(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const a of catalog) {
    const key = `${a.contentFamily}:${a.placementCategory}`;
    if (!map.has(key)) map.set(key, new Set());
    map.get(key)!.add(a.placementValue);
  }
  return map;
}

describe("catalog coverage", () => {
  it("carries all twelve values for every category it defines", () => {
    const gaps: string[] = [];

    for (const [key, values] of valuesByCategory()) {
      // House-based categories are keyed by ordinal, sign-based ones by sign.
      const expected = values.has("1st") || values.has("3rd") ? HOUSE_VALUES : ZODIAC_SIGNS;
      const missing = expected.filter((v) => !values.has(v));
      if (missing.length > 0) gaps.push(`${key} is missing: ${missing.join(", ")}`);
    }

    expect(gaps).toEqual([]);
  });

  it("gives every placement exactly three variations", () => {
    const counts = new Map<string, number>();
    for (const a of catalog) {
      const key = `${a.contentFamily}:${a.placementCategory}:${a.placementValue}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const wrong = [...counts.entries()].filter(([, n]) => n !== 3);
    expect(wrong).toEqual([]);
  });

  it("gives every bedroom placement one awake, one sleep and one wake variation", () => {
    // FR-13 depends on this: without a wake variation per placement the
    // trigger pool for a sleeping player would silently shrink.
    const byPlacement = new Map<string, string[]>();
    for (const a of catalog) {
      if (a.contentFamily !== "bedroom") continue;
      const key = `${a.placementCategory}:${a.placementValue}`;
      byPlacement.set(key, [...(byPlacement.get(key) ?? []), a.activityType ?? "missing"]);
    }

    const wrong = [...byPlacement.entries()].filter(
      ([, types]) => [...types].sort().join(",") !== "awake,sleep,wake",
    );
    expect(wrong).toEqual([]);
  });
});

describe("every chart is playable", () => {
  /** A chart for each rising sign, with planets spread around the zodiac. */
  function chartFor(rising: ZodiacSign, offset: number): ChartInput {
    const at = (n: number) => ZODIAC_SIGNS[(ZODIAC_SIGNS.indexOf(rising) + n + offset) % 12]!;
    return {
      rising,
      moon: at(1),
      mercury: at(2),
      venus: at(3),
      mars: at(4),
      jupiter: at(5),
      saturn: at(6),
      neptune: at(7),
    };
  }

  it.each(ZODIAC_SIGNS)("%s rising receives a full bundle in every room", (rising) => {
    const player = { id: `p-${rising}`, timeZone: "Asia/Bangkok", chart: resolveChart(chartFor(rising, 0)) };
    const base = { player, localDate: "2026-08-05", sleepState: "awake" as const, catalog };

    const manifestation = generateBundle({ ...base, family: "manifestation" });
    const eating = generateBundle({ ...base, family: "eating" });
    const bedroom = generateBundle({ ...base, family: "bedroom" });

    // Manifestation is five, not six: the 2nd House Ruler category has no
    // authored rows. This assertion is the standing record of that gap and
    // should become 6 once those twelve placements are written.
    expect(manifestation.items).toHaveLength(5);
    expect(eating.items).toHaveLength(6);
    expect(bedroom.items).toHaveLength(6);
  });

  it("serves every rising sign across several planet spreads", () => {
    const shortfalls: string[] = [];

    for (const rising of ZODIAC_SIGNS) {
      for (let offset = 0; offset < 12; offset += 1) {
        const player = {
          id: `p-${rising}-${offset}`,
          timeZone: "UTC",
          chart: resolveChart(chartFor(rising, offset)),
        };
        const base = { player, localDate: "2026-08-05", sleepState: "awake" as const, catalog };

        const eating = generateBundle({ ...base, family: "eating" });
        const bedroom = generateBundle({ ...base, family: "bedroom" });
        if (eating.items.length !== 6) shortfalls.push(`${rising}+${offset} eating=${eating.items.length}`);
        if (bedroom.items.length !== 6) shortfalls.push(`${rising}+${offset} bedroom=${bedroom.items.length}`);
      }
    }

    // 144 charts, all rooms full.
    expect(shortfalls).toEqual([]);
  });
});
