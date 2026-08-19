import { describe, expect, it } from "vitest";

import { OUTFIT_CUTS, PRESENTATIONS } from "../domain/appearance";
import { garmentFor, proportions } from "./outfit";

describe("the wardrobe", () => {
  it("dresses each presentation differently for the same cut", () => {
    // Neutral and masculine used to wear literally the same clothes: the only
    // thing separating them was the width of a shoulder against a hip. Four
    // garments and a ratio is not twelve outfits.
    for (const cut of OUTFIT_CUTS) {
      const worn = PRESENTATIONS.map((p) => JSON.stringify(garmentFor(p, cut)));
      expect(new Set(worn).size, `every presentation wears the same thing for ${cut}`).toBeGreaterThan(1);
    }
  });

  it("dresses each cut differently within a presentation", () => {
    for (const presentation of PRESENTATIONS) {
      const worn = OUTFIT_CUTS.map((c) => JSON.stringify(garmentFor(presentation, c)));
      expect(new Set(worn).size, `${presentation} wears the same thing for every cut`).toBeGreaterThan(2);
    }
  });

  it("gives the feminine cuts a hem where the others have legs", () => {
    const skirts = OUTFIT_CUTS.filter((c) => garmentFor("feminine", c).bottom === "skirt");
    expect(skirts.length).toBeGreaterThan(1);
    for (const cut of OUTFIT_CUTS) {
      expect(garmentFor("masculine", cut).bottom, cut).not.toBe("skirt");
    }
  });

  it("keeps every garment inside the body's own box", () => {
    for (const presentation of PRESENTATIONS) {
      for (const cut of OUTFIT_CUTS) {
        const g = garmentFor(presentation, cut);
        expect(g.hem).toBeLessThanOrEqual(240);
        expect(g.top).toBeGreaterThan(72);
      }
    }
  });
});

describe("proportions", () => {
  it("weights the shoulder and hip without changing the body underneath", () => {
    // The same figure, differently weighted — so `build` still means build.
    const solid = proportions("masculine", 19, 27);
    const slight = proportions("masculine", 13, 20);
    expect(solid.shoulder).toBeGreaterThan(slight.shoulder);
    expect(proportions("masculine", 19, 27).shoulder).toBeGreaterThan(
      proportions("feminine", 19, 27).shoulder,
    );
    expect(proportions("feminine", 19, 27).hip).toBeGreaterThan(
      proportions("masculine", 19, 27).hip,
    );
  });
});
