import { describe, expect, it } from "vitest";

import { currentTransits, describeDegree, headlineFor, makeEntry, promptFor } from "./transits";
import type { ChartProfile } from "./types";

/** Sagittarius rising, so the houses count from Sagittarius. */
const chart = { rising: { value: "Sagittarius", resolution: "known" } } as unknown as ChartProfile;
const now = new Date("2026-08-18T12:00:00Z");

describe("today's transits", () => {
  const transits = currentTransits(chart, now);

  it("covers every tracked body", () => {
    expect(transits.map((t) => t.key)).toEqual(["moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn"]);
  });

  it("counts houses from the rising sign", () => {
    // Whole sign: the rising sign is the 1st house, so the sign the Sun is in
    // decides its house and nothing else does.
    const sun = transits.find((t) => t.key === "sun")!;
    expect(sun.sign).toBe("Leo");
    // Sagittarius 1st, Capricorn 2nd ... Leo is the 9th.
    expect(sun.house).toBe("9th");
  });

  it("says nothing at all without a rising sign", () => {
    // The houses are unknowable, and a journal that guessed at them would be
    // worse than one that waits.
    expect(currentTransits({} as ChartProfile, now)).toEqual([]);
  });

  it("keeps the degree inside the sign", () => {
    for (const transit of transits) {
      expect(transit.degree).toBeGreaterThanOrEqual(0);
      expect(transit.degree).toBeLessThan(30);
    }
  });

  it("identifies a transit by body and sign, not by house", () => {
    // So an entry survives the player correcting their rising sign. The sky
    // does not change when the chart does.
    for (const transit of transits) {
      expect(transit.id).toBe(`${transit.key}:${transit.sign}`);
      expect(transit.id).not.toContain(transit.house);
    }
  });

  it("asks a question in the second person", () => {
    for (const transit of transits) {
      const prompt = promptFor(transit);
      expect(prompt.endsWith("?")).toBe(true);
      expect(prompt.toLowerCase()).toContain("you");
    }
  });
});

describe("an entry", () => {
  const transit = currentTransits(chart, now).find((t) => t.key === "mars")!;
  const entry = makeEntry(transit, "  wrote something  ", "2026-08-18", now.getTime());

  it("records the degree it was written at", () => {
    // The date alone does not place an entry inside its transit: three degrees
    // and twenty-seven degrees of the same sign are months apart for Mars.
    expect(entry.degree).toBe(transit.degree);
    expect(entry.sign).toBe(transit.sign);
  });

  it("keeps its own headline and prompt", () => {
    // Read back in five years it still has to say what it was answering, and
    // by then the wording may have changed and the sky certainly will have.
    expect(entry.headline).toBe(headlineFor(transit));
    expect(entry.prompt).toBe(promptFor(transit));
  });

  it("trims what was typed", () => {
    expect(entry.text).toBe("wrote something");
  });

  it("is one per transit per day", () => {
    const again = makeEntry(transit, "second thoughts", "2026-08-18", now.getTime() + 60_000);
    expect(again.id).toBe(entry.id);
  });

  it("is a different entry tomorrow", () => {
    expect(makeEntry(transit, "x", "2026-08-19", now.getTime()).id).not.toBe(entry.id);
  });

  it("reads its degree back as a whole degree and a sign", () => {
    expect(describeDegree(entry)).toMatch(/^\d{1,2}° [A-Z][a-z]+$/);
  });

  it("says nothing for an entry written before degrees were kept", () => {
    expect(describeDegree({ degree: undefined, sign: "Leo" })).toBeNull();
  });
});
