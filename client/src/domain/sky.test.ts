import { describe, expect, it } from "vitest";

import { TRANSIT_BODIES, signAt } from "./ephemeris";
import { BODY_TOUCHES, lastIngress, newsWindowMs, skyInterrupt, skyNews, toneOf, weightOf } from "./sky";

const DAY = 86_400_000;
/** A fixed instant, so these are facts about the sky rather than about today. */
const WHEN = Date.UTC(2026, 7, 19, 12);

describe("how much of a deal an ingress is", () => {
  it("ranks the seven by how long they take to cross a sign", () => {
    const ranked = [...TRANSIT_BODIES]
      .map((b) => [b.key, weightOf(b.dwellDays)] as const)
      .sort((a, b) => a[1] - b[1])
      .map(([key]) => key);
    expect(ranked[0]).toBe("moon");
    expect(ranked[ranked.length - 1]).toBe("saturn");
  });

  it("puts the Moon at the bottom of the scale and Saturn at the top", () => {
    expect(weightOf(2.3)).toBeCloseTo(0, 6);
    expect(weightOf(880)).toBeCloseTo(1, 6);
  });

  it("calls the Moon passing and Saturn rare", () => {
    expect(toneOf(weightOf(2.3))).toBe("passing");
    expect(toneOf(weightOf(880))).toBe("rare");
    expect(toneOf(weightOf(30.4))).toBe("notable");
  });

  it("gives every body a part of you it speaks to", () => {
    for (const body of TRANSIT_BODIES) {
      expect(["mind", "body", "soul"], body.key).toContain(BODY_TOUCHES[body.key]);
    }
  });

  it("keeps the Moon news for hours and everything else for days", () => {
    expect(newsWindowMs(2.3)).toBeLessThan(DAY);
    // Saturn's own fraction would be four months, which is not news.
    expect(newsWindowMs(880)).toBe(3 * DAY);
  });
});

describe("finding the last ingress", () => {
  it("lands on a moment the body was not yet in the sign it is in now", () => {
    for (const body of TRANSIT_BODIES) {
      const at = lastIngress(body.body, body.dwellDays, WHEN);
      if (at === null) continue;
      const here = signAt(body.body, new Date(WHEN));
      // To the hour: just after is the new sign, an hour before is not.
      expect(signAt(body.body, new Date(at + 60_000)), body.key).toBe(here);
      expect(signAt(body.body, new Date(at - 3_600_001)), body.key).not.toBe(here);
    }
  });

  it("never reports an ingress in the future", () => {
    for (const body of TRANSIT_BODIES) {
      const at = lastIngress(body.body, body.dwellDays, WHEN);
      if (at !== null) expect(at, body.key).toBeLessThanOrEqual(WHEN);
    }
  });

  it("finds the Moon's within its own dwell, because it always just moved", () => {
    const moon = TRANSIT_BODIES.find((b) => b.key === "moon")!;
    const at = lastIngress(moon.body, moon.dwellDays, WHEN)!;
    expect(at).not.toBeNull();
    expect(WHEN - at).toBeLessThan(moon.dwellDays * DAY);
  });
});

describe("the interrupt", () => {
  it("reports the rarest first, not the most recent", () => {
    // If Saturn changed sign on Tuesday and the Moon did it this morning, the
    // one worth interrupting anybody for is Saturn.
    const events = skyNews(WHEN);
    for (let i = 1; i < events.length; i += 1) {
      expect(events[i - 1]!.weight).toBeGreaterThanOrEqual(events[i]!.weight);
    }
  });

  it("gives every event a stable id, a headline and a detail", () => {
    // Ids have to survive a reload, or an ingress interrupts every morning.
    for (const event of skyNews(WHEN)) {
      expect(event.id).toMatch(/^[a-z]+:[A-Z][a-z]+:\d{4}-\d{2}-\d{2}$/);
      expect(event.headline).toContain(event.sign);
      expect(event.detail.length).toBeGreaterThan(20);
    }
    expect(skyNews(WHEN)).toEqual(skyNews(WHEN));
  });

  it("shows nothing that has already been seen", () => {
    const first = skyInterrupt(WHEN, []);
    if (!first) return;
    const next = skyInterrupt(WHEN, [first.id]);
    expect(next?.id).not.toBe(first.id);
  });

  it("finds something over a fortnight, because the Moon moves every two days", () => {
    // A feature that fires once a season is not an interruption, it is a rumour.
    const days = Array.from({ length: 14 }, (_, i) => skyNews(WHEN + i * DAY));
    expect(days.filter((d) => d.length > 0).length).toBeGreaterThan(2);
  });
});
