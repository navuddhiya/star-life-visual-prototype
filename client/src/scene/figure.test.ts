import { describe, expect, it } from "vitest";

import { OUTFIT_CUTS, PRESENTATIONS, type Appearance } from "../domain/appearance";
import { figureGeometry, hairVisibility } from "./figure";

const look = (over: Partial<Appearance> = {}): Appearance => ({
  height: 0.5,
  build: 0.5,
  faceLength: 0.5,
  features: 0.5,
  hairLength: 0.5,
  hairTexture: "straight",
  skinTone: 3,
  hairColour: 0,
  eyeColour: 0,
  presentation: "neutral",
  outfitCut: "simple",
  outfitMain: 2,
  outfitAccent: 5,
  ...over,
});

/** Every build, presentation, cut and hair length the mirror can produce. */
function everyFigure(): Appearance[] {
  const out: Appearance[] = [];
  for (const presentation of PRESENTATIONS) {
    for (const outfitCut of OUTFIT_CUTS) {
      for (const build of [0, 0.25, 0.5, 0.75, 1]) {
        for (const hairLength of [0, 0.2, 0.34, 0.5, 0.75, 1]) {
          out.push(look({ presentation, outfitCut, build, hairLength }));
        }
      }
    }
  }
  return out;
}

describe("the hair can always be seen", () => {
  it("clears everything drawn in front of it, at every setting", () => {
    // Reported invisible twice. Once because the shape had a notch cut out of
    // its middle, and once because the arms hang outside the torso, are drawn
    // after the hair, and sat exactly on its edge. Both times it was worked
    // out by hand in a shell, and the second time that missed the arms.
    const worst = everyFigure()
      .map((a) => ({ a, visible: hairVisibility(a) }))
      .sort((x, y) => x.visible - y.visible)[0]!;

    expect(
      worst.visible,
      `worst case: ${worst.a.presentation} ${worst.a.outfitCut} build ${worst.a.build} hair ${worst.a.hairLength}`,
    ).toBeGreaterThan(4);
  });

  it("measures a short cut against nothing, because it never reaches the arms", () => {
    const cropped = look({ hairLength: 0 });
    expect(figureGeometry(cropped).hairDrop).toBeLessThan(80);
    expect(hairVisibility(cropped)).toBeGreaterThan(20);
  });

  it("widens for a solid build rather than staying a fixed size", () => {
    // The clearance has to follow the body, or the widest figure is the one
    // that loses its hair.
    expect(figureGeometry(look({ build: 1 })).hairHalf).toBeGreaterThan(
      figureGeometry(look({ build: 0 })).hairHalf,
    );
  });

  it("widens for a broader presentation too", () => {
    expect(figureGeometry(look({ presentation: "masculine", build: 1 })).frontHalf).toBeGreaterThan(
      figureGeometry(look({ presentation: "feminine", build: 1 })).shoulder,
    );
  });
});

describe("the figure's proportions", () => {
  it("keeps everything inside its own box", () => {
    for (const a of everyFigure()) {
      const g = figureGeometry(a);
      expect(g.hairHalf, "hair").toBeLessThan(50);
      expect(g.frontHalf, "body").toBeLessThan(50);
    }
  });

  it("gives a masculine build the broadest shoulder and a feminine one the fullest hip", () => {
    const solid = { build: 1 } as const;
    const shoulders = PRESENTATIONS.map((p) => figureGeometry(look({ ...solid, presentation: p })).shoulder);
    const hips = PRESENTATIONS.map((p) => figureGeometry(look({ ...solid, presentation: p })).hip);
    expect(Math.max(...shoulders)).toBe(figureGeometry(look({ ...solid, presentation: "masculine" })).shoulder);
    expect(Math.max(...hips)).toBe(figureGeometry(look({ ...solid, presentation: "feminine" })).hip);
  });
});
