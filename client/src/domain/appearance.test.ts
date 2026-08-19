import { describe, expect, it } from "vitest";

import { ZODIAC_SIGNS } from "../content/types";
import { stylesFor } from "../scene/hair";
import { EYE_COLOURS, HAIR_COLOURS } from "../scene/palette";
import {
  appearanceFor,
  DEFAULT_CHOICES,
  deriveAppearance,
  elementOf,
  PRESENTATIONS,
  rulerSignOf,
  TRADITIONAL_RULER,
  type DerivedAppearance,
} from "./appearance";

describe("traditional rulerships", () => {
  it("gives every sign a ruler", () => {
    for (const sign of ZODIAC_SIGNS) expect(TRADITIONAL_RULER[sign]).toBeTruthy();
  });

  it("uses only the seven visible planets", () => {
    // Traditional means traditional: no Uranus on Aquarius, no Neptune on
    // Pisces, no Pluto on Scorpio.
    const rulers = new Set(Object.values(TRADITIONAL_RULER));
    expect([...rulers].sort()).toEqual(["jupiter", "mars", "mercury", "moon", "saturn", "sun", "venus"]);
  });

  it("gives each of the five wandering planets two signs, and the lights one each", () => {
    const counts = new Map<string, number>();
    for (const sign of ZODIAC_SIGNS) {
      counts.set(TRADITIONAL_RULER[sign], (counts.get(TRADITIONAL_RULER[sign]) ?? 0) + 1);
    }
    expect(counts.get("sun")).toBe(1);
    expect(counts.get("moon")).toBe(1);
    for (const planet of ["mercury", "venus", "mars", "jupiter", "saturn"]) {
      expect(counts.get(planet), planet).toBe(2);
    }
  });
});

describe("elements", () => {
  it("runs fire, earth, air, water from Aries", () => {
    expect(elementOf("Aries")).toBe("fire");
    expect(elementOf("Taurus")).toBe("earth");
    expect(elementOf("Gemini")).toBe("air");
    expect(elementOf("Cancer")).toBe("water");
    expect(elementOf("Sagittarius")).toBe("fire");
    expect(elementOf("Pisces")).toBe("water");
  });
});

describe("what the chart suggests", () => {
  const keys: Array<keyof Omit<DerivedAppearance, "outfitCut">> = [
    "height",
    "build",
    "faceLength",
    "features",
  ];

  it("stays in range for all 144 combinations", () => {
    for (const rising of ZODIAC_SIGNS) {
      for (const rulerSign of ZODIAC_SIGNS) {
        const look = deriveAppearance(rising, rulerSign);
        for (const key of keys) {
          expect(look[key], `${rising} / ruler in ${rulerSign} / ${key}`).toBeGreaterThanOrEqual(0);
          expect(look[key], `${rising} / ruler in ${rulerSign} / ${key}`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("keeps the classical readings the sources actually give", () => {
    // Sanity against the doctrine rather than against my arithmetic: these are
    // the descriptions the tables were built from, so if a number is edited
    // carelessly this is what notices.
    const tallest = ZODIAC_SIGNS.map((s) => [s, deriveAppearance(s, s).height] as const).sort(
      (a, b) => b[1] - a[1],
    );
    expect(tallest[0]![0]).toBe("Sagittarius");
    expect(["Cancer", "Pisces", "Capricorn"]).toContain(tallest[tallest.length - 1]![0]);

    // Capricorn "lean and dry", Taurus "thick and full".
    expect(deriveAppearance("Capricorn", "Capricorn").build).toBeLessThan(
      deriveAppearance("Taurus", "Taurus").build,
    );
    // Capricorn's narrow chin against Cancer's round face.
    expect(deriveAppearance("Capricorn", "Capricorn").faceLength).toBeGreaterThan(
      deriveAppearance("Cancer", "Cancer").faceLength,
    );
    // Aries sharp, Pisces soft.
    expect(deriveAppearance("Aries", "Aries").features).toBeGreaterThan(
      deriveAppearance("Pisces", "Pisces").features,
    );
  });

  it("lets the ruler's placement actually change the result", () => {
    // Otherwise this is twelve looks wearing a hundred and forty-four labels.
    const different = ZODIAC_SIGNS.filter((rising) => {
      const looks = new Set(
        ZODIAC_SIGNS.map((rulerSign) => JSON.stringify(deriveAppearance(rising, rulerSign))),
      );
      return looks.size >= 4;
    });
    expect(different).toHaveLength(12);
  });

  it("moves in the direction the element says", () => {
    // Air lengthens and lightens; earth shortens and solidifies.
    const air = deriveAppearance("Aries", "Gemini");
    const earth = deriveAppearance("Aries", "Taurus");
    expect(air.height).toBeGreaterThan(earth.height);
    expect(earth.build).toBeGreaterThan(air.build);
  });

  it("falls back to the rising sign when the ruler's placement is unknown", () => {
    // Leo is ruled by the Sun, which this chart model never collects.
    expect(deriveAppearance("Leo", null)).toEqual(deriveAppearance("Leo", "Leo"));
  });
});

describe("finding the ruler's placement", () => {
  const chart = {
    rising: "Sagittarius",
    moon: "Libra",
    mercury: "Cancer",
    venus: "Taurus",
    mars: "Virgo",
    jupiter: "Libra",
    saturn: "Pisces",
    neptune: "Capricorn",
  } as const;

  it("reads the ruler of the rising sign out of the chart", () => {
    // Sagittarius is ruled by Jupiter, which this chart puts in Libra.
    expect(rulerSignOf(chart)).toBe("Libra");
  });

  it("follows the rulership rather than the rising sign", () => {
    expect(rulerSignOf({ ...chart, rising: "Aries" })).toBe("Virgo");
    expect(rulerSignOf({ ...chart, rising: "Taurus" })).toBe("Taurus");
    expect(rulerSignOf({ ...chart, rising: "Cancer" })).toBe("Libra");
    expect(rulerSignOf({ ...chart, rising: "Aquarius" })).toBe("Pisces");
  });

  it("has nothing to read for Leo rising", () => {
    // Leo is ruled by the Sun, and this app never asks for a Sun sign. Every
    // Leo ascendant lands here, so it is a case rather than an oddity.
    expect(rulerSignOf({ ...chart, rising: "Leo" })).toBeNull();
  });
});

describe("what Venus is wearing", () => {
  it("takes the cut from the element Venus sits in", () => {
    expect(deriveAppearance("Aries", "Aries", "Leo").outfitCut).toBe("simple");
    expect(deriveAppearance("Aries", "Aries", "Taurus").outfitCut).toBe("layered");
    expect(deriveAppearance("Aries", "Aries", "Libra").outfitCut).toBe("structured");
    expect(deriveAppearance("Aries", "Aries", "Pisces").outfitCut).toBe("flowing");
  });

  it("falls back to the rising sign with no Venus", () => {
    expect(deriveAppearance("Cancer", "Cancer", null).outfitCut).toBe("flowing");
  });

  it("offers all four across the zodiac", () => {
    const cuts = new Set(ZODIAC_SIGNS.map((venus) => deriveAppearance("Aries", "Aries", venus).outfitCut));
    expect([...cuts].sort()).toEqual(["flowing", "layered", "simple", "structured"]);
  });
});

describe("what the chart does not decide", () => {
  const chart = {
    rising: "Aries",
    moon: "Libra",
    mercury: "Cancer",
    venus: "Taurus",
    mars: "Virgo",
    jupiter: "Libra",
    saturn: "Pisces",
    neptune: "Capricorn",
  } as const;

  it("does not derive colouring", () => {
    // The classical sources describe complexion, but they were describing the
    // people in front of them. Structure survives that translation; colour
    // does not, and assigning skin tone by birth chart would be indefensible.
    const a = appearanceFor(chart);
    const b = appearanceFor({ ...chart, rising: "Pisces", venus: "Cancer" });
    expect(a.skinTone).toBe(b.skinTone);
    expect(a.hairColour).toBe(b.hairColour);
    expect(a.eyeColour).toBe(b.eyeColour);
  });

  it("offers hair and eyes beyond the ones people are born with", () => {
    // Both ladders start with the naturals and carry on. An app that offered
    // eight browns and stopped would be making a claim about who it was drawn
    // for; plenty of people have teal hair.
    expect(HAIR_COLOURS.length).toBeGreaterThan(12);
    expect(EYE_COLOURS.length).toBeGreaterThan(10);
    // The default is the first of each, so the ladders must stay in this order.
    expect(HAIR_COLOURS[DEFAULT_CHOICES.hairColour]).toBe("#241A16");
    expect(EYE_COLOURS[DEFAULT_CHOICES.eyeColour]).toBe("#3A2418");
  });

  it("does not derive the haircut from the chart", () => {
    // The chart shapes the body. It has nothing to say about a haircut, which
    // is a choice — so every chart opens on the same style for a given vibe,
    // and the mirror is where that changes.
    const styles = new Set(
      ZODIAC_SIGNS.map((rising) => appearanceFor({ ...chart, rising }, { presentation: "feminine" }).hairStyle),
    );
    expect(styles.size).toBe(1);
  });

  it("opens each vibe on a style that vibe is offered", () => {
    for (const presentation of PRESENTATIONS) {
      const look = appearanceFor(chart, { presentation });
      const offered = stylesFor(presentation).map((style) => style.id);
      expect(offered, presentation).toContain(look.hairStyle);
    }
  });

  it("still lets the choice win", () => {
    expect(appearanceFor(chart, { presentation: "masculine", hairStyle: "longCurls" }).hairStyle).toBe(
      "longCurls",
    );
  });

  it("drops a haircut the vibe is not offered", () => {
    // Both the moment you change vibe — which is meant to change what is on
    // your head — and a profile saved before the catalogue was rebuilt.
    const changed = appearanceFor(chart, { presentation: "masculine", hairStyle: "bob" });
    expect(changed.hairStyle).toBe(appearanceFor(chart, { presentation: "masculine" }).hairStyle);
    const stale = appearanceFor(chart, { presentation: "feminine", hairStyle: "loose" });
    expect(stylesFor("feminine").map((s) => s.id)).toContain(stale.hairStyle);
  });

  it("does not derive presentation", () => {
    // A birth chart does not know anyone's gender, and a rule that claimed to
    // would be inventing one. It is asked for during setup instead.
    const looks = ZODIAC_SIGNS.map((rising) => appearanceFor({ ...chart, rising }).presentation);
    expect(new Set(looks).size).toBe(1);
  });

  it("does not derive the outfit's colours, only its cut", () => {
    const a = appearanceFor(chart);
    const b = appearanceFor({ ...chart, venus: "Leo" });
    expect(a.outfitMain).toBe(b.outfitMain);
    expect(a.outfitAccent).toBe(b.outfitAccent);
    expect(a.outfitCut).not.toBe(b.outfitCut);
  });

  it("takes whatever the player chose over the default", () => {
    const chosen = appearanceFor(chart, {
      skinTone: 6,
      hairColour: 2,
      height: 0.9,
      presentation: "masculine",
      outfitCut: "flowing",
    });
    expect(chosen.skinTone).toBe(6);
    expect(chosen.presentation).toBe("masculine");
    expect(chosen.outfitCut).toBe("flowing");
    expect(chosen.height).toBe(0.9);
  });
});
