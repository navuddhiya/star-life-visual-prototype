import { describe, expect, it } from "vitest";

import layoutJson from "../content/generated/layout.json";
import { BACK, depthOf, project, type Rect } from "./perspective";
import { artFrame, ART_SLOTS } from "./wallart";

interface RoomLayout {
  scenery: Array<{ label: string; rect: Rect }>;
}
const layout = layoutJson as unknown as Record<string, RoomLayout>;

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

describe("where the art hangs", () => {
  for (const room of Object.keys(ART_SLOTS)) {
    it(`${room} hangs it on the back wall`, () => {
      const frame = artFrame(room)!;
      expect(frame.x).toBeGreaterThanOrEqual(BACK.x0);
      expect(frame.x + frame.width).toBeLessThanOrEqual(BACK.x1);
      expect(frame.y).toBeGreaterThanOrEqual(BACK.ceilY);
      expect(frame.y + frame.height).toBeLessThanOrEqual(BACK.floorY);
    });

    it(`${room} hangs it on empty wall`, () => {
      // The whole point is to fill a bare stretch. A frame behind the shelves
      // is worse than no frame, and furniture moves — so this is checked
      // rather than eyeballed once.
      const frame = artFrame(room)!;
      for (const piece of layout[room]!.scenery) {
        const depth = depthOf(piece.label);
        // Only things at the wall can cover it; anything further forward is
        // lower on the screen and passes in front of nothing.
        if (depth > 0.12) continue;
        expect(overlaps(frame, project(piece.rect, depth)), `${piece.label} covers the art`).toBe(false);
      }
    });
  }
});
