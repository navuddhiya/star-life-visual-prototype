/**
 * What today's energy will actually buy.
 *
 * The bundles offer seventeen things and twenty-two energy buys three or four
 * of them. That was always true and was nowhere on screen: the player saw a
 * list and a number, and nothing connected the two, so the scarcity that is
 * meant to make choosing matter read instead as an arbitrary refusal when the
 * fourth tap did nothing.
 *
 * This turns the list into a budget. Nothing here changes what anything costs —
 * it says out loud what the costs already mean.
 */

import type { BundleItem, DailyBundle } from "./types";

export interface Budget {
  /** Still available today, across everywhere. */
  offered: number;
  /** Already done today. */
  done: number;
  /**
   * How many of the offered ones this energy would cover, cheapest first.
   *
   * Cheapest first is the honest ceiling: it is the largest number of things
   * that could still be done, not a recommendation to do the cheap ones.
   */
  affordable: number;
  /** The cheapest thing still on offer, so "nothing yet" can say how far off. */
  cheapest: number | null;
}

function summarise(items: BundleItem[], energy: number): Budget {
  const open = items.filter((item) => item.completedAt === null);
  const costs = open.map((item) => item.action.energyCost).sort((a, b) => a - b);

  let spend = 0;
  let affordable = 0;
  for (const cost of costs) {
    if (spend + cost > energy) break;
    spend += cost;
    affordable += 1;
  }

  return {
    offered: open.length,
    done: items.length - open.length,
    affordable,
    cheapest: costs[0] ?? null,
  };
}

/** The budget for one station's worth of actions. */
export function budgetFor(items: BundleItem[], energy: number): Budget {
  return summarise(items, energy);
}

/** The budget across every room's bundle for today. */
export function dayBudget(
  bundles: Partial<Record<string, DailyBundle>>,
  energy: number,
  localDate: string,
): Budget {
  const items = Object.values(bundles)
    .filter((bundle): bundle is DailyBundle => Boolean(bundle) && bundle!.localDate === localDate)
    .flatMap((bundle) => bundle.items);
  return summarise(items, energy);
}

/**
 * The budget in a phrase.
 *
 * Deliberately not a bar or a percentage. The question a player is actually
 * asking is "how many more things can I do", and that has a whole-number answer.
 */
export function describeBudget(budget: Budget): string {
  if (budget.offered === 0) return "Nothing left on offer today.";
  if (budget.affordable === 0) {
    return budget.cheapest === null
      ? "Not enough energy for anything yet."
      : `Not enough for anything yet — the cheapest is ${budget.cheapest}.`;
  }
  if (budget.affordable >= budget.offered) return `Enough for all ${budget.offered}.`;
  return `Enough for ${budget.affordable} of ${budget.offered}.`;
}
