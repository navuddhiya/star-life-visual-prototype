import { describe, expect, it } from "vitest";

import {
  ARM_LENGTH,
  armGeometry,
  cycleSeconds,
  idleAt,
  IDLE_BY_ROOM,
  REST_SECONDS,
} from "./idle";

const ROOMS = ["hobby", "kitchen", "bedroom"];

describe("what she does while nothing is happening", () => {
  it("gives every room its own things to do", () => {
    // Standing identically in three different places is what makes a character
    // read as a sprite rather than as someone who lives there.
    const lists = ROOMS.map((room) => IDLE_BY_ROOM[room]!.map((i) => i.id).join(","));
    expect(new Set(lists).size).toBe(ROOMS.length);
    for (const room of ROOMS) expect(IDLE_BY_ROOM[room]!.length, room).toBeGreaterThanOrEqual(3);
  });

  it("uses unique ids", () => {
    const ids = ROOMS.flatMap((room) => IDLE_BY_ROOM[room]!.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("shows each activity in turn and rests in between", () => {
    // A room that is a continuous loop of business is as wrong as one where
    // nothing happens.
    for (const room of ROOMS) {
      const seen: Array<string | null> = [];
      for (let s = 0; s < cycleSeconds(room); s += 1) {
        const at = idleAt(room, s);
        const id = at?.id ?? null;
        if (seen[seen.length - 1] !== id) seen.push(id);
      }
      const expected = IDLE_BY_ROOM[room]!.flatMap((i) => [i.id, null]);
      expect(seen, room).toEqual(expected);
    }
  });

  it("gives each activity the time the catalogue says", () => {
    for (const room of ROOMS) {
      for (const activity of IDLE_BY_ROOM[room]!) {
        const held = Array.from({ length: cycleSeconds(room) }, (_, s) => idleAt(room, s)).filter(
          (a) => a?.id === activity.id,
        ).length;
        expect(held, `${room}/${activity.id}`).toBe(activity.seconds);
      }
    }
  });

  it("comes round again rather than stopping", () => {
    for (const room of ROOMS) {
      const cycle = cycleSeconds(room);
      expect(idleAt(room, 3)).toBe(idleAt(room, 3 + cycle));
      expect(idleAt(room, 3)).toBe(idleAt(room, 3 + cycle * 7));
    }
  });

  it("does nothing in a room it has nothing for, and nothing before time starts", () => {
    expect(idleAt("bathroom", 4)).toBeNull();
    expect(idleAt("hobby", -1)).toBeNull();
  });

  it("rests for the same beat in every room", () => {
    for (const room of ROOMS) {
      const list = IDLE_BY_ROOM[room]!;
      const busy = list.reduce((sum, i) => sum + i.seconds, 0);
      expect(cycleSeconds(room), room).toBe(busy + REST_SECONDS * list.length);
    }
  });
});

describe("the arm", () => {
  const shoulderX = 68;
  const shoulderY = 82;

  it("hangs straight down when there is nothing to do", () => {
    const g = armGeometry(shoulderX, shoulderY, ARM_LENGTH, { upper: 0, fore: 0 }, 1);
    expect(g.hand.x).toBeCloseTo(shoulderX, 6);
    expect(g.hand.y).toBeCloseTo(shoulderY + ARM_LENGTH, 6);
  });

  it("bends at the elbow instead of swinging rigidly", () => {
    // A rigid arm cannot put a hand near a face: swung far enough to raise the
    // hand, it sweeps it out past the body instead, which is how the mug ended
    // up in mid-air beside her.
    const straight = armGeometry(shoulderX, shoulderY, ARM_LENGTH, { upper: -144, fore: 0 }, 1);
    const bent = armGeometry(shoulderX, shoulderY, ARM_LENGTH, { upper: -144, fore: -125 }, 1);
    expect(bent.elbow).toEqual(straight.elbow);
    expect(Math.abs(bent.hand.x - 50)).toBeLessThan(Math.abs(straight.hand.x - 50));
  });

  it("brings a raised hand to the mouth, not across the chest or out past the shoulder", () => {
    // The pose was authored by guessing angles first, and put the mug on the
    // far side of her face. Every pose is solved backwards from the hand now.
    const g = armGeometry(shoulderX, shoulderY, ARM_LENGTH, { upper: -144, fore: -125 }, 1);
    expect(g.hand.x).toBeGreaterThan(50);
    expect(g.hand.x).toBeLessThan(shoulderX);
    // Beside the chin, which sits around y = 63.
    expect(g.hand.y).toBeGreaterThan(45);
    expect(g.hand.y).toBeLessThan(75);
  });

  it("takes the elbow outward on a raised pose, because a tucked one cannot reach", () => {
    const raised = armGeometry(shoulderX, shoulderY, ARM_LENGTH, { upper: -144, fore: -125 }, 1);
    expect(raised.elbow.x).toBeGreaterThan(shoulderX);
    expect(raised.elbow.y).toBeLessThan(shoulderY);
  });

  it("mirrors on the other side", () => {
    const pose = { upper: 30, fore: 42 };
    const right = armGeometry(50 + 18, shoulderY, ARM_LENGTH, pose, 1);
    const left = armGeometry(50 - 18, shoulderY, ARM_LENGTH, pose, -1);
    expect(50 - left.hand.x).toBeCloseTo(right.hand.x - 50, 6);
    expect(left.hand.y).toBeCloseTo(right.hand.y, 6);
  });

  it("keeps every pose's hand somewhere on the figure", () => {
    // A hand off the side of the box is a prop floating in the room.
    for (const room of ROOMS) {
      for (const activity of IDLE_BY_ROOM[room]!) {
        for (const [side, pose] of [
          [1, activity.pose.near],
          [-1, activity.pose.far],
        ] as const) {
          const g = armGeometry(50 + side * 18, shoulderY, ARM_LENGTH, pose, side);
          expect(g.hand.x, `${activity.id} ${side}`).toBeGreaterThan(2);
          expect(g.hand.x, `${activity.id} ${side}`).toBeLessThan(98);
          expect(g.hand.y, `${activity.id} ${side}`).toBeGreaterThan(0);
          expect(g.hand.y, `${activity.id} ${side}`).toBeLessThan(200);
        }
      }
    }
  });
});
