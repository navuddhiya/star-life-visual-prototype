/**
 * Daily bundle generation.
 *
 * The rule that matters most here is D-06b: the placement comes from the
 * player's chart, and only the *variation* is chosen at random. Picking a
 * random sign would make the game impersonal, which is the opposite of the
 * product's purpose.
 *
 * Generation is seeded by player + local date + family (+ sleep state for the
 * Bedroom), so a reload reproduces the same bundle rather than rerolling it.
 */

import type { ContentAction, ContentFamily } from "../content/types";
import { createRng } from "./rng";
import type { BundleItem, ChartProfile, DailyBundle, Player, SleepState } from "./types";

/** Bedroom shows five state actions plus one transition trigger (FR-13, D-06c). */
export const BEDROOM_STATE_ACTION_COUNT = 5;

function knownValue(chart: ChartProfile, category: string): string | null {
  const placement = chart[category];
  if (!placement || placement.resolution !== "known" || !placement.value) return null;
  return placement.value;
}

/** Categories the catalog can serve for a family, in a stable order. */
export function catalogCategories(catalog: ContentAction[], family: ContentFamily): string[] {
  return [
    ...new Set(catalog.filter((a) => a.contentFamily === family).map((a) => a.placementCategory)),
  ].sort();
}

/**
 * Categories the catalog offers but the player's chart cannot resolve.
 * Surfaced so a short bundle is explainable rather than mysterious.
 */
export function unresolvedCategories(
  catalog: ContentAction[],
  family: ContentFamily,
  chart: ChartProfile,
): string[] {
  return catalogCategories(catalog, family).filter((c) => knownValue(chart, c) === null);
}

function candidatesFor(
  catalog: ContentAction[],
  family: ContentFamily,
  category: string,
  value: string,
): ContentAction[] {
  return catalog.filter(
    (a) =>
      a.contentFamily === family &&
      a.placementCategory === category &&
      a.placementValue === value,
  );
}

export interface GenerateBundleParams {
  player: Player;
  family: ContentFamily;
  localDate: string;
  /** Only consulted for the Bedroom. */
  sleepState: SleepState;
  catalog: ContentAction[];
}

function seedFor(p: GenerateBundleParams): string {
  const stateKey = p.family === "bedroom" ? p.sleepState : "";
  return `${p.player.id}|${p.localDate}|${p.family}|${stateKey}`;
}

function generateRoomBundle(p: GenerateBundleParams): ContentAction[] {
  const rng = createRng(seedFor(p));
  const chosen: ContentAction[] = [];

  for (const category of catalogCategories(p.catalog, p.family)) {
    const value = knownValue(p.player.chart, category);
    if (!value) continue;
    const pick = rng.pick(candidatesFor(p.catalog, p.family, category, value));
    if (pick) chosen.push(pick);
  }

  return chosen;
}

function generateBedroomBundle(p: GenerateBundleParams): ContentAction[] {
  const rng = createRng(seedFor(p));
  const stateType = p.sleepState === "awake" ? "awake" : "sleep";
  const triggerType = p.sleepState === "awake" ? "sleep" : "wake";

  const perCategory: ContentAction[] = [];
  const triggers: ContentAction[] = [];

  for (const category of catalogCategories(p.catalog, "bedroom")) {
    const value = knownValue(p.player.chart, category);
    if (!value) continue;

    const candidates = candidatesFor(p.catalog, "bedroom", category, value);
    const stateChoice = rng.pick(candidates.filter((a) => a.activityType === stateType));
    if (stateChoice) perCategory.push(stateChoice);
    triggers.push(...candidates.filter((a) => a.activityType === triggerType));
  }

  const stateActions = rng.shuffle(perCategory).slice(0, BEDROOM_STATE_ACTION_COUNT);
  const trigger = rng.pick(triggers);

  return rng.shuffle(trigger ? [...stateActions, trigger] : stateActions);
}

export function generateBundle(p: GenerateBundleParams): DailyBundle {
  const actions = p.family === "bedroom" ? generateBedroomBundle(p) : generateRoomBundle(p);

  return {
    family: p.family,
    localDate: p.localDate,
    sleepState: p.family === "bedroom" ? p.sleepState : null,
    items: actions.map((action) => ({ action, completedAt: null })),
  };
}

/** True when a stored bundle is still the right one for today and this state. */
export function isBundleCurrent(bundle: DailyBundle | null, p: GenerateBundleParams): boolean {
  if (!bundle) return false;
  if (bundle.family !== p.family || bundle.localDate !== p.localDate) return false;
  if (p.family === "bedroom" && bundle.sleepState !== p.sleepState) return false;
  return true;
}

/** Return the stored bundle when it is still valid, otherwise a fresh one. */
export function ensureDailyBundle(
  existing: DailyBundle | null,
  p: GenerateBundleParams,
): DailyBundle {
  return isBundleCurrent(existing, p) ? existing! : generateBundle(p);
}

/**
 * The single custom element on show in the Kitchen today (FR-05).
 * The first eligible one wins, matching the mechanics document.
 */
export function activeCustomElement(bundle: DailyBundle): string | null {
  return bundle.items.find((item) => item.action.customElement)?.action.customElement ?? null;
}

/** Stations that should be interactive: those backed by an incomplete item. */
export function activeStations(bundle: DailyBundle): string[] {
  return [
    ...new Set(
      bundle.items.filter((i) => i.completedAt === null).map((i) => i.action.stationId),
    ),
  ];
}

export function bundleItemById(bundle: DailyBundle, actionId: string): BundleItem | undefined {
  return bundle.items.find((i) => i.action.id === actionId);
}
