/**
 * Restores the action titles to the product owner's own wording.
 *
 * I rewrote 153 of them in commit 4af8d62 to remove duplicates, believing the
 * whole dataset was agent-generated. It was not: the `Why` column was Manus's,
 * but the action text is the product owner's, edited by hand to be less woo and
 * more practical. Overwriting it was the wrong call regardless of what the
 * audit said about repetition.
 *
 * This copies Action_1..3 back from the last commit before that rewrite, keyed
 * by placement. Everything else stays as it is — the stat rebalance, the
 * identifier normalisation, the Why rewrite and the station work are unaffected.
 *
 * The twelve `Mars Placement` rows are not restored to anything older, because
 * they replaced the mislabelled `Virgo Placement` rows that the product owner
 * confirmed were a Manus mistake. Their titles were authored fresh and approved.
 *
 * Run with: pnpm content:restore-titles
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");
/** Written by the wrapper command; see package.json. */
const ORIGINAL_DIR = path.join(path.resolve(import.meta.dirname, ".."), ".titles-original");

const FILES = [
  "STAR_LIFE_MANIFESTATION_ACTIONS.csv",
  "STAR_LIFE_EATING_ACTIONS.csv",
  "STAR_LIFE_BEDROOM_ACTIONS.csv",
];

let restored = 0;
const changes: string[] = [];

for (const file of FILES) {
  const original = readCsv(path.join(ORIGINAL_DIR, file));
  const current = readCsv(path.join(SOURCE_DIR, file));

  const originalPlacement = columnIndex(original, "Placement");
  const currentPlacement = columnIndex(current, "Placement");

  const titles = new Map<string, string[]>();
  for (const row of original.rows) {
    titles.set(
      row[originalPlacement]!.value,
      [1, 2, 3].map((v) => row[columnIndex(original, `Action_${v}`)]!.value),
    );
  }

  for (const row of current.rows) {
    const placement = row[currentPlacement]!.value;
    const theirs = titles.get(placement);
    if (!theirs) continue; // Mars Placement rows have no earlier version.

    for (let v = 1; v <= 3; v += 1) {
      const cell = row[columnIndex(current, `Action_${v}`)]!;
      if (cell.value === theirs[v - 1]) continue;
      changes.push(`${placement} v${v}: "${cell.value}" -> "${theirs[v - 1]}"`);
      cell.value = theirs[v - 1]!;
      restored += 1;
    }
  }

  writeCsv(current);
}

console.log(`restored ${restored} action titles to the product owner's wording`);
for (const change of changes) console.log(`  ${change}`);
