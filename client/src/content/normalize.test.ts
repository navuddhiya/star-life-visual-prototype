import { describe, expect, it } from "vitest";

import type { CsvRow } from "./csv";
import { missingCategories, normalizeFamily, parsePlacement } from "./normalize";

/** A valid manifestation row; individual fields are overridden per test. */
function manifestationRow(overrides: Partial<CsvRow> = {}): CsvRow {
  return {
    Placement: "Aries Rising",
    Action_1: "Journal bold goals",
    Animation_Type_1: "writing in journal",
    Station_1: "desk",
    Action_2: "Focus on confidence",
    Animation_Type_2: "meditate",
    Station_2: "sofa chair",
    Action_3: "Gaze confidently forward",
    Animation_Type_3: "standing",
    Station_3: "window",
    Energy_Cost: "8",
    Mind_Impact: "15",
    Body_Impact: "10",
    Soul_Impact: "20",
    Why: "Aries Rising manifests through bold action.",
    ...overrides,
  };
}

function bedroomRow(overrides: Partial<CsvRow> = {}): CsvRow {
  return {
    Placement: "12th House Ruler Aries",
    Action_1: "Leap into day",
    Animation_Type_1: "sitting",
    Station_1: "bed",
    Activity_Type_1: "awake",
    Action_2: "Dream fiery visions",
    Animation_Type_2: "lying_down",
    Station_2: "bed",
    Activity_Type_2: "sleep",
    Action_3: "Ignite morning spirit",
    Animation_Type_3: "standing",
    Station_3: "bed",
    Activity_Type_3: "wake",
    Energy_Cost: "6",
    Mind_Impact: "10",
    Body_Impact: "15",
    Soul_Impact: "20",
    Neatness_Score: "-5",
    Why: "Aries in 12th House brings restless sleep.",
    ...overrides,
  };
}

const errors = (rows: CsvRow[], family: Parameters<typeof normalizeFamily>[0] = "manifestation") =>
  normalizeFamily(family, rows).issues.filter((i) => i.severity === "error");

describe("parsePlacement", () => {
  it("reads the manifestation prose forms", () => {
    expect(parsePlacement("manifestation", "Aries Rising")).toEqual({
      category: "rising",
      value: "Aries",
    });
    expect(parsePlacement("manifestation", "Jupiter in Pisces")).toEqual({
      category: "jupiter_sign",
      value: "Pisces",
    });
    expect(parsePlacement("manifestation", "Venus in 11th House")).toEqual({
      category: "venus_house",
      value: "11th",
    });
  });

  it("does not confuse a sign placement with a house placement", () => {
    expect(parsePlacement("manifestation", "Jupiter in 2nd House")?.category).toBe("jupiter_house");
    expect(parsePlacement("manifestation", "Jupiter in Gemini")?.category).toBe("jupiter_sign");
  });

  it("reads labelled eating and bedroom forms", () => {
    expect(parsePlacement("eating", "6th House Ruler Virgo")).toEqual({
      category: "sixth_house_ruler",
      value: "Virgo",
    });
    expect(parsePlacement("bedroom", "Neptune Placement Pisces")).toEqual({
      category: "neptune_placement",
      value: "Pisces",
    });
  });

  it("takes the trailing sign as the value, not an earlier token", () => {
    // The dataset's tenth bedroom category was mislabelled "Virgo Placement"
    // and rewritten as "Mars Placement" on 2026-08-05.
    expect(parsePlacement("bedroom", "Mars Placement Aries")).toEqual({
      category: "mars_placement",
      value: "Aries",
    });
    // A three-word label still yields the trailing sign, not "House".
    expect(parsePlacement("bedroom", "12th House Ruler Virgo")).toEqual({
      category: "twelfth_house_ruler",
      value: "Virgo",
    });
  });

  it("no longer recognises the retired Virgo Placement label", () => {
    expect(parsePlacement("bedroom", "Virgo Placement Aries")).toBeNull();
  });

  it("returns null for an unknown placement", () => {
    expect(parsePlacement("manifestation", "Pluto in Aries")).toBeNull();
  });
});

describe("normalizeFamily", () => {
  it("expands one row into three variations", () => {
    const { actions, issues } = normalizeFamily("manifestation", [manifestationRow()]);
    expect(actions).toHaveLength(3);
    expect(issues.filter((i) => i.severity === "error")).toHaveLength(0);
    expect(actions.map((a) => a.variationId)).toEqual([1, 2, 3]);
    expect(actions[0]!.id).toBe("manifestation:rising:Aries:1");
    expect(actions[0]!.stationId).toBe("desk");
    expect(actions[0]!.energyCost).toBe(8);
  });

  it("rejects a title longer than four words", () => {
    const found = errors([
      manifestationRow({ Action_1: "Arrange silken pillows for pure indulgence" }),
    ]);
    expect(found).toHaveLength(1);
    expect(found[0]!.field).toBe("Action_1");
    // The other two variations survive; rejection is per-variation.
    expect(normalizeFamily("manifestation", [
      manifestationRow({ Action_1: "Arrange silken pillows for pure indulgence" }),
    ]).actions).toHaveLength(2);
  });

  it("warns but keeps a two-word title", () => {
    const { actions, issues } = normalizeFamily("manifestation", [
      manifestationRow({ Action_1: "Organize abundance" }),
    ]);
    expect(actions).toHaveLength(3);
    expect(issues.filter((i) => i.severity === "warning")).toHaveLength(1);
  });

  it("rejects an energy cost outside 4/6/8", () => {
    expect(errors([manifestationRow({ Energy_Cost: "5" })])).toHaveLength(1);
    // An invalid cost is a row-level fault, so no variation survives.
    expect(normalizeFamily("manifestation", [manifestationRow({ Energy_Cost: "5" })]).actions).toEqual(
      [],
    );
  });

  it("rejects a stat delta outside the authored range", () => {
    const found = errors([manifestationRow({ Soul_Impact: "40" })]);
    expect(found).toHaveLength(1);
    expect(found[0]!.field).toBe("Soul_Impact");
  });

  it("rejects a missing station or animation", () => {
    expect(errors([manifestationRow({ Station_2: "" })])[0]!.field).toBe("Station_2");
    expect(errors([manifestationRow({ Animation_Type_2: "" })])[0]!.field).toBe("Animation_Type_2");
  });

  it("rejects a missing explanation", () => {
    expect(errors([manifestationRow({ Why: "" })])[0]!.field).toBe("Why");
  });

  it("rejects an unrecognised placement without emitting actions", () => {
    const { actions, issues } = normalizeFamily("manifestation", [
      manifestationRow({ Placement: "Pluto in Aries" }),
    ]);
    expect(actions).toEqual([]);
    expect(issues[0]!.field).toBe("Placement");
  });

  it("carries bedroom activity type and neatness through", () => {
    const { actions } = normalizeFamily("bedroom", [bedroomRow()]);
    expect(actions.map((a) => a.activityType)).toEqual(["awake", "sleep", "wake"]);
    expect(actions[0]!.neatnessDelta).toBe(-5);
  });

  it("rejects an invalid bedroom activity type", () => {
    const found = errors([bedroomRow({ Activity_Type_2: "dozing" })], "bedroom");
    expect(found).toHaveLength(1);
    expect(found[0]!.field).toBe("Activity_Type_2");
  });

  it("keeps the kitchen custom element", () => {
    const { actions } = normalizeFamily("eating", [
      {
        Placement: "Moon Sign Aries",
        Action_1: "Ignite fiery feast",
        Animation_Type_1: "arranging",
        Station_1: "stovetop",
        Action_2: "Charge spicy snack",
        Animation_Type_2: "arranging",
        Station_2: "stovetop",
        Action_3: "Conquer bold flavors",
        Animation_Type_3: "arranging",
        Station_3: "stovetop",
        Energy_Cost: "8",
        Mind_Impact: "15",
        Body_Impact: "10",
        Soul_Impact: "20",
        Why: "Aries Moon craves bold flavours.",
        Custom_Element: "chili pepper grinder",
      },
    ]);
    expect(actions[0]!.customElement).toBe("chili pepper grinder");
  });
});

describe("missingCategories", () => {
  it("names spec categories the data does not supply", () => {
    const { actions } = normalizeFamily("manifestation", [manifestationRow()]);
    expect(missingCategories("manifestation", actions)).toContain("second_house_ruler");
  });
});
