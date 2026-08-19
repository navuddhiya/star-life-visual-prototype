import { describe, expect, it } from "vitest";

import { OUTFIT_CUTS, PRESENTATIONS, type Appearance } from "../domain/appearance";
import { GATHERS_ALL, HAIR_GROUPS, HAIR_STYLES, hairStyleById, stylesByGroup, stylesFor } from "./hair";
import {
  ARM_TOP,
  capPath,
  figureGeometry,
  knotAt,
  frontPath,
  hairShape,
  hairVisibility,
  headSize,
  locksPath,
  partingPath,
  tailPath,
  tiePath,
} from "./figure";

const look = (over: Partial<Appearance> = {}): Appearance => ({
  height: 0.5,
  build: 0.5,
  faceLength: 0.5,
  features: 0.5,
  hairStyle: "shag",
  skinTone: 3,
  hairColour: 0,
  eyeColour: 0,
  presentation: "neutral",
  outfitCut: "simple",
  outfitMain: 2,
  outfitAccent: 5,
  ...over,
});

/** Every build, presentation, cut and haircut the mirror can produce. */
function everyFigure(): Appearance[] {
  const out: Appearance[] = [];
  for (const presentation of PRESENTATIONS) {
    for (const outfitCut of OUTFIT_CUTS) {
      for (const build of [0, 0.25, 0.5, 0.75, 1]) {
        for (const faceLength of [0, 0.5, 1]) {
          for (const style of HAIR_STYLES) {
            out.push(look({ presentation, outfitCut, build, faceLength, hairStyle: style.id }));
          }
        }
      }
    }
  }
  return out;
}

describe("the hair can always be seen", () => {
  it("clears whatever is drawn in front of it, on every cut", () => {
    // Reported invisible twice. Once because the shape had a notch cut out of
    // its middle, and once because the arms hang outside the torso, are drawn
    // after the hair, and sat exactly on its edge. Both times it was worked
    // out by hand in a shell, and the second time that missed the arms.
    const worst = everyFigure()
      .map((a) => ({ a, visible: hairVisibility(a) }))
      .sort((x, y) => x.visible - y.visible)[0]!;

    expect(
      worst.visible,
      `worst case: ${worst.a.hairStyle} on ${worst.a.presentation}, build ${worst.a.build}, face ${worst.a.faceLength}`,
    ).toBeGreaterThan(3);
  });

  it("measures a short cut against the head, because it never reaches the arms", () => {
    const cropped = look({ hairStyle: "fade" });
    expect(figureGeometry(cropped).hairDrop).toBeLessThan(80);
    expect(hairVisibility(cropped)).toBeGreaterThan(3);
  });

  it("widens for a solid build rather than staying a fixed size", () => {
    // The clearance has to follow the body, or the widest figure is the one
    // that loses its hair. Only true of hair long enough to reach the arms.
    const long = { hairStyle: "longStraight" } as const;
    expect(figureGeometry(look({ ...long, build: 1 })).hairHalf).toBeGreaterThan(
      figureGeometry(look({ ...long, build: 0 })).hairHalf,
    );
  });

  it("widens for a broader presentation too", () => {
    expect(figureGeometry(look({ presentation: "masculine", build: 1 })).frontHalf).toBeGreaterThan(
      figureGeometry(look({ presentation: "feminine", build: 1 })).shoulder,
    );
  });

  it("sizes the mass off the head rather than off a constant", () => {
    // A fixed width made every short cut a helmet: a fade came out as wide as
    // long curls, because nothing setting the width knew about the skull.
    const narrow = figureGeometry(look({ faceLength: 1 })).crownHalf;
    const wide = figureGeometry(look({ faceLength: 0 })).crownHalf;
    expect(wide).toBeGreaterThan(narrow);
    expect(wide - narrow).toBeCloseTo(headSize(look({ faceLength: 0 })).rx - headSize(look({ faceLength: 1 })).rx, 6);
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

function ysIn(d: string): number[] {
  const numbers = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return numbers.filter((_, i) => i % 2 === 1);
}

describe("the hair is symmetrical", () => {
  it("reaches equally far both ways, on every cut", () => {
    // The wavy hem was built from relative segments and came up short: three
    // scallops moved the pen 54 units left when the hem was 54 plus twice the
    // flare wide, so the mass finished offset to the right and its left edge
    // sat inside the body. Reading the path back is the only way to notice.
    for (const style of HAIR_STYLES) {
      for (const build of [0, 0.5, 1]) {
        const shape = hairShape(look({ hairStyle: style.id, build }));
        const xs = xsIn(shape.d);
        const where = `${style.id} build ${build}`;

        // Symmetry about the centre line, not agreement with the declared
        // bounds: a bulging edge pushes its control points past the anchors on
        // both sides, which is the point of it. What must never differ is how
        // far it reaches each way.
        expect(50 - Math.min(...xs), `${where} balance`).toBeCloseTo(Math.max(...xs) - 50, 6);
        // The anchors are the bounds, and they are even too.
        expect(50 - shape.minX, `${where} anchors`).toBeCloseTo(shape.maxX - 50, 6);
      }
    }
  });

  it("gives a curly cut a bumpier edge than a straight one", () => {
    // The three edges are one outline walked three ways, so what separates
    // them is how much the edge wanders. If curl ever stops being the
    // wanderiest, they have collapsed into each other.
    const turns = (id: string) => (hairShape(look({ hairStyle: id })).d.match(/Q/g) ?? []).length;
    expect(turns("longCurls")).toBeGreaterThan(turns("longWaves"));
    expect(turns("longWaves")).toBeGreaterThan(turns("longStraight"));
  });

  it("gives a curly cut volume at the head, not only at the hem", () => {
    // Curly hair is wide where it grows. Without this it is straight hair
    // pushed outward at the bottom, which is a triangle.
    expect(figureGeometry(look({ hairStyle: "longCurls" })).crownHalf).toBeGreaterThan(
      figureGeometry(look({ hairStyle: "longStraight" })).crownHalf,
    );
  });

  it("closes the shape rather than leaving it open", () => {
    for (const style of HAIR_STYLES) {
      expect(hairShape(look({ hairStyle: style.id })).d.trim().endsWith("Z"), style.id).toBe(true);
    }
  });
});

describe("haircuts", () => {
  it("covers the skull on every one of them", () => {
    // Nothing did before. The head is drawn over the mass behind it and the
    // fringe only started at the brow, so every figure at every length had a
    // band of bare scalp between the two.
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      const headTop = 40 - headSize(a).ry;
      expect(Math.min(...ysIn(capPath(a))), `${style.id} leaves the crown bare`).toBeLessThanOrEqual(headTop);
    }
  });

  it("keeps the mass behind the head above the cap in front of it", () => {
    // A cap poking out of the top of the mass reads as a separate blob sitting
    // on the skull rather than as one head of hair.
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      expect(figureGeometry(a).crownTop, style.id).toBeLessThan(Math.min(...ysIn(capPath(a))));
    }
  });

  it("gives each cut its own shape", () => {
    // Twenty named haircuts, not one haircut at twenty settings.
    const shapes = HAIR_STYLES.map((style) => {
      const a = look({ hairStyle: style.id });
      return [capPath(a), frontPath(a), partingPath(a), tiePath(a), hairShape(a).d].join("|");
    });
    expect(new Set(shapes).size).toBe(HAIR_STYLES.length);
  });

  it("tells the short cuts apart by width, not only by a name", () => {
    // Eleven of them came out as the same helmet, because volume was worth a
    // few units either way and nothing else about a short cut varied.
    const at = (id: string) => figureGeometry(look({ hairStyle: id })).crownHalf;
    expect(at("afro") - at("fade")).toBeGreaterThan(11);
    expect(at("curlyCrop")).toBeGreaterThan(at("crop"));
    expect(at("crop")).toBeGreaterThan(at("fade"));
  });

  it("tapers the cuts that taper and drops the ones that are blunt", () => {
    const g = (id: string) => figureGeometry(look({ hairStyle: id }));
    // A fade narrows to nothing at the nape; a bob drops straight to a hem.
    expect(g("fade").hemHalf).toBeLessThan(g("fade").crownHalf * 0.6);
    expect(g("bob").hemHalf).toBeGreaterThanOrEqual(g("bob").crownHalf);
    expect(g("longWaves").hemHalf).toBeGreaterThan(g("longWaves").crownHalf);
  });

  it("gives the fringes four different shapes and no shape at all off the face", () => {
    const shapeOf = (id: string) => frontPath(look({ hairStyle: id }));
    expect(shapeOf("fade")).toBe("");
    const drawn = [shapeOf("bob"), shapeOf("shag"), shapeOf("longWaves")];
    expect(new Set(drawn).size).toBe(3);
    for (const style of HAIR_STYLES) {
      expect(frontPath(look({ hairStyle: style.id })) === "", `${style.id} (${style.fringe})`).toBe(
        style.fringe === "none",
      );
    }
  });

  it("draws a parting for the styles that have one, and none for the rest", () => {
    // Reported as "the partings don't show up", and they did not: the parting
    // was only ever implied by the outline of the fringe, which reads as a
    // shape rather than as a line the hair falls away from.
    for (const style of HAIR_STYLES) {
      const drawn = partingPath(look({ hairStyle: style.id })) !== "";
      expect(drawn, `${style.id} (${style.parting})`).toBe(
        style.parting === "centre" || style.parting === "side",
      );
    }
  });

  it("puts a centre parting on the centre line and a side one off it", () => {
    const centre = xsIn(partingPath(look({ hairStyle: "longStraight" })));
    expect(Math.max(...centre) - 50).toBeCloseTo(50 - Math.min(...centre), 6);
    const side = xsIn(partingPath(look({ hairStyle: "bob" })));
    expect(Math.max(...side)).toBeLessThan(50);
  });

  it("gives a tie-back to the styles that have one, and nothing to the rest", () => {
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      const drawn = tiePath(a) !== "" || tailPath(a, 18) !== "";
      expect(drawn, `${style.id} (${style.tie})`).toBe(style.tie !== "none");
    }
  });

  it("brings a tail or a plait far enough forward to be seen", () => {
    // Down her back is where a ponytail goes in life and exactly where it
    // cannot be seen on a figure facing you. The first version drew one there
    // every frame and it was never once visible.
    for (const id of ["ponytail", "braid"]) {
      const a = look({ hairStyle: id });
      const { shoulder, torsoHalf } = figureGeometry(a);
      const xs = xsIn(tailPath(a, shoulder));
      expect(xs.length, id).toBeGreaterThan(0);
      // Wholly on one side of the centre line, and reaching past the edge of
      // the torso so it reads against the body rather than on top of it.
      expect(Math.max(...xs), id).toBeLessThan(50);
      expect(Math.min(...xs), id).toBeLessThan(50 - torsoHalf);
    }
  });

  it("puts a low bun where a bun at the nape can be seen", () => {
    // Under the jaw and either side of the neck. Level with the head it was
    // drawn every time and covered by the head every time.
    const a = look({ hairStyle: "lowBun" });
    const knot = knotAt(a)!;
    expect(knot.cy + knot.ry).toBeGreaterThan(40 + headSize(a).ry);
    // And clear of the shoulders, which are drawn over it.
    expect(knot.cy).toBeLessThan(ARM_TOP);
  });

  it("never grows shoulder locks on hair that is gathered", () => {
    // The bug this replaces: the locks read a length slider and never asked
    // what the hair was doing, so a bun grew shoulder-length strands as the
    // slider went up. A half-up knot is the one tie that leaves hair down.
    for (const style of HAIR_STYLES.filter((s) => GATHERS_ALL[s.tie])) {
      expect(locksPath(look({ hairStyle: style.id }), 18), style.id).toBe("");
    }
    expect(locksPath(look({ hairStyle: "longWaves" }), 18)).not.toBe("");
    expect(locksPath(look({ hairStyle: "halfUp" }), 18)).not.toBe("");
  });

  it("fits the cut to the face it is on", () => {
    const round = look({ hairStyle: "shag", faceLength: 0 });
    const oblong = look({ hairStyle: "shag", faceLength: 1 });
    expect(capPath(round)).not.toBe(capPath(oblong));
    expect(frontPath(round)).not.toBe(frontPath(oblong));
  });

  it("closes every shape it draws", () => {
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      expect(capPath(a).trim().endsWith("Z"), `${style.id} cap`).toBe(true);
      for (const [what, d] of [
        ["front", frontPath(a)],
        ["parting", partingPath(a)],
        ["tie", tiePath(a)],
        ["tail", tailPath(a, 18)],
        ["locks", locksPath(a, 18)],
      ] as const) {
        if (d) expect(d.trim().endsWith("Z"), `${style.id} ${what}`).toBe(true);
      }
    }
  });
});

describe("the catalogue", () => {
  it("offers every vibe a real choice, at more than one length", () => {
    for (const presentation of PRESENTATIONS) {
      const offered = stylesFor(presentation);
      expect(offered.length, presentation).toBeGreaterThanOrEqual(6);
      // Long, mid and short all present, so changing the vibe changes what is
      // on the list rather than only how it is drawn.
      expect(offered.some((s) => s.fall > 0.6), `${presentation} long`).toBe(true);
      expect(offered.some((s) => s.fall > 0.15 && s.fall <= 0.6), `${presentation} mid`).toBe(true);
      expect(offered.some((s) => s.fall <= 0.15), `${presentation} short`).toBe(true);
    }
  });

  it("offers every vibe every texture", () => {
    // Hair type and how you wear it are independent of each other in life, so
    // no vibe is quietly restricted to one of them.
    for (const presentation of PRESENTATIONS) {
      const edges = new Set(stylesFor(presentation).map((s) => s.edge));
      expect([...edges].sort(), presentation).toEqual(["curl", "smooth", "wave"]);
    }
  });

  it("gives the vibes different lists rather than the same one relabelled", () => {
    const ids = PRESENTATIONS.map((p) => stylesFor(p).map((s) => s.id).join(","));
    expect(new Set(ids).size).toBe(PRESENTATIONS.length);
  });

  it("uses unique ids and falls back to a real style for anything else", () => {
    expect(new Set(HAIR_STYLES.map((s) => s.id)).size).toBe(HAIR_STYLES.length);
    expect(HAIR_STYLES).toContain(hairStyleById("no such haircut"));
  });

  it("leaves nothing down on a cut that gathers all of it", () => {
    for (const style of HAIR_STYLES) {
      if (GATHERS_ALL[style.tie]) expect(style.locks, style.id).toBe(0);
    }
  });

  it("puts every cut in a group the mirror shows", () => {
    for (const style of HAIR_STYLES) expect(HAIR_GROUPS, style.id).toContain(style.group);
    for (const presentation of PRESENTATIONS) {
      const grouped = stylesByGroup(presentation).flatMap(([, styles]) => styles);
      expect(grouped, presentation).toEqual(stylesFor(presentation));
    }
  });
});

describe("the figure's proportions", () => {
  it("keeps everything inside its own box", () => {
    for (const a of everyFigure()) {
      const g = figureGeometry(a);
      expect(g.hairHalf, `hair: ${a.hairStyle}`).toBeLessThan(50);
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
