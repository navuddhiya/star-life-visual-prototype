/**
 * Test fixtures. Not part of the shipped app — kept beside the domain so the
 * tests read as specifications rather than as setup code.
 */

import type { ActivityType, ContentAction, ContentFamily } from "../content/types";
import type { ChartProfile, GameState, Player } from "./types";

export const T0 = Date.UTC(2026, 7, 5, 9, 0, 0);
export const HOUR = 60 * 60 * 1000;

export function action(overrides: Partial<ContentAction> = {}): ContentAction {
  const family: ContentFamily = overrides.contentFamily ?? "manifestation";
  const category = overrides.placementCategory ?? "rising";
  const value = overrides.placementValue ?? "Aries";
  const variationId = overrides.variationId ?? 1;

  return {
    id: `${family}:${category}:${value}:${variationId}`,
    contentFamily: family,
    placementCategory: category,
    placementValue: value,
    variationId,
    title: "Journal bold goals",
    stationId: "desk",
    animationId: "writing in journal",
    energyCost: 4,
    mindDelta: 10,
    bodyDelta: 5,
    soulDelta: 5,
    why: "Because the chart says so.",
    ...overrides,
  };
}

/** Three variations for one placement. */
export function variations(
  family: ContentFamily,
  category: string,
  value: string,
  extra: Partial<ContentAction> = {},
): ContentAction[] {
  return [1, 2, 3].map((variationId) =>
    action({
      contentFamily: family,
      placementCategory: category,
      placementValue: value,
      variationId,
      title: `Do thing ${variationId}`,
      ...extra,
    }),
  );
}

/** One Bedroom placement: an awake action, a sleep action, and a wake trigger. */
export function bedroomPlacement(
  category: string,
  value: string,
  neatnessDelta = 5,
): ContentAction[] {
  const types: ActivityType[] = ["awake", "sleep", "wake"];
  return types.map((activityType, index) =>
    action({
      contentFamily: "bedroom",
      placementCategory: category,
      placementValue: value,
      variationId: index + 1,
      title: `${activityType} thing`,
      stationId: "bed",
      activityType,
      neatnessDelta,
    }),
  );
}

export function chart(entries: Record<string, string>): ChartProfile {
  const profile: ChartProfile = {};
  for (const [category, value] of Object.entries(entries)) {
    profile[category] = { resolution: "known", value };
  }
  return profile;
}

export function player(overrides: Partial<Player> = {}): Player {
  return {
    id: "player-1",
    timeZone: "Asia/Bangkok",
    chart: chart({ rising: "Aries", venus_sign: "Taurus" }),
    ...overrides,
  };
}

export function state(overrides: Partial<GameState> = {}): GameState {
  return {
    mind: 50,
    body: 50,
    soul: 50,
    energy: 11,
    mood: 50,
    sleepState: "awake",
    lastDecayAt: T0,
    lastEnergyAt: T0,
    lastInteractionAt: T0,
    ...overrides,
  };
}
