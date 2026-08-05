/**
 * Pass 2 of the content rebalance: station and animation identifiers.
 *
 * The three authoring files each grew their own convention. Hobby used spaces
 * (`sofa chair`, `hobby shelf`); Kitchen and Bedroom used snake_case
 * (`dining_table`, `dressing_table`). Animations mixed all three styles,
 * including a single camelCase `onPhone`, and used `meditate` where every
 * other animation is a gerund.
 *
 * The engine treats these as opaque per-room keys so nothing was broken, but
 * they are about to become the keys of the station-to-hotspot map and the
 * animation registry, where a typo is a silent missing hotspot.
 *
 * snake_case wins: it is already the majority and it survives being used as an
 * object key, a file name and a CSS class without escaping.
 *
 * Run with: pnpm content:normalize-ids
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

const FILES = [
  "STAR_LIFE_MANIFESTATION_ACTIONS.csv",
  "STAR_LIFE_EATING_ACTIONS.csv",
  "STAR_LIFE_BEDROOM_ACTIONS.csv",
  // The alternate manifestation file is not imported, but the D-04 comparison
  // reads it. Leaving it un-normalised would make that report show this
  // script's renames as if they were content differences.
  "STAR_LIFE_MANIFESTATION_COMPLETE.csv",
];

/** Only identifiers that actually needed changing are listed. */
const STATION_RENAMES: Record<string, string> = {
  "hobby shelf": "hobby_shelf",
  "sofa chair": "sofa_chair",
};

const ANIMATION_RENAMES: Record<string, string> = {
  // Hobby's "arranging space" is the same gesture the other two rooms already
  // call "arranging", so the rooms now share one animation key.
  "arranging space": "arranging",
  "writing in journal": "writing",
  onPhone: "on_phone",
  // Every other animation is a gerund; this was the lone imperative.
  meditate: "meditating",
};

const changes = new Map<string, number>();

for (const fileName of FILES) {
  const file = readCsv(path.join(SOURCE_DIR, fileName));

  for (let variation = 1; variation <= 3; variation += 1) {
    const stationCol = columnIndex(file, `Station_${variation}`);
    const animationCol = columnIndex(file, `Animation_Type_${variation}`);

    for (const row of file.rows) {
      const station = row[stationCol]!;
      const renamedStation = STATION_RENAMES[station.value];
      if (renamedStation) {
        changes.set(`station ${station.value} -> ${renamedStation}`, (changes.get(`station ${station.value} -> ${renamedStation}`) ?? 0) + 1);
        station.value = renamedStation;
      }

      const animation = row[animationCol]!;
      const renamedAnimation = ANIMATION_RENAMES[animation.value];
      if (renamedAnimation) {
        changes.set(`animation ${animation.value} -> ${renamedAnimation}`, (changes.get(`animation ${animation.value} -> ${renamedAnimation}`) ?? 0) + 1);
        animation.value = renamedAnimation;
      }
    }
  }

  writeCsv(file);
}

console.log("IDENTIFIER NORMALISATION");
console.log("=".repeat(60));
if (changes.size === 0) {
  console.log("nothing to change - identifiers already normalised");
} else {
  for (const [change, count] of [...changes.entries()].sort()) {
    console.log(`  ${String(count).padStart(4)}x  ${change}`);
  }
}
console.log("=".repeat(60));
