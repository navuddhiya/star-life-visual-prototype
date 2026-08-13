/**
 * Restores station and animation assignments to the authored ones.
 *
 * I reassigned them twice by inferring from the verb in each title: 100 of 216
 * in the Kitchen, 164 of 360 in the Bedroom. Both made the content worse.
 * "Enjoy sweet berries" and "Relish gourmet cheese" went to the fridge, where
 * food is stored rather than eaten; "Ponder mystic truths" and "Meditate on
 * visions" went into the wardrobe, because my fallback assigned a station by
 * rotation whenever no keyword matched.
 *
 * The authored assignments knew what the verbs meant. This copies Station_1..3
 * and Animation_Type_1..3 back from the last commit before I touched them.
 *
 * The reason I moved them in the first place still stands — some stations had
 * no furniture in the layout grid, so their hotspots had nowhere to go. That is
 * fixed in `import-content.ts` by giving those stations geometry instead, which
 * is the change that should have been made at the time.
 *
 * Run with: pnpm content:restore-stations
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");
/** Written by the wrapper command; see the commit that adds this script. */
const ORIGINAL_DIR = path.join(path.resolve(import.meta.dirname, ".."), ".stations-original");

const FILES = [
  "STAR_LIFE_MANIFESTATION_ACTIONS.csv",
  "STAR_LIFE_EATING_ACTIONS.csv",
  "STAR_LIFE_BEDROOM_ACTIONS.csv",
];

let restored = 0;
const perFile: string[] = [];

for (const file of FILES) {
  const original = readCsv(path.join(ORIGINAL_DIR, file));
  const current = readCsv(path.join(SOURCE_DIR, file));

  const byPlacement = new Map<string, { stations: string[]; animations: string[] }>();
  for (const row of original.rows) {
    byPlacement.set(row[columnIndex(original, "Placement")]!.value, {
      stations: [1, 2, 3].map((v) => row[columnIndex(original, `Station_${v}`)]!.value),
      animations: [1, 2, 3].map((v) => row[columnIndex(original, `Animation_Type_${v}`)]!.value),
    });
  }

  let fileCount = 0;
  for (const row of current.rows) {
    const authored = byPlacement.get(row[columnIndex(current, "Placement")]!.value);
    if (!authored) continue; // Mars Placement rows have no earlier version.

    for (let v = 1; v <= 3; v += 1) {
      const station = row[columnIndex(current, `Station_${v}`)]!;
      const animation = row[columnIndex(current, `Animation_Type_${v}`)]!;
      if (station.value !== authored.stations[v - 1]) {
        station.value = authored.stations[v - 1]!;
        fileCount += 1;
      }
      animation.value = authored.animations[v - 1]!;
    }
  }

  writeCsv(current);
  restored += fileCount;
  perFile.push(`  ${file.replace("STAR_LIFE_", "").replace("_ACTIONS.csv", "").padEnd(14)} ${fileCount} stations restored`);
}

console.log(`restored ${restored} station assignments to the authored ones`);
for (const line of perFile) console.log(line);
