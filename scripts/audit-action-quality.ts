/**
 * Why the actions read as vague, counted rather than asserted.
 *
 * Three questions, because "these are too vague" is three separate faults and
 * they need separate fixes:
 *
 *   1. Is the title something your hands do, or something your mind does?
 *      "Chop herbs finely" is an activity. "Focus on confidence" is a mood.
 *   2. Does the title name anything that is actually at its station? A hotspot
 *      on the fridge should open something that involves the fridge.
 *   3. Does the reading explain *this action*, or only the placement? Every
 *      variation of a placement currently shares one line, so the reading
 *      cannot be about the action — there is one line for three of them.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { STATION_VOCABULARY } from "./station-vocabulary";

const CATALOG = path.join(process.cwd(), "client/src/content/generated/catalog.json");

interface Action {
  id: string;
  contentFamily: string;
  placementCategory: string;
  placementValue: string;
  variationId: number;
  title: string;
  stationId: string;
  why: string;
}

const actions: Action[] = JSON.parse(readFileSync(CATALOG, "utf-8"));

/** Verbs for things you do with your body and an object in front of you. */
const PHYSICAL = new Set([
  "add", "arrange", "bake", "boil", "bottle", "brew", "brush", "build", "carry", "chop",
  "clean", "clear", "close", "comb", "cook", "cut", "dice", "draw", "dress", "drink",
  "dust", "eat", "fill", "fold", "grind", "hang", "iron", "knead", "layer", "light",
  "list", "make", "mash", "measure", "mix", "open", "organise", "organize", "pack", "peel",
  "pick", "place", "plant", "plate", "polish", "pour", "prepare", "press", "pull", "rinse",
  "roast", "roll", "scrub", "season", "set", "sew", "shape", "sharpen", "shelve", "simmer",
  "sip", "slice", "smooth", "soak", "sort", "spread", "sprinkle", "steep", "stir", "stack",
  "stretch", "sweep", "taste", "tidy", "toast", "trim", "unpack", "walk", "wash", "water",
  "whisk", "wipe", "wrap", "write", "read", "draft", "sketch", "journal", "note", "record",
  "fluff", "smooth", "straighten", "hydrate", "snack", "nibble", "chew", "swap", "rearrange",
  // Observable acts that a first pass wrongly filed as inner states. The test
  // is whether someone watching could tell you had done it: sitting down in a
  // chair passes, and it is the whole point of an action at an armchair.
  "sit", "stand", "rest", "breathe", "stay", "watch", "look", "meet", "say", "name",
  "admit", "choose", "keep", "wrap", "sink", "drop", "show", "practise", "practice",
  "perform", "front", "display", "hold", "touch", "leave", "find", "spot", "answer",
  "reread", "remove", "handle", "even", "tend", "get", "stop", "build", "reorder",
  "reshelve", "shelve", "dust", "draw", "let", "put",
]);

/** Verbs that name an inner state. Real, but not an activity you can start. */
const INTERIOR = new Set([
  "acknowledge", "accept", "affirm", "align", "allow", "appreciate", "attune", "await",
  "believe", "celebrate", "channel", "consider", "contemplate", "cultivate", "dream",
  "embrace", "envision", "expect", "explore", "feel", "focus", "gaze", "honour", "honor",
  "imagine", "invite", "know", "let", "manifest", "meditate", "muse", "notice", "nurture",
  "observe", "ponder", "recall", "receive", "reflect", "release", "remember", "rest",
  "savour", "savor", "sense", "settle", "surrender", "trust", "visualise", "visualize",
  "welcome", "wonder", "enjoy", "relish", "appreciate", "centre", "center",
  "ground", "root", "soften", "linger", "dwell", "seek", "want", "desire", "long",
]);

/**
 * What is actually at each station. Shared with the writing guide, so the
 * audit and the author mean the same thing by "the fridge".
 *
 * Nouns and verbs both count. For some stations the verb *is* the
 * identification — writing names a desk as surely as the word desk does, and
 * washing names a sink. Cutting the verbs out was an overcorrection after
 * "Sit with one question" scored as naming the armchair; the real fault there
 * was the object, and check 3 below is what catches it.
 */
const AT_STATION: Record<string, string[]> = Object.fromEntries(
  Object.entries(STATION_VOCABULARY).map(([station, v]) => [station, [...v.nouns, ...v.verbs]]),
);

/**
 * Nouns with nothing to hold on to.
 *
 * "Focus on confidence" was the keyword wearing a verb. "Sit with one
 * question" is the same shape with a better verb — the act is real but the
 * object is not, so there is still nothing to actually do. This catches the
 * second version of the first mistake.
 */
const ABSTRACT_OBJECT = new Set([
  "confidence", "stability", "balance", "intensity", "optimism", "discipline", "surrender",
  "fire", "gratitude", "care", "depth", "faith", "authority", "presence", "openness",
  "worthiness", "grace", "passion", "integrity", "compassion", "respect", "warmth", "roots",
  "pleasure", "wanting", "want", "feeling", "flaw", "question", "idea", "ending", "memory",
  "discomfort", "flinch", "unfinished", "quiet", "wanting", "thing", "truth", "possibility",
  "beauty", "power", "desire", "abundance", "prosperity", "harmony", "peace", "spirit",
  "vision", "dreams", "mystery", "wisdom", "purpose", "meaning", "energy", "aura",
]);

const firstWord = (title: string) => title.trim().split(/\s+/)[0]!.toLowerCase().replace(/[^a-z]/g, "");

let interiorVerb = 0;
let unknownVerb = 0;
let namesStation = 0;
const unknownVerbs = new Map<string, number>();
const byStation = new Map<string, { total: number; named: number; interior: number }>();

for (const action of actions) {
  const verb = firstWord(action.title);
  const words = action.title.toLowerCase();
  const vocabulary = AT_STATION[action.stationId] ?? [];
  const names = vocabulary.some((word) => words.includes(word));

  const entry = byStation.get(action.stationId) ?? { total: 0, named: 0, interior: 0 };
  entry.total += 1;
  if (names) entry.named += 1;
  if (names) namesStation += 1;

  if (INTERIOR.has(verb)) {
    interiorVerb += 1;
    entry.interior += 1;
  } else if (!PHYSICAL.has(verb)) {
    unknownVerb += 1;
    unknownVerbs.set(verb, (unknownVerbs.get(verb) ?? 0) + 1);
  }
  byStation.set(action.stationId, entry);
}

// One reading shared across a placement's variations cannot be about any one
// of them. Count how far that goes.
const whysByPlacement = new Map<string, Set<string>>();
for (const action of actions) {
  const key = `${action.placementCategory}|${action.placementValue}`;
  const set = whysByPlacement.get(key) ?? new Set<string>();
  set.add(action.why);
  whysByPlacement.set(key, set);
}
const sharedWhy = [...whysByPlacement.values()].filter((set) => set.size === 1).length;

const pc = (n: number) => `${Math.round((n / actions.length) * 100)}%`;

console.log(`${actions.length} actions\n`);
console.log("1. Is the title an activity?");
console.log(`   names an inner state, not an act   ${interiorVerb}  (${pc(interiorVerb)})`);
console.log(`   verb not recognised either way     ${unknownVerb}  (${pc(unknownVerb)})`);
console.log(
  `   top unrecognised verbs             ${[...unknownVerbs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([v, n]) => `${v}(${n})`)
    .join(" ")}`,
);

console.log("\n2. Does the title name anything at its station?");
console.log(`   names its station's own objects    ${namesStation}  (${pc(namesStation)})`);
console.log(`   names nothing there                ${actions.length - namesStation}  (${pc(actions.length - namesStation)})\n`);
for (const [station, e] of [...byStation.entries()].sort((a, b) => a[1].named / a[1].total - b[1].named / b[1].total)) {
  const bar = "#".repeat(Math.round((e.named / e.total) * 24)).padEnd(24, ".");
  console.log(
    `   ${station.padEnd(16)} ${bar} ${String(e.named).padStart(3)}/${String(e.total).padEnd(3)}  ${String(Math.round((e.named / e.total) * 100)).padStart(3)}%   inner-state titles: ${e.interior}`,
  );
}

console.log("\n3. Is there anything to actually hold on to?");
const vague = actions.filter((a) =>
  a.title
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .some((word) => ABSTRACT_OBJECT.has(word)),
);
const byFamily = new Map<string, number>();
for (const a of vague) byFamily.set(a.contentFamily, (byFamily.get(a.contentFamily) ?? 0) + 1);
console.log(`   titles whose object is an abstraction  ${vague.length}  (${pc(vague.length)})`);
for (const [family, n] of [...byFamily.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`     ${family.padEnd(16)} ${n}`);
}
console.log(
  `   examples: ${vague
    .slice(0, 8)
    .map((a) => `"${a.title}"`)
    .join(", ")}`,
);

console.log("\n4. Does the reading explain the action, or only the placement?");
console.log(`   placements whose variations share one reading  ${sharedWhy}/${whysByPlacement.size}`);
console.log(`   so a reading can describe at most one of the three actions it is shown against.`);
