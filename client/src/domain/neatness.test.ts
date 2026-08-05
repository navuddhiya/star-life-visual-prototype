import { describe, expect, it } from "vitest";

import { bedroomPlacement, chart } from "./fixtures";
import { deriveNeatness, neatnessBand } from "./neatness";

describe("neatnessBand", () => {
  it("bands against the authored -10..20 range", () => {
    expect(neatnessBand(-6)).toBe("cluttered");
    expect(neatnessBand(-0.1)).toBe("cluttered");
    expect(neatnessBand(0)).toBe("lived_in");
    expect(neatnessBand(5)).toBe("lived_in");
    expect(neatnessBand(10)).toBe("organized");
    expect(neatnessBand(20)).toBe("organized");
  });
});

describe("deriveNeatness", () => {
  it("averages the player's resolved bedroom placements", () => {
    const catalog = [
      ...bedroomPlacement("moon_sign", "Aries", -10),
      ...bedroomPlacement("rising_sign", "Taurus", 20),
    ];
    const result = deriveNeatness(catalog, chart({ moon_sign: "Aries", rising_sign: "Taurus" }));
    expect(result.score).toBe(5);
    expect(result.band).toBe("lived_in");
    expect(result.sampleSize).toBe(2);
  });

  it("counts a placement once, not once per variation", () => {
    const catalog = bedroomPlacement("moon_sign", "Aries", 15);
    expect(deriveNeatness(catalog, chart({ moon_sign: "Aries" })).sampleSize).toBe(1);
  });

  it("ignores placements the player does not have", () => {
    const catalog = [
      ...bedroomPlacement("moon_sign", "Aries", -10),
      ...bedroomPlacement("moon_sign", "Leo", 20),
    ];
    expect(deriveNeatness(catalog, chart({ moon_sign: "Aries" })).score).toBe(-10);
  });

  it("defaults to the neutral room when nothing resolves", () => {
    const result = deriveNeatness(bedroomPlacement("moon_sign", "Aries"), {});
    expect(result.band).toBe("lived_in");
    expect(result.sampleSize).toBe(0);
  });
});
