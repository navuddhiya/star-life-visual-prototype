import { describe, expect, it } from "vitest";

import { bearing } from "./bearing";
import { HOUR, T0, state } from "./fixtures";
import { ENERGY_CAP } from "./types";

const thriving = state({ mind: 95, body: 95, soul: 95, energy: ENERGY_CAP });
const depleted = state({ mind: 8, body: 8, soul: 8, energy: 0 });

describe("bearing", () => {
  it("stands upright when looked after and slumps when not", () => {
    expect(bearing(thriving, T0).slump).toBeLessThan(0.15);
    expect(bearing(depleted, T0).slump).toBeGreaterThan(0.85);
  });

  it("reads Mind in the eyes", () => {
    const sharp = bearing(state({ mind: 100 }), T0);
    const foggy = bearing(state({ mind: 0 }), T0);
    expect(sharp.weariness).toBe(0);
    expect(foggy.weariness).toBe(1);
  });

  it("reads Soul in the mouth", () => {
    expect(bearing(state({ soul: 100 }), T0).cheer).toBeGreaterThan(0.5);
    expect(bearing(state({ soul: 0 }), T0).cheer).toBeLessThan(0);
  });

  it("treats a middling day as level, not unhappy", () => {
    // Everything at 50 is an ordinary day. If that read as a downturned mouth
    // and half-closed eyes, the character would look miserable most of the
    // time she is looked at, and the signal would stop meaning anything.
    const ordinary = bearing(state({ mind: 50, body: 50, soul: 50 }), T0);
    expect(ordinary.cheer).toBeGreaterThan(-0.05);
    expect(ordinary.cheer).toBeLessThan(0.5);
    expect(ordinary.weariness).toBeLessThan(0.25);
  });

  it("breathes slower with less energy", () => {
    expect(bearing(state({ energy: 0 }), T0).breathSeconds).toBeGreaterThan(
      bearing(state({ energy: ENERGY_CAP }), T0).breathSeconds,
    );
  });

  it("flags only when energy is nearly gone", () => {
    expect(bearing(state({ energy: ENERGY_CAP }), T0).flagging).toBe(false);
    expect(bearing(state({ energy: 1 }), T0).flagging).toBe(true);
  });

  it("stays inside its stated range at every extreme", () => {
    // These drive transforms and opacities, so an out-of-range value shows up
    // as a limb in the wrong place rather than as an error.
    for (const s of [thriving, depleted, state({}), state({ mind: 0, soul: 100, body: 0 })]) {
      for (const at of [T0, T0 + 200 * HOUR]) {
        const b = bearing(s, at);
        expect(b.slump).toBeGreaterThanOrEqual(0);
        expect(b.slump).toBeLessThanOrEqual(1);
        expect(b.weariness).toBeGreaterThanOrEqual(0);
        expect(b.weariness).toBeLessThanOrEqual(1);
        expect(b.cheer).toBeGreaterThanOrEqual(-1);
        expect(b.cheer).toBeLessThanOrEqual(1);
      }
    }
  });

  it("sinks as you stay away, without any state changing", () => {
    // The Tamagotchi bargain: it goes on without you, and you can see that it
    // has. Mood falls with time idle, so cheer has to follow it down.
    const now = state({ mind: 70, body: 70, soul: 70 });
    expect(bearing(now, T0 + 72 * HOUR).cheer).toBeLessThan(bearing(now, T0).cheer);
  });
});
