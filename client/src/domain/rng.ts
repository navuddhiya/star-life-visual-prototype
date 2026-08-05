/**
 * Seeded pseudo-random number generation.
 *
 * Daily bundles must be stable across reloads (FR-11), so variation choice is
 * derived from a seed rather than `Math.random()`. Same player + same local day
 * + same family always yields the same bundle, which also makes the selection
 * logic testable without stubbing anything.
 */

/** FNV-1a — small, fast, and good enough to spread seed strings. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export interface Rng {
  /** Uniform float in [0, 1). */
  next(): number;
  /** Uniform integer in [0, bound). */
  int(bound: number): number;
  /** Uniformly chosen element, or undefined when the list is empty. */
  pick<T>(items: readonly T[]): T | undefined;
  /** A new array in randomised order; the input is not mutated. */
  shuffle<T>(items: readonly T[]): T[];
}

/** mulberry32 — compact, well-distributed, and deterministic across platforms. */
export function createRng(seed: string | number): Rng {
  let state = (typeof seed === "string" ? hashString(seed) : seed) >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (bound: number): number => (bound <= 0 ? 0 : Math.floor(next() * bound));

  return {
    next,
    int,
    pick: <T,>(items: readonly T[]): T | undefined =>
      items.length === 0 ? undefined : items[int(items.length)],
    shuffle: <T,>(items: readonly T[]): T[] => {
      const out = [...items];
      // Fisher-Yates, back to front.
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = int(i + 1);
        [out[i], out[j]] = [out[j]!, out[i]!];
      }
      return out;
    },
  };
}
