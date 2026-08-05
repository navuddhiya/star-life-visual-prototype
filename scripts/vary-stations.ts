/**
 * Pass 5 of the content rebalance: station and animation variety.
 *
 * Every one of the 72 Kitchen placements had all three variations pinned to a
 * single station with a single animation. The three variations differed in
 * text and in nothing the player could see: whichever one the day rolled, the
 * avatar stood in the same place doing the same thing.
 *
 * Stations are inferred from the verb already in each title — "Simmer" belongs
 * at the stovetop, "Rinse" at the sink, "Grab" at the cupboard — so the scene
 * matches the words rather than overriding them. Where the verbs genuinely
 * agree, the second and third variations move to their next-best station so
 * the room still changes.
 *
 * Run with: pnpm content:vary-stations
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

/**
 * One animation per Kitchen station: the gesture that station implies.
 *
 * Only stations that exist in `STAR_LIFE_COMPLETE-LayoutGrid.csv` are allowed.
 * The mechanics document also lists a microwave, snack jars and a fruit bowl,
 * but the locked layout has no furniture for them, so a hotspot could not be
 * placed on one — `GAME_SHELL_UX_SPEC.md` requires hotspots to sit on the
 * station's canonical bounding box, never merely near it. Those three are
 * folded into the nearest real furniture instead.
 */
const KITCHEN_ANIMATION: Record<string, string> = {
  stovetop: "arranging", // grid: Stove + Oven
  dining_table: "sitting", // grid: Dining Table
  snack_cupboard: "reaching", // grid: Cupboard
  fridge: "reaching", // grid: Fridge
  sink: "washing", // grid: Sink
};

/**
 * Verb and noun cues, most specific first. A title is matched against these in
 * order, so "wash" wins over the generic table default.
 */
const CUES: Array<{ station: string; words: string[] }> = [
  { station: "sink", words: ["wash", "rinse", "cleanse", "purify"] },
  // Fresh produce lives in a bowl on the dining table; jars and packets live in
  // the cupboard; anything reheated happens at the stove.
  { station: "fridge", words: ["chill", "cold", "milk", "cheese", "cocoa", "leftover", "berry", "berries", "produce"] },
  { station: "snack_cupboard", words: ["snack", "grab", "cupboard", "treat", "munch", "reach", "powerbar", "crunch", "bite", "nibble", "morsel", "jar", "ration", "stock"] },
  {
    station: "stovetop",
    words: ["simmer", "brew", "cook", "stew", "warm", "bake", "stir", "sizzle", "prepare", "prep", "infuse", "melt", "whip", "conjure", "blend", "synthesize", "concoction", "ignite", "boil", "roast", "broth", "soup", "zap", "blitz"],
  },
  { station: "dining_table", words: ["fruit", "pluck", "bounty", "feast", "plate", "dine", "host", "share"] },
];

/** Fallback order when the cue-matched station is already taken in this row. */
const FALLBACK = ["dining_table", "snack_cupboard", "stovetop", "fridge", "sink"];

/** Stations the title's own words point at, best first. May be empty. */
function cued(title: string): string[] {
  const text = title.toLowerCase();
  return [...new Set(CUES.filter((cue) => cue.words.some((w) => text.includes(w))).map((c) => c.station))];
}

/** Candidate stations for a title, best first: real cues, then generic order. */
function candidates(title: string): string[] {
  return [...new Set([...cued(title), ...FALLBACK])];
}

const csv = readCsv(path.join(SOURCE_DIR, "STAR_LIFE_EATING_ACTIONS.csv"));
const placementCol = columnIndex(csv, "Placement");
const changes: string[] = [];

for (const row of csv.rows) {
  const placement = row[placementCol]!.value;
  const titles = [1, 2, 3].map((v) => row[columnIndex(csv, `Action_${v}`)]!.value);
  const before = [1, 2, 3].map((v) => row[columnIndex(csv, `Station_${v}`)]!.value);

  // First pass: everyone gets their best cue match.
  const assigned = titles.map((t) => candidates(t)[0]!);

  // Second pass: if all three land on one station, move the middle variation —
  // but only to a station its *own words* also point at. Falling back to the
  // generic order put "Bake warm bread" at the dining table. Some placements
  // genuinely happen in one place (every Cancer 4th-house action is cooking),
  // and leaving those alone is more honest than manufacturing variety.
  if (new Set(assigned).size === 1) {
    const alternative = cued(titles[1]!).find((s) => s !== assigned[0]);
    if (alternative) assigned[1] = alternative;
  }

  for (let v = 0; v < 3; v += 1) {
    const station = assigned[v]!;
    row[columnIndex(csv, `Station_${v + 1}`)]!.value = station;
    row[columnIndex(csv, `Animation_Type_${v + 1}`)]!.value = KITCHEN_ANIMATION[station]!;
    if (before[v] !== station) {
      changes.push(`${placement} v${v + 1}  "${titles[v]}"  ${before[v]} -> ${station}`);
    }
  }
}

writeCsv(csv);

// --- Bedroom: stations that do not exist in that room ------------------------
// The Bedroom data used `mirror` eleven times, but the layout grid puts the
// mirror in the Hobby room. The Bedroom has a Dressing Table, which is where a
// bedroom mirror actually lives, so those actions move there.
{
  const bedroom = readCsv(path.join(SOURCE_DIR, "STAR_LIFE_BEDROOM_ACTIONS.csv"));
  let moved = 0;
  for (const row of bedroom.rows) {
    for (let v = 1; v <= 3; v += 1) {
      const cell = row[columnIndex(bedroom, `Station_${v}`)]!;
      if (cell.value === "mirror") {
        cell.value = "dressing_table";
        moved += 1;
      }
    }
  }
  writeCsv(bedroom);
  console.log(`BEDROOM: moved ${moved} actions from mirror to dressing_table\n`);
}

console.log(`KITCHEN STATION VARIETY — ${changes.length} reassignments`);
console.log("=".repeat(72));
for (const c of changes) console.log(`  ${c}`);

const distinct = new Map<string, number>();
for (const row of csv.rows) {
  const stations = new Set([1, 2, 3].map((v) => row[columnIndex(csv, `Station_${v}`)]!.value));
  distinct.set(String(stations.size), (distinct.get(String(stations.size)) ?? 0) + 1);
}
console.log("=".repeat(72));
for (const [size, count] of [...distinct.entries()].sort()) {
  console.log(`  ${count} placements now use ${size} distinct station(s)`);
}
