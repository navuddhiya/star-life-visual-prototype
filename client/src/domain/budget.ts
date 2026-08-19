/**
 * What a station's actions cost against the energy in hand.
 *
 * This began as help text — a line saying "enough for 3 of 7" on the rail and
 * in every bubble. The product owner's read was that it was clutter, and she is
 * right: the answer belongs on the *object*, not in a sentence about the
 * object. A hotspot you can afford to use should look different from one you
 * cannot, and then nothing needs explaining.
 *
 * So all that survives is the question a hotspot asks: is there anything here I
 * could do right now?
 */

import type { BundleItem } from "./types";

export interface StationBudget {
  /** Still available here. */
  offered: number;
  /** How many of them this energy would cover, cheapest first. */
  affordable: number;
  /** The cheapest still on offer, or null when there is nothing left. */
  cheapest: number | null;
}

export function budgetFor(items: BundleItem[], energy: number): StationBudget {
  const open = items.filter((item) => item.completedAt === null);
  const costs = open.map((item) => item.action.energyCost).sort((a, b) => a - b);

  // Cheapest first is the honest ceiling: the largest number of things that
  // could still be done, rather than a recommendation to do the cheap ones.
  let spend = 0;
  let affordable = 0;
  for (const cost of costs) {
    if (spend + cost > energy) break;
    spend += cost;
    affordable += 1;
  }

  return { offered: open.length, affordable, cheapest: costs[0] ?? null };
}

/**
 * How a station reads at a glance.
 *
 * Three states, and they are about the object rather than about the player:
 * everything here is done, there is something here you could do, or there is
 * something here but not yet.
 */
export type StationState = "done" | "ready" | "waiting";

export function stationState(items: BundleItem[], energy: number): StationState {
  const budget = budgetFor(items, energy);
  if (budget.offered === 0) return "done";
  return budget.affordable > 0 ? "ready" : "waiting";
}
