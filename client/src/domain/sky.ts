/**
 * When the sky changes, and what to say about it.
 *
 * Everything else in the game happens because you tapped something. This is the
 * one thing that happens because the sky did, which is the point of it: a game
 * about living alongside transits ought to occasionally be interrupted by one.
 *
 * All seven traditional bodies, not only the Moon. That was the product
 * owner's call and it is the better one, because the seven have wildly
 * different cadences and that difference is the whole texture of the feature.
 * The Moon changes sign every two and a bit days and is barely news; Saturn
 * does it about every two and a half years and is the sort of thing people
 * remember where they were for. So an ingress carries a **weight** taken from
 * how long the body dwells, the rarest event wins when two land together, and
 * the copy changes register with it.
 *
 * No mechanical reward attaches to any of this. AGENTS.md rules out reward
 * loops, and "the sky moved, so this room is worth more points today" would be
 * exactly one. What an ingress does is point: it names the part of you the body
 * governs, and the room where that part is looked after.
 */

import { Body } from "astronomy-engine";

import type { ZodiacSign } from "../content/types";
import { signAt, TRANSIT_BODIES, type TransitBodyKey } from "./ephemeris";

const DAY_MS = 86_400_000;

/** Which of the three a body speaks to. Traditional significations, plainly. */
export const BODY_TOUCHES: Record<TransitBodyKey, "mind" | "body" | "soul"> = {
  moon: "soul",
  sun: "body",
  mercury: "mind",
  venus: "soul",
  mars: "body",
  jupiter: "mind",
  saturn: "body",
};

/** What each body is doing when it arrives somewhere, in one clause. */
const BODY_ERRAND: Record<TransitBodyKey, string> = {
  moon: "changes what you want from a day",
  sun: "changes what the days are for",
  mercury: "changes how you think and what you say",
  venus: "changes what you find pleasant",
  mars: "changes what you have the appetite to start",
  jupiter: "widens whatever it lands on",
  saturn: "asks for the long, unglamorous version",
};

/**
 * How big a deal an ingress is, 0 to 1.
 *
 * From the log of the dwell time, so the spread between a two-day Moon and a
 * two-and-a-half-year Saturn reads as a handful of steps rather than as a
 * factor of four hundred.
 */
export function weightOf(dwellDays: number): number {
  const min = Math.log(2.3);
  const max = Math.log(880);
  return Math.min(1, Math.max(0, (Math.log(dwellDays) - min) / (max - min)));
}

export type SkyTone = "passing" | "notable" | "rare";

export function toneOf(weight: number): SkyTone {
  if (weight >= 0.72) return "rare";
  if (weight >= 0.34) return "notable";
  return "passing";
}

export interface SkyEvent {
  /** Stable, so an event can be dismissed once and stay dismissed. */
  id: string;
  body: TransitBodyKey;
  label: string;
  sign: ZodiacSign;
  /** When it crossed, to the hour. */
  at: number;
  weight: number;
  tone: SkyTone;
  touches: "mind" | "body" | "soul";
  headline: string;
  detail: string;
}

/**
 * How long an ingress stays news.
 *
 * A fraction of the body's own dwell, capped: the Moon is news for eight hours
 * because it will have moved on by the weekend, and Saturn is news for three
 * days rather than for the four months that the same fraction would give.
 */
export function newsWindowMs(dwellDays: number): number {
  return Math.min(dwellDays * 0.15, 3) * DAY_MS;
}

/**
 * When this body last entered the sign it is in now.
 *
 * Walks back in steps sized to the body until the sign differs, then bisects to
 * the hour. Cheap even for Saturn, because it stops at the first step that
 * disagrees rather than scanning the whole dwell.
 */
export function lastIngress(body: Body, dwellDays: number, now: number): number | null {
  const here = signAt(body, new Date(now));
  const step = Math.max(0.1, dwellDays / 24) * DAY_MS;
  const limit = now - dwellDays * 2.5 * DAY_MS;

  let inside = now;
  let outside = now - step;
  while (outside > limit && signAt(body, new Date(outside)) === here) {
    inside = outside;
    outside -= step;
  }
  // Retrograde bodies can sit in a sign longer than twice their mean dwell, so
  // a search that runs out is "no ingress recently" rather than an error.
  if (signAt(body, new Date(outside)) === here) return null;

  for (let i = 0; i < 40 && inside - outside > 3_600_000; i += 1) {
    const mid = (inside + outside) / 2;
    if (signAt(body, new Date(mid)) === here) inside = mid;
    else outside = mid;
  }
  return inside;
}

const HEADLINE: Record<SkyTone, (label: string, sign: string) => string> = {
  passing: (label, sign) => `${label} slipped into ${sign}`,
  notable: (label, sign) => `${label} has moved into ${sign}`,
  rare: (label, sign) => `${label} has entered ${sign}`,
};

const CLOSER: Record<SkyTone, string> = {
  passing: "It will have moved on again in a couple of days.",
  notable: "It stays there for a few weeks.",
  rare: "It will be there for years. This is one of the slow ones.",
};

/**
 * Everything that counts as news right now, rarest first.
 *
 * Rarest rather than most recent: if Saturn changed sign on Tuesday and the
 * Moon did it this morning, the one worth interrupting anybody for is Saturn.
 */
export function skyNews(now: number): SkyEvent[] {
  const events: SkyEvent[] = [];

  for (const meta of TRANSIT_BODIES) {
    const at = lastIngress(meta.body, meta.dwellDays, now);
    if (at === null || now - at > newsWindowMs(meta.dwellDays)) continue;

    const sign = signAt(meta.body, new Date(now));
    const weight = weightOf(meta.dwellDays);
    const tone = toneOf(weight);
    const touches = BODY_TOUCHES[meta.key];

    events.push({
      id: `${meta.key}:${sign}:${new Date(at).toISOString().slice(0, 10)}`,
      body: meta.key,
      label: meta.label,
      sign,
      at,
      weight,
      tone,
      touches,
      headline: HEADLINE[tone](meta.label, sign),
      detail: `${meta.label} ${BODY_ERRAND[meta.key]}. ${CLOSER[tone]}`,
    });
  }

  return events.sort((a, b) => b.weight - a.weight);
}

/** The one worth interrupting for, if any of it has not been seen. */
export function skyInterrupt(now: number, seen: string[] | undefined): SkyEvent | null {
  const dismissed = new Set(seen ?? []);
  return skyNews(now).find((event) => !dismissed.has(event.id)) ?? null;
}
