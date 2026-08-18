/**
 * Where a low stat sends you, and what time it is where.
 *
 * Both are derived rather than declared — which room serves which stat comes
 * out of the catalog, and night comes out of the player's zone — so both are
 * worth being able to read off without opening the app.
 */

import catalogJson from "../client/src/content/generated/catalog.json";
import type { ContentAction } from "../client/src/content/types";
import { isNightAt } from "../client/src/domain/daylight";
import { currentNeed, familyStrengths } from "../client/src/domain/needs";
import type { GameState } from "../client/src/domain/types";

const catalog = catalogJson as unknown as ContentAction[];

console.log("what each room raises, averaged over its actions:");
for (const [family, per] of familyStrengths(catalog)) {
  console.log(
    `  ${family.padEnd(15)} mind ${per.mind.toFixed(1).padStart(5)}   body ${per.body
      .toFixed(1)
      .padStart(5)}   soul ${per.soul.toFixed(1).padStart(5)}`,
  );
}

const base: GameState = {
  mind: 90,
  body: 90,
  soul: 90,
  energy: 22,
  mood: 50,
  sleepState: "awake",
  lastDecayAt: 0,
  lastEnergyAt: 0,
  lastInteractionAt: 0,
};

console.log("\nwhere a low stat sends you:");
for (const stat of ["mind", "body", "soul"] as const) {
  const need = currentNeed({ ...base, [stat]: 10 }, catalog);
  console.log(`  low ${stat.padEnd(6)} -> ${need ? need.family : "no direction given"}`);
}
console.log(`  all at 50  -> ${currentNeed({ ...base, mind: 50, body: 50, soul: 50 }, catalog) ? "a room" : "no direction given"}`);

console.log("\nnight, right now, by zone:");
for (const zone of ["Asia/Bangkok", "Europe/London", "America/Toronto"]) {
  console.log(`  ${zone.padEnd(18)} ${isNightAt(Date.now(), zone) ? "night" : "day"}`);
}
