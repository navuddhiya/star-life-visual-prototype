import { describe, expect, it } from "vitest";

import layoutJson from "../content/generated/layout.json";
import {
  BACK,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  FLAT_GROUND_Y,
  depthOf,
  frameAt,
  project,
  type Rect,
} from "./perspective";

interface RoomLayout {
  scenery: Array<{ label: string; rect: Rect }>;
  stations: Record<string, Rect>;
  stationLabels: Record<string, string>;
}
const layout = layoutJson as unknown as Record<string, RoomLayout>;

const onFloor: Rect = { x: 0, y: 482, width: 320, height: FLAT_GROUND_Y - 482 };

describe("the room frame", () => {
  it("is the back wall at depth zero", () => {
    const frame = frameAt(0);
    expect(frame.x0).toBe(BACK.x0);
    expect(frame.x1).toBe(BACK.x1);
    expect(frame.floorY).toBe(BACK.floorY);
  });

  it("is the whole stage at depth one", () => {
    const frame = frameAt(1);
    expect(frame.x0).toBe(0);
    expect(frame.x1).toBe(DESIGN_WIDTH);
    expect(frame.floorY).toBe(DESIGN_HEIGHT);
  });

  it("widens as it comes forward", () => {
    const widths = [0, 0.25, 0.5, 0.75, 1].map((t) => frameAt(t).x1 - frameAt(t).x0);
    for (let i = 1; i < widths.length; i += 1) expect(widths[i]!).toBeGreaterThan(widths[i - 1]!);
  });
});

describe("projecting a piece", () => {
  it("stands it on the floor at its own depth", () => {
    for (const t of [0, 0.2, 0.5, 1]) {
      const box = project(onFloor, t);
      expect(box.y + box.height).toBeCloseTo(frameAt(t).floorY, 5);
    }
  });

  it("grows it as it comes forward", () => {
    const near = project(onFloor, 0.6);
    const far = project(onFloor, 0);
    expect(near.width).toBeGreaterThan(far.width);
    expect(near.height).toBeGreaterThan(far.height);
  });

  it("keeps its proportions at every depth", () => {
    const ratios = [0, 0.3, 0.7, 1].map((t) => {
      const box = project(onFloor, t);
      return box.width / box.height;
    });
    for (const ratio of ratios) expect(ratio).toBeCloseTo(ratios[0]!, 5);
  });

  it("keeps a raised piece raised", () => {
    // A rectangle that stops short of the ground — a window, or a hob on a
    // worktop — must not be dropped onto the floor.
    const raised: Rect = { x: 0, y: 200, width: 320, height: 300 };
    const box = project(raised, 0);
    expect(box.y + box.height).toBeLessThan(frameAt(0).floorY - 100);
  });

  it("puts the Kitchen hob and the sink counter on one line", () => {
    const kitchen = layout.kitchen!;
    const stove = kitchen.scenery.find((s) => s.label === "Stove")!;
    const sink = kitchen.scenery.find((s) => s.label === "Sink")!;
    const oven = kitchen.scenery.find((s) => s.label === "Oven")!;

    const hob = project(stove.rect, depthOf("Stove"));
    const counter = project(sink.rect, depthOf("Sink"));
    const ovenBox = project(oven.rect, depthOf("Oven"));

    expect(hob.y).toBeCloseTo(counter.y, 5);
    // And the oven starts exactly where the hob ends, with no gap and no
    // overlap — the two used to be laid out independently and drifted.
    expect(ovenBox.y).toBeCloseTo(hob.y + hob.height, 5);
  });
});

describe("every room, projected", () => {
  for (const [room, data] of Object.entries(layout)) {
    it(`${room} fits inside the stage`, () => {
      for (const { label, rect } of data.scenery) {
        const box = project(rect, depthOf(label));
        expect(box.y, `${label} top`).toBeGreaterThan(-12);
        expect(box.y + box.height, `${label} bottom`).toBeLessThan(DESIGN_HEIGHT + 12);
        expect(box.x, `${label} left`).toBeGreaterThan(-12);
        expect(box.x + box.width, `${label} right`).toBeLessThan(DESIGN_WIDTH + 12);
      }
    });

    it(`${room} keeps every hotspot on screen`, () => {
      for (const [station, rect] of Object.entries(data.stations)) {
        const box = project(rect, depthOf(data.stationLabels[station]));
        const cx = box.x + box.width / 2;
        const cy = box.y + box.height / 2;
        expect(cx, `${station} x`).toBeGreaterThan(40);
        expect(cx, `${station} x`).toBeLessThan(DESIGN_WIDTH - 40);
        expect(cy, `${station} y`).toBeGreaterThan(40);
        expect(cy, `${station} y`).toBeLessThan(DESIGN_HEIGHT - 40);
      }
    });

    it(`${room} names the furniture every hotspot belongs to`, () => {
      // Without this the hotspot falls back to a default depth and drifts off
      // the piece it marks.
      for (const station of Object.keys(data.stations)) {
        expect(data.stationLabels[station], station).toBeTruthy();
      }
    });
  }
});
