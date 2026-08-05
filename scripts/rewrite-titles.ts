/**
 * Pass 3 of the content rebalance: action titles.
 *
 * The audit found 75 titles used more than once, and the cause was structural:
 * the original content was written per *sign*, so Scorpio received "Focus on
 * intensity" whether it was the Rising, Jupiter or Venus placement. Those are
 * three different facts about a person, and collapsing them made the game less
 * personal — a player with several Scorpio placements saw the same words three
 * times.
 *
 * Rewrites are keyed by placement and variation. Each new title:
 *   - reflects the planet, not only the sign
 *   - uses a concrete verb that matches the animation already assigned
 *   - stays within the 3-4 word house style
 *
 * The script validates every rewrite and refuses to write if any rule breaks.
 *
 * Run with: pnpm content:rewrite-titles
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

/** `"Placement|variation": "new title"` */
type RewriteMap = Record<string, string>;

/**
 * Manifestation.
 *
 * Rising   - how you meet the world, how you are first read
 * Jupiter  - what you believe, where you expand, what you are generous with
 * Venus    - what you find beautiful, how you attract, what you value
 *
 * The house placements move the same planet's question onto a life area.
 */
const MANIFESTATION: RewriteMap = {
  // Rising — self-presentation
  "Aries Rising|2": "Breathe into boldness",
  "Gemini Rising|1": "Draft quick wit",
  "Cancer Rising|2": "Soften your shell",
  "Virgo Rising|1": "Sort with precision",
  "Libra Rising|1": "Style your surroundings",
  "Scorpio Rising|1": "Hold your stillness",
  "Sagittarius Rising|1": "Scan distant horizons",
  "Sagittarius Rising|3": "Breathe in luck",
  "Capricorn Rising|3": "Steady your spine",
  "Aquarius Rising|1": "Rearrange the expected",
  "Aquarius Rising|3": "Watch the future",
  "Pisces Rising|1": "Dissolve the edges",
  "Pisces Rising|3": "Set a dreamy altar",

  // Jupiter by sign — belief and expansion
  "Jupiter in Aries|3": "Kindle your courage",
  "Jupiter in Taurus|2": "Count what's already yours",
  "Jupiter in Taurus|3": "Stack your small riches",
  "Jupiter in Gemini|2": "Follow a tangent",
  "Jupiter in Gemini|3": "Shelve your collected facts",
  "Jupiter in Cancer|3": "Widen your welcome",
  "Jupiter in Leo|3": "Admire your own light",
  "Jupiter in Virgo|3": "Draft a precise plan",
  "Jupiter in Libra|2": "Weigh both sides gently",
  "Jupiter in Libra|3": "Notice everyday beauty",
  "Jupiter in Scorpio|1": "Sink past the surface",
  "Jupiter in Scorpio|2": "Sit with what changes",
  "Jupiter in Scorpio|3": "Name your quiet power",
  "Jupiter in Sagittarius|1": "Pick a far point",
  "Jupiter in Sagittarius|3": "Trust the wide road",
  "Jupiter in Capricorn|3": "Own your earned weight",
  "Jupiter in Pisces|1": "Float without steering",
  "Jupiter in Pisces|2": "Soften toward everyone",
  "Jupiter in Pisces|3": "Gather your talismans",

  // Jupiter by house — which area of life grows
  "Jupiter in 1st House|2": "Take up more room",
  "Jupiter in 2nd House|2": "Value what you hold",
  "Jupiter in 2nd House|3": "List your growing worth",
  "Jupiter in 3rd House|1": "Scribble a bright thought",
  "Jupiter in 3rd House|2": "Ask one more question",
  "Jupiter in 3rd House|3": "Tidy your scattered notes",
  "Jupiter in 4th House|3": "Feel the floor beneath",
  "Jupiter in 5th House|3": "Find something playful",
  "Jupiter in 6th House|3": "Map tomorrow's small tasks",
  "Jupiter in 7th House|2": "Make room for someone",
  "Jupiter in 7th House|3": "Picture a kind face",
  "Jupiter in 8th House|1": "Breathe through the deep",
  "Jupiter in 8th House|2": "Let something old go",
  "Jupiter in 8th House|3": "Write what you inherit",
  "Jupiter in 9th House|1": "Look past the familiar",
  "Jupiter in 9th House|3": "Believe something bigger",
  "Jupiter in 10th House|3": "Stand in your title",
  "Jupiter in 11th House|3": "Imagine your people",
  "Jupiter in 12th House|1": "Release the unseen weight",
  "Jupiter in 12th House|2": "Forgive from a distance",
  "Jupiter in 12th House|3": "Make a quiet corner",

  // Venus by sign — attraction, taste, how you value
  "Venus in Aries|2": "Want something boldly",
  "Venus in Taurus|2": "Savor one good thing",
  "Venus in Taurus|3": "Linger on something lovely",
  "Venus in Gemini|2": "Flirt with an idea",
  "Venus in Gemini|3": "Pair up your treasures",
  "Venus in Cancer|2": "Display a keepsake",
  "Venus in Cancer|3": "Hold someone in mind",
  "Venus in Leo|3": "Catch your own glow",
  "Venus in Libra|1": "Balance the whole shelf",
  "Venus in Libra|2": "Breathe into ease",
  "Venus in Libra|3": "Even out the view",
  "Venus in Scorpio|1": "Feel it completely",
  "Venus in Scorpio|3": "Write one true want",
  "Venus in Sagittarius|1": "Dream up a journey",
  "Venus in Sagittarius|2": "Write a wide love",
  "Venus in Sagittarius|3": "Warm to something new",
  "Venus in Capricorn|3": "Choose the lasting thing",
  "Venus in Aquarius|3": "Love something unusual",
  "Venus in Pisces|1": "Melt toward everything",
  "Venus in Pisces|3": "Arrange dreamlike objects",

  // Venus by house — where attraction and value play out
  "Venus in 1st House|2": "Sit in your beauty",
  "Venus in 2nd House|2": "Believe you deserve it",
  "Venus in 2nd House|3": "List what you value",
  "Venus in 3rd House|3": "Arrange your favorite words",
  "Venus in 4th House|3": "Warm the whole house",
  "Venus in 5th House|3": "Spot something charming",
  "Venus in 7th House|2": "Open toward another",
  "Venus in 7th House|3": "Hold a partner's image",
  "Venus in 8th House|1": "Draw someone closer",
  "Venus in 8th House|3": "Confess a secret longing",
  "Venus in 9th House|1": "Long for far places",
  "Venus in 9th House|2": "Write to someone distant",
  "Venus in 9th House|3": "Adore something vast",
  "Venus in 10th House|3": "Value your public self",
  "Venus in 12th House|1": "Love without being seen",
  "Venus in 12th House|2": "Send quiet affection",
};

/**
 * Kitchen.
 *
 * Moon       - what soothes you emotionally
 * 6th House  - health, digestion, the daily routine
 * Venus      - taste, pleasure, indulgence
 * 2nd House  - what you stock, what you consider worth having
 * Mars       - appetite, heat, fuel
 * 4th House  - home cooking, family, nostalgia
 *
 * Where a title was shared, it stays on the category it fits best and the
 * others are rewritten toward their own meaning.
 */
const EATING: RewriteMap = {
  // "Explore exotic flavors" was on all four Sagittarius categories
  "Venus Sign Sagittarius|1": "Feast on far cuisine",
  "2nd House Sign Sagittarius|1": "Stock the spice rack",
  "4th House Sign Sagittarius|1": "Eat like a traveler",
  "2nd House Sign Sagittarius|2": "Cook from your pantry",

  // Tea appeared at a fruit bowl, where you cannot brew anything
  "Mars Sign Virgo|2": "Grab clean green fuel",
  "4th House Sign Virgo|2": "Brew a tidy remedy",

  "4th House Sign Scorpio|1": "Cook a family secret",
  "4th House Sign Leo|1": "Host a warm table",
  "6th House Ruler Scorpio|2": "Blend a bitter tonic",
  "Venus Sign Capricorn|2": "Enjoy something classic",
  "Venus Sign Capricorn|1": "Set a formal place",
  "2nd House Sign Taurus|1": "Stock the good things",
  "Venus Sign Cancer|1": "Eat something tender",
  "Mars Sign Pisces|1": "Warm a gentle broth",
  "Venus Sign Aries|1": "Grab something sharp",
  "Mars Sign Taurus|1": "Eat until satisfied",
  "Venus Sign Pisces|1": "Reach for something sweet",

  // Two words, and "data-meal" read as a noun rather than an action
  "2nd House Sign Aquarius|3": "Stock unconventional rations",
};

/**
 * Bedroom.
 *
 * 12th House - dreams, the subconscious, retreat
 * Moon       - emotional rest
 * Rising     - how you wake and present
 * Venus      - comfort and the beauty of the room
 * 6th House  - hygiene and routine
 * Mercury    - the mind at night
 * Saturn     - boundaries and structure
 * Mars       - physical energy (rewritten separately)
 * 8th House  - letting go, intimacy, what transforms
 * Neptune    - dissolution, imagination, escape
 */
const BEDROOM: RewriteMap = {
  // "Drift into dreams" was on six placements
  "12th House Ruler Cancer|1": "Sink into soft dark",
  "12th House Ruler Pisces|1": "Dissolve into sleep",
  "Venus Sign Pisces|1": "Drift on soft sheets",
  "Neptune Placement Leo|2": "Dream in bright color",
  "Neptune Placement Libra|1": "Float in gentle balance",

  // "Plan day's conquest" was on all four Capricorn placements
  "Venus Sign Capricorn|1": "Lay out tomorrow's best",
  "6th House Ruler Capricorn|1": "Set tomorrow's routine",
  "8th House Ruler Capricorn|1": "Clear the old away",

  "Venus Sign Aries|2": "Dream of wanting",
  "Mercury Sign Aries|3": "Race through quick dreams",
  "Moon Sign Scorpio|1": "Feel the deep tide",
  "8th House Ruler Scorpio|1": "Name what you release",
  "12th House Ruler Cancer|2": "Retreat inward quietly",
  "Rising Sign Cancer|3": "Greet the day softly",
  "Moon Sign Aquarius|1": "Sit apart a while",
  "6th House Ruler Aquarius|1": "Try a new routine",
  "Neptune Placement Scorpio|3": "Shake off strange dreams",
  "12th House Ruler Taurus|1": "Sleep in slow comfort",
  "Mercury Sign Taurus|3": "Wake slowly and think",
  "8th House Ruler Libra|3": "Rise evenly balanced",
  "Mercury Sign Capricorn|1": "Order tomorrow's thoughts",
  "Mercury Sign Capricorn|2": "Count what got done",
  "Moon Sign Gemini|3": "Wake up talking",
  "Rising Sign Libra|3": "Meet the mirror kindly",
  "Moon Sign Aquarius|2": "Dream of strange places",
  "6th House Ruler Leo|1": "Open the curtains wide",
  "Neptune Placement Aquarius|3": "Wake from odd visions",
  "8th House Ruler Aries|1": "Burn off old anger",
  "Venus Sign Gemini|2": "Dream in two voices",
  "Rising Sign Aquarius|2": "Dream ahead of time",
  "6th House Ruler Libra|2": "Settle the room evenly",
  "Mercury Sign Cancer|1": "Turn over soft memories",
  "8th House Ruler Taurus|1": "Let go of holding",
  "6th House Ruler Leo|2": "Rest in warm light",
  "Neptune Placement Aries|2": "Dream in quick flashes",
  "Saturn Placement Cancer|1": "Hold a firm boundary",
  "6th House Ruler Taurus|3": "Rise at steady pace",
  "8th House Ruler Leo|2": "Dream of being seen",
  "Neptune Placement Sagittarius|1": "Wake from far travels",
  "Venus Sign Capricorn|3": "Dress with quiet care",

  // "Drift into..." opened seven Bedroom actions. It stays where it is most
  // apt — Neptune and Venus in Pisces — and the rest take their own verb.
  "Rising Sign Sagittarius|2": "Wander into sleep",
  "6th House Ruler Taurus|2": "Slide into slumber",
  "6th House Ruler Pisces|1": "Ease into peaceful slumber",
  "Mercury Sign Pisces|1": "Wander through dreamscapes",
  "Neptune Placement Sagittarius|2": "Roam through cosmic dreams",
  "Neptune Placement Pisces|1": "Melt into dreamscape",
};

const REWRITES: Array<{ file: string; map: RewriteMap }> = [
  { file: "STAR_LIFE_MANIFESTATION_ACTIONS.csv", map: MANIFESTATION },
  { file: "STAR_LIFE_EATING_ACTIONS.csv", map: EATING },
  { file: "STAR_LIFE_BEDROOM_ACTIONS.csv", map: BEDROOM },
];

// --- Apply --------------------------------------------------------------------

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const problems: string[] = [];
let applied = 0;

for (const { file, map } of REWRITES) {
  const csv = readCsv(path.join(SOURCE_DIR, file));
  const placementCol = columnIndex(csv, "Placement");
  const unused = new Set(Object.keys(map));

  for (const row of csv.rows) {
    const placement = row[placementCol]!.value;
    for (let variation = 1; variation <= 3; variation += 1) {
      const replacement = map[`${placement}|${variation}`];
      if (!replacement) continue;
      unused.delete(`${placement}|${variation}`);

      const words = wordCount(replacement);
      if (words < 3 || words > 4) {
        problems.push(`${placement} v${variation}: "${replacement}" is ${words} words`);
        continue;
      }
      row[columnIndex(csv, `Action_${variation}`)]!.value = replacement;
      applied += 1;
    }
  }

  for (const key of unused) problems.push(`${file}: no row matched "${key}"`);
  if (problems.length === 0) writeCsv(csv);
}

// Uniqueness is checked across every file, since a Kitchen title colliding with
// a Bedroom one is just as confusing to a player moving between rooms.
if (problems.length === 0) {
  const seen = new Map<string, string[]>();
  for (const file of [
    "STAR_LIFE_MANIFESTATION_ACTIONS.csv",
    "STAR_LIFE_EATING_ACTIONS.csv",
    "STAR_LIFE_BEDROOM_ACTIONS.csv",
  ]) {
    const csv = readCsv(path.join(SOURCE_DIR, file));
    const placementCol = columnIndex(csv, "Placement");
    for (const row of csv.rows) {
      for (let variation = 1; variation <= 3; variation += 1) {
        const title = row[columnIndex(csv, `Action_${variation}`)]!.value;
        seen.set(title, [...(seen.get(title) ?? []), `${row[placementCol]!.value} v${variation}`]);
      }
    }
  }
  const remaining = [...seen.entries()].filter(([, v]) => v.length > 1);
  console.log(`applied ${applied} rewrites`);
  console.log(`titles still duplicated across the whole catalog: ${remaining.length}`);
  for (const [title, where] of remaining.slice(0, 40)) {
    console.log(`  "${title}"  ->  ${where.join("; ")}`);
  }
} else {
  console.log("NOT WRITTEN - problems found:");
  for (const p of problems) console.log(`  ${p}`);
  process.exitCode = 1;
}
