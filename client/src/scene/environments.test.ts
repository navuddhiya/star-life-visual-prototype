import { describe, expect, it } from "vitest";

import { ENVIRONMENTS, ENVIRONMENT_KEYS } from "./environments";

/** sRGB relative luminance. Bigger is brighter. */
function luminance([r, g, b]: number[]): number {
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** How far towards red a colour sits. Bigger is warmer. */
function warmth([r, , b]: number[]): number {
  return r! - b!;
}

function hex(value: string): number[] {
  const m = value.replace("#", "").match(/../g)!;
  return m.map((pair) => parseInt(pair, 16));
}

function rgba(value: string): { colour: number[]; alpha: number } {
  const m = value.match(/rgba\((\d+), *(\d+), *(\d+), *([\d.]+)\)/);
  if (!m) throw new Error(`not an rgba(): ${value}`);
  return { colour: [+m[1]!, +m[2]!, +m[3]!], alpha: +m[4]! };
}

/** A wash laid over a surface. */
function under(surface: string, wash: string): number[] {
  const base = hex(surface);
  const { colour, alpha } = rgba(wash);
  return base.map((c, i) => c * (1 - alpha) + colour[i]! * alpha);
}

/**
 * The night wash is a lit room, not an unlit one.
 *
 * It began as a cold blue at heavy alpha, on the reasoning that night is dark.
 * Night outdoors is; a room with its lights on is warmer than daylight and
 * barely dimmer, and reads as night because the window is black. These are the
 * two properties that rule out sliding back to a dark blue overlay — and one of
 * them caught Caves, where an amber bright enough for the other five made the
 * darkest environment brighter after sunset than it was at noon.
 */
describe("night in a lit room", () => {
  for (const key of ENVIRONMENT_KEYS) {
    const env = ENVIRONMENTS[key];

    it(`${env.label} is no brighter at night than by day`, () => {
      const day = luminance(under(env.wall, env.dayLight));
      const night = luminance(under(env.wall, env.nightLight));
      expect(night).toBeLessThan(day);
    });

    it(`${env.label} dims gently rather than going dark`, () => {
      const day = luminance(under(env.wall, env.dayLight));
      const night = luminance(under(env.wall, env.nightLight));
      // A lamplit room loses a little brightness, not most of it. Anything
      // past a quarter is the old dark-overlay behaviour returning.
      expect((day - night) / day).toBeLessThan(0.25);
    });

    it(`${env.label} is warmer at night, never cooler`, () => {
      const day = warmth(under(env.wall, env.dayLight));
      const night = warmth(under(env.wall, env.nightLight));
      expect(night).toBeGreaterThan(day);
    });
  }
});
