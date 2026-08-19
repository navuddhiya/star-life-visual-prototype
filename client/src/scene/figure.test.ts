import { describe, expect, it } from "vitest";

import { OUTFIT_CUTS, PRESENTATIONS, type Appearance } from "../domain/appearance";
import { figureGeometry, hairShape, hairVisibility } from "./figure";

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

/**
 * Every x in the path. Only meaningful because the whole shape is written in
 * absolute commands — the bug this catches was a relative path whose pen
 * finished somewhere other than where the author believed.
 */
function xsIn(d: string): number[] {
  const numbers = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return numbers.filter((_, i) => i % 2 === 0);
}

describe("the hair is symmetrical", () => {
  it("reaches equally far both ways, at every texture and length", () => {
    // The wavy hem was built from relative segments and came up short: three
    // scallops moved the pen 54 units left when the hem was 54 plus twice the
    // flare wide, so the mass finished offset to the right and its left edge
    // sat inside the body. Reading the path back is the only way to notice.
    for (const hairTexture of ["straight", "wavy", "curly"] as const) {
      for (const hairLength of [0, 0.25, 0.5, 0.75, 1]) {
        for (const build of [0, 0.5, 1]) {
          const shape = hairShape(look({ hairTexture, hairLength, build }));
          const xs = xsIn(shape.d);
          const where = `${hairTexture} ${hairLength} build ${build}`;

          // Symmetry about the centre line, not agreement with the declared
          // bounds: a bulging edge pushes its control points past the anchors
          // on both sides, which is the point of it. What must never differ is
          // how far it reaches each way.
          expect(50 - Math.min(...xs), `${where} balance`).toBeCloseTo(Math.max(...xs) - 50, 6);
          // The anchors are the bounds, and they are even too.
          expect(50 - shape.minX, `${where} anchors`).toBeCloseTo(shape.maxX - 50, 6);
        }
      }
    }
  });

  it("gives a curly texture a bumpier edge than a straight one", () => {
    // The three textures are one outline walked with three different edges, so
    // the thing that separates them is how far the edge wanders. If curly ever
    // stops being the wanderiest, they have collapsed into each other.
    const wander = (texture: "straight" | "wavy" | "curly") => {
      const xs = xsIn(hairShape(look({ hairTexture: texture, hairLength: 0.8 })).d);
      return Math.max(...xs) - Math.min(...xs);
    };
    // Every texture reaches the same extremes by construction; what differs is
    // how many turns it takes to get there.
    const turns = (texture: "straight" | "wavy" | "curly") =>
      (hairShape(look({ hairTexture: texture, hairLength: 0.8 })).d.match(/Q/g) ?? []).length;

    expect(turns("curly")).toBeGreaterThan(turns("wavy"));
    expect(turns("wavy")).toBeGreaterThan(turns("straight"));
    expect(wander("curly")).toBeGreaterThan(0);
  });

  it("gives curly hair volume at the head, not only at the hem", () => {
    // Curly hair is wide where it grows. Without this it is straight hair
    // pushed outward at the bottom, which is a triangle.
    const nearCrown = (texture: "straight" | "curly") => {
      const xs = xsIn(hairShape(look({ hairTexture: texture, hairLength: 0.8 })).d);
      return Math.max(...xs.slice(0, 4));
    };
    expect(nearCrown("curly")).toBeGreaterThan(nearCrown("straight"));
  });

  it("closes the shape rather than leaving it open", () => {
    for (const hairTexture of ["straight", "wavy", "curly"] as const) {
      expect(hairShape(look({ hairTexture })).d.trim().endsWith("Z")).toBe(true);
    }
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
