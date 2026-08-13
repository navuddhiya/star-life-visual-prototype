/**
 * Does each Why fit all three of its actions?
 *
 * The Why is written once per placement, but every placement carries three
 * action variations and the player sees the Why beside whichever one the day
 * rolled. So a reading that names something specific to one variation reads as
 * a mistake next to the other two — "Enjoy sweet berries" under "you take the
 * good cheese seriously" is the case that surfaced in play.
 *
 * This flags any Why containing a content word that appears in exactly one of
 * its three titles. Those are the lines written against a single variation.
 *
 * Run with: pnpm content:audit-why
 */

import path from "node:path";

import { columnIndex, readCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

const FILES = [
  "STAR_LIFE_MANIFESTATION_ACTIONS.csv",
  "STAR_LIFE_EATING_ACTIONS.csv",
  "STAR_LIFE_BEDROOM_ACTIONS.csv",
];

/** Words that carry no subject matter and would produce noise. */
const STOPWORDS = new Set([
  "you", "your", "yours", "the", "and", "but", "for", "with", "from", "into", "onto", "than",
  "that", "this", "then", "them", "they", "what", "when", "where", "which", "while", "would",
  "have", "has", "had", "not", "are", "was", "were", "been", "being", "does", "did", "done",
  "will", "can", "cannot", "just", "even", "more", "most", "less", "very", "own", "one", "two",
  "before", "after", "until", "once", "again", "still", "keep", "keeps", "kept", "get", "gets",
  "got", "give", "gives", "take", "takes", "make", "makes", "made", "want", "wants", "like",
  "likes", "feel", "feels", "look", "looks", "back", "down", "over", "out", "off", "about",
  "something", "someone", "anything", "everything", "nothing", "way", "ways", "thing", "things",
  "good", "well", "better", "best", "much", "same", "other", "another", "every", "how", "why",
  "who", "its", "it", "in", "on", "at", "to", "of", "as", "is", "be", "do", "or", "if", "so",
  "up", "no", "yes", "all", "any", "own", "day", "days", "night", "morning", "room", "bedroom",
]);

/**
 * Only concrete objects matter here.
 *
 * A Why and one of its actions sharing "dream", "energy" or "plan" is
 * coincidence — the reading is about the placement and those words belong to
 * the whole room. Sharing "cheese" is not: it names a thing that only one of
 * the three variations involves, so the reading contradicts the other two.
 */
const OBJECTS = new Set([
  "cheese", "chocolate", "berry", "fruit", "soup", "stew", "bread", "tea", "coffee", "cocoa",
  "wine", "spice", "herb", "salad", "grain", "broth", "smoothie", "elixir", "truffle",
  "sheet", "pillow", "duvet", "blanket", "linen", "curtain", "mattress", "pyjama", "pajama",
  "mirror", "journal", "book", "lamp", "plant", "candle", "cushion", "rug", "vase", "jar",
  "desk", "shelf", "closet", "wardrobe", "drawer", "fridge", "stove", "oven", "sink", "cupboard",
]);

/** Crude stem so "berries" matches "berry" and "sheets" matches "sheet". */
function stem(word: string): string {
  return word
    .replace(/ies$/, "y")
    .replace(/(ches|shes|sses|xes)$/, "")
    .replace(/([^s])s$/, "$1")
    .replace(/(ing|ed)$/, "");
}

function contentWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
    .map(stem);
}

interface Problem {
  file: string;
  placement: string;
  word: string;
  matched: string;
  others: string[];
  why: string;
}

const problems: Problem[] = [];
let checked = 0;

for (const file of FILES) {
  const csv = readCsv(path.join(SOURCE_DIR, file));
  const placementCol = columnIndex(csv, "Placement");
  const whyCol = columnIndex(csv, "Why");

  for (const row of csv.rows) {
    checked += 1;
    const placement = row[placementCol]!.value;
    const why = row[whyCol]!.value;
    const titles = [1, 2, 3].map((v) => row[columnIndex(csv, `Action_${v}`)]!.value);
    const titleWords = titles.map((t) => new Set(contentWords(t)));

    for (const word of new Set(contentWords(why))) {
      if (!OBJECTS.has(word)) continue;
      const hits = titleWords.map((set, index) => (set.has(word) ? index : -1)).filter((i) => i >= 0);
      if (hits.length === 1) {
        problems.push({
          file: file.replace("STAR_LIFE_", "").replace("_ACTIONS.csv", ""),
          placement,
          word,
          matched: titles[hits[0]!]!,
          others: titles.filter((_, i) => i !== hits[0]),
          why,
        });
      }
    }
  }
}

console.log(`WHY / ACTION FIT — ${checked} placements checked`);
console.log("=".repeat(78));
if (problems.length === 0) {
  console.log("  no Why names something only one of its three actions does");
} else {
  console.log(`  ${problems.length} Why line(s) written against a single variation:\n`);
  for (const p of problems) {
    console.log(`  ${p.file} / ${p.placement}`);
    console.log(`    why      "${p.why}"`);
    console.log(`    matches  "${p.matched}"   (on "${p.word}")`);
    console.log(`    but not  ${p.others.map((t) => `"${t}"`).join(", ")}\n`);
  }
}
console.log("=".repeat(78));
process.exitCode = problems.length > 0 ? 1 : 0;
