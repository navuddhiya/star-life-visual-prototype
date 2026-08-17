/**
 * Normalises the three authoring CSVs into the canonical `ContentAction` shape.
 *
 * Each CSV row holds one placement and three authored variations of the action
 * for it, so one row yields up to three canonical actions.
 *
 * Rows carrying an `error` issue are excluded from the catalog — per
 * `PHASE_1_REQUIREMENTS.md`, validation *rejects* bad content rather than
 * shipping it. Warnings are reported but kept.
 */

import type { CsvRow } from "./csv";
import {
  HOUSE_ORDINALS,
  MAX_STAT_DELTA,
  MIN_STAT_DELTA,
  VALID_ENERGY_COSTS,
  ZODIAC_SIGNS,
  wordCount,
  type ActivityType,
  type ContentAction,
  type ContentCatalog,
  type ContentFamily,
  type ContentIssue,
} from "./types";

const SIGN_ALT = ZODIAC_SIGNS.join("|");
const HOUSE_ALT = HOUSE_ORDINALS.join("|");

interface CategoryPattern {
  key: string;
  pattern: RegExp;
}

/** Manifestation placements use prose forms ("Aries Rising", "Venus in 3rd House"). */
const MANIFESTATION_CATEGORIES: CategoryPattern[] = [
  { key: "rising", pattern: new RegExp(`^(${SIGN_ALT}) Rising$`) },
  { key: "jupiter_house", pattern: new RegExp(`^Jupiter in (${HOUSE_ALT}) House$`) },
  { key: "jupiter_sign", pattern: new RegExp(`^Jupiter in (${SIGN_ALT})$`) },
  { key: "venus_house", pattern: new RegExp(`^Venus in (${HOUSE_ALT}) House$`) },
  { key: "venus_sign", pattern: new RegExp(`^Venus in (${SIGN_ALT})$`) },
];

/** Eating and Bedroom placements are uniformly "<Category Label> <Sign>". */
function labelled(pairs: ReadonlyArray<readonly [label: string, key: string]>): CategoryPattern[] {
  return pairs.map(([label, key]) => ({
    key,
    pattern: new RegExp(`^${label} (${SIGN_ALT})$`),
  }));
}

const EATING_CATEGORIES = labelled([
  ["Moon Sign", "moon_sign"],
  ["6th House Ruler", "sixth_house_ruler"],
  ["Venus Sign", "venus_sign"],
  ["2nd House Sign", "second_house_sign"],
  ["Mars Sign", "mars_sign"],
  ["4th House Sign", "fourth_house_sign"],
]);

const BEDROOM_CATEGORIES = labelled([
  ["12th House Ruler", "twelfth_house_ruler"],
  ["Moon Sign", "moon_sign"],
  ["Rising Sign", "rising_sign"],
  ["Venus Sign", "venus_sign"],
  ["6th House Ruler", "sixth_house_ruler"],
  ["Mercury Sign", "mercury_sign"],
  ["Saturn Placement", "saturn_placement"],
  ["Mars Placement", "mars_placement"],
  ["8th House Ruler", "eighth_house_ruler"],
  ["Neptune Placement", "neptune_placement"],
]);

const CATEGORY_PATTERNS: Record<ContentFamily, CategoryPattern[]> = {
  manifestation: MANIFESTATION_CATEGORIES,
  eating: EATING_CATEGORIES,
  bedroom: BEDROOM_CATEGORIES,
};

/**
 * Categories each room's daily bundle requires, from FR-04, FR-05 and the
 * architecture's content-normalisation table. The importer compares the parsed
 * catalog against these so a missing category is reported, not silently
 * absorbed into a short bundle.
 */
export const EXPECTED_CATEGORIES: Record<ContentFamily, readonly string[]> = {
  manifestation: [
    "rising",
    "second_house_ruler",
    "jupiter_sign",
    "jupiter_house",
    "venus_sign",
    "venus_house",
  ],
  eating: [
    "moon_sign",
    "sixth_house_ruler",
    "venus_sign",
    "second_house_sign",
    "mars_sign",
    "fourth_house_sign",
  ],
  bedroom: [
    "twelfth_house_ruler",
    "moon_sign",
    "rising_sign",
    "venus_sign",
    "sixth_house_ruler",
    "mercury_sign",
    "saturn_placement",
    "mars_placement",
    "eighth_house_ruler",
    "neptune_placement",
  ],
};

export interface ParsedPlacement {
  category: string;
  value: string;
}

/** Resolve a raw placement string to a category key and value, or null. */
export function parsePlacement(family: ContentFamily, placement: string): ParsedPlacement | null {
  for (const { key, pattern } of CATEGORY_PATTERNS[family]) {
    const match = pattern.exec(placement.trim());
    if (match?.[1]) return { category: key, value: match[1] };
  }
  return null;
}

const ACTIVITY_TYPES: readonly string[] = ["awake", "sleep", "wake"];

function toNumber(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * Normalise one family's rows.
 *
 * `rows` must be in source order — the index is reported as `sourceRow` so a
 * content author can find the offending line.
 */
export function normalizeFamily(family: ContentFamily, rows: CsvRow[]): ContentCatalog {
  const actions: ContentAction[] = [];
  const issues: ContentIssue[] = [];

  rows.forEach((row, rowIndex) => {
    const sourceRow = rowIndex + 1;
    const placement = row.Placement ?? "";

    const report = (severity: ContentIssue["severity"], field: string, message: string) => {
      issues.push({ severity, family, sourceRow, placement, field, message });
    };

    const parsed = parsePlacement(family, placement);
    if (!parsed) {
      report("error", "Placement", `Unrecognised placement "${placement}" for ${family}`);
      return;
    }

    const energyCost = toNumber(row.Energy_Cost);
    const mindDelta = toNumber(row.Mind_Impact);
    const bodyDelta = toNumber(row.Body_Impact);
    const soulDelta = toNumber(row.Soul_Impact);
    const why = (row.Why ?? "").trim();

    // Row-level problems invalidate all three variations, so check once.
    let rowValid = true;

    if (energyCost === null || !VALID_ENERGY_COSTS.includes(energyCost as 4 | 6 | 8)) {
      report("error", "Energy_Cost", `Energy cost must be one of 4, 6, 8 (got "${row.Energy_Cost}")`);
      rowValid = false;
    }

    for (const [field, value] of [
      ["Mind_Impact", mindDelta],
      ["Body_Impact", bodyDelta],
      ["Soul_Impact", soulDelta],
    ] as const) {
      if (value === null) {
        report("error", field, `Missing or non-numeric stat delta ("${row[field]}")`);
        rowValid = false;
      } else if (value < MIN_STAT_DELTA || value > MAX_STAT_DELTA) {
        report("error", field, `Stat delta ${value} outside [${MIN_STAT_DELTA}, ${MAX_STAT_DELTA}]`);
        rowValid = false;
      }
    }

    if (why === "") {
      report("error", "Why", "Missing explanation — FR-09 requires a 'why' for every action");
      rowValid = false;
    }

    const neatnessDelta = family === "bedroom" ? toNumber(row.Neatness_Score) : null;
    if (family === "bedroom" && neatnessDelta === null) {
      report("error", "Neatness_Score", `Missing or non-numeric neatness score ("${row.Neatness_Score}")`);
      rowValid = false;
    }

    const customElement =
      family === "eating" ? ((row.Custom_Element ?? "").trim() || undefined) : undefined;
    if (family === "eating" && !customElement) {
      // Not fatal: the bundle rule only needs *at least one* eligible element.
      report("warning", "Custom_Element", "Eating row has no custom element");
    }

    for (let variationId = 1; variationId <= 3; variationId += 1) {
      const title = (row[`Action_${variationId}`] ?? "").trim();
      const animationId = (row[`Animation_Type_${variationId}`] ?? "").trim();
      const stationId = (row[`Station_${variationId}`] ?? "").trim();
      const activityRaw = (row[`Activity_Type_${variationId}`] ?? "").trim().toLowerCase();

      let variationValid = rowValid;

      if (title === "") {
        report("error", `Action_${variationId}`, "Missing action title");
        variationValid = false;
      } else {
        const words = wordCount(title);
        if (words > 4) {
          report("error", `Action_${variationId}`, `Title "${title}" is ${words} words; limit is 4`);
          variationValid = false;
        } else if (words < 3) {
          report("warning", `Action_${variationId}`, `Title "${title}" is ${words} words; house style is 3-4`);
        }
      }

      if (stationId === "") {
        report("error", `Station_${variationId}`, "Missing station");
        variationValid = false;
      }

      if (animationId === "") {
        report("error", `Animation_Type_${variationId}`, "Missing animation");
        variationValid = false;
      }

      /**
       * The reading, per variation.
       *
       * `Why` is one line for the whole row, so it can only ever describe the
       * placement — three different actions were being shown against it, and
       * "you enjoy a good cheese" turned up under an action about berries.
       * `Why_1..3` says what *this* action has to do with the placement.
       * Rows that have not been rewritten yet fall back to the shared line.
       */
      const variationWhy = (row[`Why_${variationId}`] ?? "").trim() || why;

      let activityType: ActivityType | undefined;
      if (family === "bedroom") {
        if (!ACTIVITY_TYPES.includes(activityRaw)) {
          report(
            "error",
            `Activity_Type_${variationId}`,
            `Activity type must be awake|sleep|wake (got "${activityRaw}")`,
          );
          variationValid = false;
        } else {
          activityType = activityRaw as ActivityType;
        }
      }

      if (!variationValid) continue;

      actions.push({
        id: `${family}:${parsed.category}:${parsed.value}:${variationId}`,
        contentFamily: family,
        placementCategory: parsed.category,
        placementValue: parsed.value,
        variationId,
        title,
        stationId,
        animationId,
        energyCost: energyCost!,
        mindDelta: mindDelta!,
        bodyDelta: bodyDelta!,
        soulDelta: soulDelta!,
        why: variationWhy,
        ...(customElement ? { customElement } : {}),
        ...(activityType ? { activityType } : {}),
        ...(neatnessDelta !== null ? { neatnessDelta } : {}),
      });
    }
  });

  return { actions, issues };
}

/** Categories the spec expects but the parsed catalog does not supply. */
export function missingCategories(family: ContentFamily, actions: ContentAction[]): string[] {
  const present = new Set(actions.map((a) => a.placementCategory));
  return EXPECTED_CATEGORIES[family].filter((key) => !present.has(key));
}
