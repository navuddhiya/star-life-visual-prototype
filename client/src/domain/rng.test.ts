import { describe, expect, it } from "vitest";

import { createRng, hashString } from "./rng";

describe("hashString", () => {
  it("is stable for the same input", () => {
    expect(hashString("player-1|2026-08-05")).toBe(hashString("player-1|2026-08-05"));
  });

  it("separates similar inputs", () => {
    expect(hashString("2026-08-05")).not.toBe(hashString("2026-08-06"));
  });
});

describe("createRng", () => {
  it("produces the same sequence for the same seed", () => {
    const a = createRng("seed");
    const b = createRng("seed");
    expect([a.next(), a.next(), a.next()]).toEqual([b.next(), b.next(), b.next()]);
  });

  it("produces different sequences for different seeds", () => {
    expect(createRng("a").next()).not.toBe(createRng("b").next());
  });

  it("stays within [0, 1)", () => {
    const rng = createRng("range");
    for (let i = 0; i < 500; i += 1) {
      const value = rng.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("bounds integers correctly", () => {
    const rng = createRng("ints");
    const seen = new Set<number>();
    for (let i = 0; i < 500; i += 1) seen.add(rng.int(3));
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it("returns undefined when picking from an empty list", () => {
    expect(createRng("x").pick([])).toBeUndefined();
  });

  it("shuffles without mutating the input or losing elements", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = createRng("shuffle").shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(input);
  });

  it("actually reorders", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const orders = new Set(
      ["a", "b", "c", "d"].map((seed) => createRng(seed).shuffle(input).join(",")),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});
