import { describe, expect, it } from "vitest";

import { OUTFIT_CUTS, PRESENTATIONS, type Appearance } from "../domain/appearance";
import { figureGeometry, headSize, HEAD_CY } from "./figure";
import { hairArt, hairBounds, hemWidth, pen, spreadFor, V_SHOULDER } from "./haircuts";
import {
  GATHERS_ALL,
  HAIR_GROUPS,
  HAIR_STYLES,
  hairStyleById,
  stylesByGroup,
  stylesFor,
} from "./hair";

const look = (over: Partial<Appearance> = {}): Appearance => ({
  height: 0.5,
  build: 0.5,
  faceLength: 0.45,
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
      for (const build of [0, 0.5, 1]) {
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

const shoulderOf = (a: Appearance) => figureGeometry(a).shoulder;
const art = (a: Appearance) => hairArt(a, shoulderOf(a));

/**
 * Every x and y in a path. Only meaningful because everything is written in
 * absolute commands — an early version was relative and finished the pen
 * somewhere other than where the author believed, with nothing in the source
 * looking wrong.
 */
function xsIn(d: string): number[] {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return n.filter((_, i) => i % 2 === 0);
}

function ysIn(d: string): number[] {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return n.filter((_, i) => i % 2 === 1);
}

describe("head units", () => {
  it("puts the top of the head at v = -1 and the chin at v = 1", () => {
    // The whole catalogue is written against this. If it drifts, every number
    // in `hair.ts` quietly means something else.
    for (const faceLength of [0, 0.5, 1]) {
      const a = look({ faceLength });
      const { rx, ry } = headSize(a);
      const p = pen(rx, ry);
      expect(p.y(-1)).toBeCloseTo(HEAD_CY - ry, 6);
      expect(p.y(1)).toBeCloseTo(HEAD_CY + ry, 6);
      expect(p.x(1)).toBeCloseTo(50 + rx, 6);
      expect(p.x(-1)).toBeCloseTo(50 - rx, 6);
    }
  });

  it("does not make hair longer when the face gets longer", () => {
    // Below the chin one unit is a fixed length. Scaled with the head, a long
    // face would drag waist-length hair down past the knees.
    const short = pen(22.5, 20.5);
    const tall = pen(18, 27);
    const drop = (p: ReturnType<typeof pen>) => p.y(3) - p.y(1);
    expect(drop(short)).toBeCloseTo(drop(tall), 6);
  });
});

describe("every cut is drawn", () => {
  it("covers the skull rather than leaving a bare patch on top", () => {
    // Nothing did, for three attempts: the head was drawn over the mass behind
    // it and the fringe only started at the brow, so there was a band of scalp
    // between the two on every figure.
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      const headTop = HEAD_CY - headSize(a).ry;
      expect(Math.min(...ysIn(art(a).front)), `${style.id} leaves the crown bare`).toBeLessThan(headTop);
    }
  });

  it("puts the crown exactly where the style asks for it", () => {
    // `crown()` solves for the control point that lands the curve's top on the
    // style's own lift rather than guessing at one. If that algebra drifts,
    // every cut in the catalogue quietly changes height — and the mass behind
    // stops covering the shape in front, which is a blob on a skull.
    for (const style of HAIR_STYLES) {
      const a = look({ hairStyle: style.id });
      const { rx, ry } = headSize(a);
      const p = pen(rx, ry);
      // A symmetric cubic passes through (P0 + 3P1 + 3P2 + P3) / 8.
      const apexOf = (d: string) => {
        const [a0, a1, a2, a3] = ysIn(d);
        return (a0! + 3 * a1! + 3 * a2! + a3!) / 8;
      };
      const shapes = art(a);
      expect(apexOf(shapes.front), `${style.id} front`).toBeCloseTo(p.y(style.lift), 1);
      expect(apexOf(shapes.back), `${style.id} back`).toBeCloseTo(p.y(style.lift - 0.05), 1);
      expect(apexOf(shapes.back), `${style.id} order`).toBeLessThan(apexOf(shapes.front));
    }
  });

  it("gives every cut its own shape", () => {
    const shapes = HAIR_STYLES.map((style) => {
      const a = look({ hairStyle: style.id });
      const s = art(a);
      return [s.back, s.front, s.knot, s.over].join("|");
    });
    expect(new Set(shapes).size).toBe(HAIR_STYLES.length);
  });

  it("closes every shape it draws", () => {
    for (const style of HAIR_STYLES) {
      const s = art(look({ hairStyle: style.id }));
      for (const [what, d] of Object.entries(s)) {
        if (d) expect(d.trim().endsWith("Z"), `${style.id} ${what}`).toBe(true);
      }
    }
  });

  it("draws the mass evenly either side of the centre line", () => {
    // A relative path once finished the pen 54 units left of where it meant to,
    // so the whole mass sat offset and its left edge disappeared into the body.
    // Reading the path back is the only way to notice.
    for (const style of HAIR_STYLES) {
      for (const build of [0, 0.5, 1]) {
        const a = look({ hairStyle: style.id, build });
        const xs = xsIn(art(a).back);
        expect(50 - Math.min(...xs), `${style.id} build ${build}`).toBeCloseTo(Math.max(...xs) - 50, 4);
      }
    }
  });
});

describe("the hair can be seen", () => {
  it("stands clear of the head on every cut", () => {
    for (const a of everyFigure()) {
      const { rx } = headSize(a);
      const bounds = hairBounds(a, shoulderOf(a));
      expect(bounds.maxX - (50 + rx), `${a.hairStyle} on ${a.presentation}`).toBeGreaterThan(0.5);
    }
  });

  it("clears the body on anything long enough to pass the shoulders", () => {
    // Otherwise the widest figure is the one whose hair vanishes.
    for (const a of everyFigure()) {
      const style = hairStyleById(a.hairStyle);
      if (style.reach <= V_SHOULDER) continue;
      const { shoulder } = figureGeometry(a);
      expect(hairBounds(a, shoulder).maxX, `${a.hairStyle} on ${a.presentation}`).toBeGreaterThan(
        50 + shoulder + 3,
      );
    }
  });

  it("stays inside the figure's own box", () => {
    for (const a of everyFigure()) {
      const bounds = hairBounds(a, shoulderOf(a));
      expect(bounds.maxX, `${a.hairStyle} on ${a.presentation}`).toBeLessThan(100);
      expect(bounds.minX, `${a.hairStyle} on ${a.presentation}`).toBeGreaterThan(0);
    }
  });

  it("widens a long cut for a broad figure and leaves a short one alone", () => {
    // The narrowest face on the broadest shoulders is the case that needs it:
    // a long cut at its authored width would sit inside her arms.
    const long = hairStyleById("longWaves");
    const short = hairStyleById("crop");
    expect(spreadFor(long, 18, 32)).toBeGreaterThan(spreadFor(long, 22.5, 14));
    expect(spreadFor(long, 22.5, 14)).toBe(long.spread);
    expect(spreadFor(short, 18, 32)).toBe(short.spread);
  });

  it("brings the ends in rather than stopping at its widest", () => {
    // Run as a straight taper the mass was widest exactly where it ended, so
    // long hair finished in a blunt horizontal line, which is a cape.
    for (const style of HAIR_STYLES) {
      expect(hemWidth(style.crown, style.spread), style.id).toBeLessThanOrEqual(style.spread);
    }
    expect(hemWidth(1.2, 1.8)).toBeLessThan(1.8);
  });
});

describe("haircuts", () => {
  it("keeps what falls in front joined to the hair on the head", () => {
    // Two detached strips starting at the shoulder read as the straps of a
    // pinafore. The piece that falls forward is part of the shape over the
    // face, so a long cut's front shape reaches well below the chin.
    for (const style of HAIR_STYLES.filter((s) => s.frame > 1)) {
      const a = look({ hairStyle: style.id });
      const chin = HEAD_CY + headSize(a).ry;
      expect(Math.max(...ysIn(art(a).front)), style.id).toBeGreaterThan(chin);
    }
  });

  it("draws nothing in front on a cut that keeps nothing in front", () => {
    for (const style of HAIR_STYLES.filter((s) => s.frame === 0 && s.tie === "none")) {
      const a = look({ hairStyle: style.id });
      const chin = HEAD_CY + headSize(a).ry;
      expect(Math.max(...ysIn(art(a).front)), style.id).toBeLessThan(chin);
      expect(art(a).over, style.id).toBe("");
    }
  });

  it("gives every tie something visible and the rest nothing", () => {
    for (const style of HAIR_STYLES) {
      const s = art(look({ hairStyle: style.id }));
      expect(s.knot !== "" || s.over !== "", `${style.id} (${style.tie})`).toBe(style.tie !== "none");
    }
  });

  it("puts a low bun where a bun at the nape can be seen", () => {
    // Under the jaw and either side of the neck. Level with the head it was
    // drawn every frame and covered by the head every frame.
    const a = look({ hairStyle: "lowBun" });
    const { rx, ry } = headSize(a);
    const xs = xsIn(art(a).knot);
    expect(Math.max(...ysIn(art(a).knot))).toBeGreaterThan(HEAD_CY + ry);
    expect(Math.max(...xs)).toBeGreaterThan(50 + rx * 0.7);
  });

  it("brings a tail or a plait over the shoulder, not down her back", () => {
    for (const id of ["ponytail", "braid"]) {
      const a = look({ hairStyle: id });
      const { shoulder, torsoHalf } = figureGeometry(a);
      const xs = xsIn(hairArt(a, shoulder).over);
      expect(Math.max(...xs), id).toBeLessThan(50);
      expect(Math.min(...xs), id).toBeLessThan(50 - torsoHalf);
    }
  });

  it("leaves nothing down on a cut that gathers all of it", () => {
    for (const style of HAIR_STYLES) {
      if (GATHERS_ALL[style.tie]) expect(style.frame, style.id).toBe(0);
    }
  });

  it("fits the cut to the face it is on", () => {
    const round = art(look({ hairStyle: "shag", faceLength: 0 }));
    const oblong = art(look({ hairStyle: "shag", faceLength: 1 }));
    expect(round.front).not.toBe(oblong.front);
    expect(round.back).not.toBe(oblong.back);
  });
});

describe("the catalogue", () => {
  it("offers every vibe a real choice, at more than one length", () => {
    for (const presentation of PRESENTATIONS) {
      const offered = stylesFor(presentation);
      expect(offered.length, presentation).toBeGreaterThanOrEqual(6);
      expect(offered.some((s) => s.reach > 2.5), `${presentation} long`).toBe(true);
      expect(offered.some((s) => s.reach > 1 && s.reach <= 2.5), `${presentation} mid`).toBe(true);
      expect(offered.some((s) => s.reach <= 1), `${presentation} short`).toBe(true);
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

  it("keeps what falls in front no longer than what falls behind", () => {
    for (const style of HAIR_STYLES) {
      expect(style.frame, style.id).toBeLessThanOrEqual(style.reach);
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
  it("keeps the body inside its own box", () => {
    for (const a of everyFigure()) {
      expect(figureGeometry(a).frontHalf, "body").toBeLessThan(50);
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
