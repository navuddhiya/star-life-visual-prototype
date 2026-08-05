import { describe, expect, it } from "vitest";

import {
  activeCustomElement,
  activeStations,
  catalogCategories,
  ensureDailyBundle,
  generateBundle,
  isBundleCurrent,
  unresolvedCategories,
} from "./bundle";
import { action, bedroomPlacement, chart, player, variations } from "./fixtures";

const MANIFESTATION_CATALOG = [
  ...variations("manifestation", "rising", "Aries"),
  ...variations("manifestation", "rising", "Taurus"),
  ...variations("manifestation", "venus_sign", "Taurus"),
  ...variations("manifestation", "jupiter_house", "3rd"),
];

const BEDROOM_CATALOG = [
  ...bedroomPlacement("moon_sign", "Aries"),
  ...bedroomPlacement("rising_sign", "Aries"),
  ...bedroomPlacement("venus_sign", "Taurus"),
  ...bedroomPlacement("mercury_sign", "Gemini"),
  ...bedroomPlacement("saturn_placement", "Leo"),
  ...bedroomPlacement("neptune_placement", "Pisces"),
  ...bedroomPlacement("eighth_house_ruler", "Virgo"),
];

const bedroomChart = chart({
  moon_sign: "Aries",
  rising_sign: "Aries",
  venus_sign: "Taurus",
  mercury_sign: "Gemini",
  saturn_placement: "Leo",
  neptune_placement: "Pisces",
  eighth_house_ruler: "Virgo",
});

const params = (overrides = {}) => ({
  player: player({ chart: chart({ rising: "Aries", venus_sign: "Taurus", jupiter_house: "3rd" }) }),
  family: "manifestation" as const,
  localDate: "2026-08-05",
  sleepState: "awake" as const,
  catalog: MANIFESTATION_CATALOG,
  ...overrides,
});

describe("generateBundle — room families", () => {
  it("takes the placement from the chart, never at random", () => {
    // The catalog holds both Aries and Taurus Rising; the chart says Aries.
    const bundle = generateBundle(params());
    const rising = bundle.items.find((i) => i.action.placementCategory === "rising");
    expect(rising?.action.placementValue).toBe("Aries");
  });

  it("produces one action per resolvable category", () => {
    const bundle = generateBundle(params());
    expect(bundle.items).toHaveLength(3);
    expect(bundle.items.map((i) => i.action.placementCategory).sort()).toEqual([
      "jupiter_house",
      "rising",
      "venus_sign",
    ]);
  });

  it("chooses exactly one of the three variations", () => {
    const bundle = generateBundle(params());
    expect(bundle.items.every((i) => [1, 2, 3].includes(i.action.variationId))).toBe(true);
  });

  it("is stable for the same player, day and family", () => {
    const first = generateBundle(params());
    const second = generateBundle(params());
    expect(second.items.map((i) => i.action.id)).toEqual(first.items.map((i) => i.action.id));
  });

  it("varies across days", () => {
    // Asserting that any two specific days differ would be flaky: with three
    // categories of three variations, two days collide about 4% of the time.
    // The property that matters is that the bundle is not fixed across days.
    const distinct = new Set(
      [
        "2026-08-05",
        "2026-08-06",
        "2026-08-07",
        "2026-08-08",
        "2026-08-09",
        "2026-08-10",
        "2026-08-11",
      ].map((localDate) =>
        generateBundle(params({ localDate }))
          .items.map((i) => i.action.id)
          .join(","),
      ),
    );
    expect(distinct.size).toBeGreaterThan(1);
  });

  it("differs across players", () => {
    const a = generateBundle(params()).items.map((i) => i.action.id);
    const b = generateBundle(
      params({
        player: player({
          id: "player-2",
          chart: chart({ rising: "Aries", venus_sign: "Taurus", jupiter_house: "3rd" }),
        }),
      }),
    ).items.map((i) => i.action.id);
    expect(b).not.toEqual(a);
  });

  it("skips a category the chart cannot resolve", () => {
    const bundle = generateBundle(
      params({ player: player({ chart: chart({ rising: "Aries" }) }) }),
    );
    expect(bundle.items).toHaveLength(1);
  });

  it("reports which categories were unresolvable", () => {
    const unresolved = unresolvedCategories(
      MANIFESTATION_CATALOG,
      "manifestation",
      chart({ rising: "Aries" }),
    );
    expect(unresolved).toEqual(["jupiter_house", "venus_sign"]);
  });

  it("treats an unknown-resolution placement as unresolvable", () => {
    const bundle = generateBundle(
      params({
        player: player({ chart: { rising: { resolution: "unknown" } } }),
      }),
    );
    expect(bundle.items).toHaveLength(0);
  });
});

describe("generateBundle — bedroom", () => {
  const bedroomParams = (sleepState: "awake" | "asleep") => ({
    player: player({ chart: bedroomChart }),
    family: "bedroom" as const,
    localDate: "2026-08-05",
    sleepState,
    catalog: BEDROOM_CATALOG,
  });

  it("gives an awake player five awake actions plus one sleep trigger", () => {
    const bundle = generateBundle(bedroomParams("awake"));
    expect(bundle.items).toHaveLength(6);
    const types = bundle.items.map((i) => i.action.activityType);
    expect(types.filter((t) => t === "awake")).toHaveLength(5);
    expect(types.filter((t) => t === "sleep")).toHaveLength(1);
  });

  it("gives a sleeping player five sleep actions plus one wake trigger", () => {
    const bundle = generateBundle(bedroomParams("asleep"));
    const types = bundle.items.map((i) => i.action.activityType);
    expect(types.filter((t) => t === "sleep")).toHaveLength(5);
    expect(types.filter((t) => t === "wake")).toHaveLength(1);
  });

  it("records the sleep state it was generated for", () => {
    expect(generateBundle(bedroomParams("asleep")).sleepState).toBe("asleep");
  });

  it("does not always place the trigger last", () => {
    // Positions across several days should not be constant (mechanics doc).
    const positions = new Set(
      ["2026-08-05", "2026-08-06", "2026-08-07", "2026-08-08", "2026-08-09"].map((localDate) => {
        const bundle = generateBundle({ ...bedroomParams("awake"), localDate });
        return bundle.items.findIndex((i) => i.action.activityType === "sleep");
      }),
    );
    expect(positions.size).toBeGreaterThan(1);
  });
});

describe("ensureDailyBundle", () => {
  it("keeps a bundle that is still current", () => {
    const existing = generateBundle(params());
    expect(ensureDailyBundle(existing, params())).toBe(existing);
  });

  it("replaces a bundle from a previous day", () => {
    const yesterday = generateBundle(params({ localDate: "2026-08-04" }));
    const today = ensureDailyBundle(yesterday, params());
    expect(today).not.toBe(yesterday);
    expect(today.localDate).toBe("2026-08-05");
  });

  it("replaces a bedroom bundle when the sleep state changed", () => {
    const awakeParams = {
      player: player({ chart: bedroomChart }),
      family: "bedroom" as const,
      localDate: "2026-08-05",
      sleepState: "awake" as const,
      catalog: BEDROOM_CATALOG,
    };
    const awake = generateBundle(awakeParams);
    expect(isBundleCurrent(awake, { ...awakeParams, sleepState: "asleep" })).toBe(false);
  });

  it("preserves completion state across a same-day reload", () => {
    const existing = generateBundle(params());
    const completed = {
      ...existing,
      items: existing.items.map((item, index) =>
        index === 0 ? { ...item, completedAt: 123 } : item,
      ),
    };
    expect(ensureDailyBundle(completed, params()).items[0]!.completedAt).toBe(123);
  });
});

describe("bundle helpers", () => {
  it("exposes exactly one custom element", () => {
    const bundle = generateBundle({
      ...params(),
      family: "eating",
      catalog: [
        action({ contentFamily: "eating", placementCategory: "moon_sign", placementValue: "Aries", customElement: "chili grinder" }),
        action({ contentFamily: "eating", placementCategory: "mars_sign", placementValue: "Leo", customElement: "protein bar" }),
      ],
      player: player({ chart: chart({ moon_sign: "Aries", mars_sign: "Leo" }) }),
    });
    // Both actions carry an element, but only the first is put on the counter.
    expect(bundle.items.filter((i) => i.action.customElement)).toHaveLength(2);
    // Items follow catalog category order, so mars_sign precedes moon_sign.
    expect(bundle.items[0]!.action.placementCategory).toBe("mars_sign");
    expect(activeCustomElement(bundle)).toBe("protein bar");
  });

  it("returns null when no element is eligible", () => {
    expect(activeCustomElement(generateBundle(params()))).toBeNull();
  });

  it("lists only stations with outstanding actions", () => {
    const bundle = generateBundle(params());
    const done = {
      ...bundle,
      items: bundle.items.map((item) => ({ ...item, completedAt: 1 })),
    };
    expect(activeStations(bundle).length).toBeGreaterThan(0);
    expect(activeStations(done)).toEqual([]);
  });

  it("lists catalog categories in a stable order", () => {
    expect(catalogCategories(MANIFESTATION_CATALOG, "manifestation")).toEqual([
      "jupiter_house",
      "rising",
      "venus_sign",
    ]);
  });
});
