/**
 * Bedroom neatness (FR-14).
 *
 * Neatness is a property of the player's chart, not of what they did today: it
 * is the average authored `Neatness_Score` across their resolved Bedroom
 * placements. It selects a visual treatment only — station geometry and the
 * set of available interactions never change with it.
 *
 * Thresholds are calibrated against the authored data, which spans -10..20 with
 * a mean near +5. They are tuning values and expected to move after playtesting.
 */

import type { ContentAction } from "../content/types";
import type { ChartProfile } from "./types";

export type NeatnessBand = "cluttered" | "lived_in" | "organized";

/** A negative average reads as clutter; a strongly positive one as order. */
export const CLUTTERED_BELOW = 0;
export const ORGANIZED_AT_OR_ABOVE = 10;

export interface Neatness {
  /** Average authored neatness across the player's Bedroom placements. */
  score: number;
  band: NeatnessBand;
  /** How many placements contributed; zero means the band is a default. */
  sampleSize: number;
}

export function neatnessBand(score: number): NeatnessBand {
  if (score < CLUTTERED_BELOW) return "cluttered";
  if (score >= ORGANIZED_AT_OR_ABOVE) return "organized";
  return "lived_in";
}

export function deriveNeatness(catalog: ContentAction[], chart: ChartProfile): Neatness {
  // Neatness is authored per placement row, so collapse the three variations.
  const perPlacement = new Map<string, number>();

  for (const action of catalog) {
    if (action.contentFamily !== "bedroom" || action.neatnessDelta === undefined) continue;

    const placement = chart[action.placementCategory];
    if (!placement || placement.resolution !== "known") continue;
    if (placement.value !== action.placementValue) continue;

    perPlacement.set(`${action.placementCategory}:${action.placementValue}`, action.neatnessDelta);
  }

  const scores = [...perPlacement.values()];
  if (scores.length === 0) {
    // No resolved Bedroom placements: present the neutral room rather than a
    // cluttered one, so an incomplete chart never looks like a punishment.
    return { score: 0, band: "lived_in", sampleSize: 0 };
  }

  const score = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  return { score, band: neatnessBand(score), sampleSize: scores.length };
}
