/**
 * Replace the titles whose object is an abstraction.
 *
 * The first rewrite fixed the verb and left the noun. "Focus on confidence"
 * became "Sit with one question": the act is now real, the thing is still not,
 * and there is no more to actually do than before. Forty-four of the Hobby
 * room's hundred and eighty were this shape — mostly "Sit with <abstraction>"
 * and "<verb> one <thing>", which is a placeholder wearing a number.
 *
 * Every replacement names something at the station you could put a hand on.
 * Keyed by the old title, which is safe because all 180 are distinct.
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const CSV = path.join(process.cwd(), "docs/source/STAR_LIFE_MANIFESTATION_ACTIONS.csv");

const REWRITES: Record<string, { title: string; why: string }> = {
  "Dust one kept thing": {
    title: "Dust one photograph",
    why: "You keep things for who gave them. Handle one and remember why.",
  },
  "Say one true thing": {
    title: "Tell the mirror first",
    why: "You decide how much to show. Try the unedited version here.",
  },
  "Put one thing forward": {
    title: "Bring one book forward",
    why: "You show what is worth showing. Move it to the front of the shelf.",
  },
  "Sit and want something": {
    title: "Put your feet up",
    why: "You lead with their preference. Take the comfortable seat first.",
  },
  "Sit with one question": {
    title: "Sit facing the window",
    why: "You go all the way down or not at all. One long look, no conclusion.",
  },
  "Stay past the flinch": {
    title: "Sit through one song",
    why: "You leave when it gets close. Stay until the track ends.",
  },
  "Write the worse idea": {
    title: "Write the discarded one",
    why: "You describe it accurately. Write the version you would normally bin.",
  },
  "Clear one unfinished thing": {
    title: "Shelve one half-done project",
    why: "You start more than you finish. Put one away and call it done.",
  },
  "Sit with the unfinished": {
    title: "Sit before you start",
    why: "You would rather begin again. Sit in the room with what is open.",
  },
  "Take one thing off": {
    title: "Take one book off",
    why: "You keep more than you need. Remove one and see if you miss it.",
  },
  "Answer one old question": {
    title: "Finish an old note",
    why: "You collect questions. Go back and finish one you started.",
  },
  "Sit with one idea": {
    title: "Sit without your book",
    why: "You grow by asking. Stay with one thought long enough to bore yourself.",
  },
  "Display one finished thing": {
    title: "Shelve something you finished",
    why: "You grow with an audience. Put out the one you actually completed.",
  },
  "Fix one small thing": {
    title: "Straighten one crooked spine",
    why: "You improve the method endlessly. One spine, then leave the shelf.",
  },
  "Sit past the flinch": {
    title: "Sit without the blanket",
    why: "You grow past comfortable. Notice where you would reach, and do not.",
  },
  "Tend one growing thing": {
    title: "Prune one dead leaf",
    why: "There is more to look after each year. Do it for one plant, properly.",
  },
  "Sit with one ending": {
    title: "Sit in the dark",
    why: "You grow through what ends. Sit in it before the lamp goes on.",
  },
  "Sit here on purpose": {
    title: "Sit facing the wall",
    why: "You see clearly at a distance. Try it with nothing to look at.",
  },
  "Sit in the quiet": {
    title: "Turn the lamp off",
    why: "The growing happens out of sight. Give it somewhere dark to happen.",
  },
  "Put one thing away": {
    title: "Put one book back",
    why: "The work here is invisible. Out of sight is where it does its part.",
  },
  "Write what you want": {
    title: "Write it in pen",
    why: "You want it now. Committing it to ink is faster than chasing it.",
  },
  "Sit on the wanting": {
    title: "Sit on your hands",
    why: "You want it immediately. Ten minutes of not reaching for it.",
  },
  "Handle one good thing": {
    title: "Hold the best one",
    why: "You wait for the good one. Pick it up and remember why you waited.",
  },
  "Look at one thing": {
    title: "Watch one rooftop",
    why: "Near-enough does not satisfy you. One thing, properly looked at, does.",
  },
  "Stay with one thing": {
    title: "Finish the open book",
    why: "You go off what you asked for. This one is already started.",
  },
  "Hold one kept thing": {
    title: "Hold one photograph",
    why: "You keep them for who gave them. Pick it up and say the name.",
  },
  "Sit with one memory": {
    title: "Keep the blanket close",
    why: "The value is the person, not the object. Sit with that a moment.",
  },
  "Front the best thing": {
    title: "Turn one spine out",
    why: "You show what is worth showing. Face it into the room.",
  },
  "Sit with a flaw": {
    title: "Leave the cushion crooked",
    why: "You can name what is wrong. Leave one thing wrong and sit down.",
  },
  "Sit with the wanting": {
    title: "Stay in the chair",
    why: "You want all or nothing. Stay put and let the wanting pass.",
  },
  "Write the unsent thing": {
    title: "Write the unsent letter",
    why: "You want all of it. Write it down instead of carrying it.",
  },
  "Keep the oldest thing": {
    title: "Keep the oldest book",
    why: "You have paid for cheap twice. What survived here earned its place.",
  },
  "Write the strange idea": {
    title: "Write in the margin",
    why: "You like being the only one. Put it where nobody looks.",
  },
  "Spot the odd thing": {
    title: "Find the odd roof",
    why: "You notice what others pass over. Find one out there today.",
  },
  "Sit with the feeling": {
    title: "Pull the blanket up",
    why: "You want the feeling, not the thing. Have it without buying anything.",
  },
  "Watch without wanting": {
    title: "Watch the street empty",
    why: "You mix the feeling up with the object. Look, and buy nothing.",
  },
  "Touch one loved thing": {
    title: "Hold the smallest one",
    why: "The feeling is the point. One object can hold it, and one is enough.",
  },
  "Remove one owned thing": {
    title: "Give one book away",
    why: "Owning and worth get tangled here. Untangle one of them.",
  },
  "Sit and want less": {
    title: "Sit with empty hands",
    why: "You measure yourself in things. Sit, and be worth the same without.",
  },
  "Keep one unshared thing": {
    title: "Keep one shelf yours",
    why: "Your taste gets negotiated. Keep one shelf nobody else votes on.",
  },
  "Sit and want openly": {
    title: "Say it out loud",
    why: "You rarely say it aloud. Say it in here first, to nobody.",
  },
  "Name the real want": {
    title: "Say the plain version",
    why: "You keep it hidden even from yourself. Say it once, plainly.",
  },
  "Write one new idea": {
    title: "Write one page fast",
    why: "You are hungry for other ideas. Get it down before it moves on.",
  },
  "Keep one secret thing": {
    title: "Keep one book hidden",
    why: "The wanting stays hidden. One object can hold it without explaining.",
  },
  "Sit with it unsaid": {
    title: "Sit and say nothing",
    why: "The wanting happens privately. That is allowed. Do it on purpose.",
  },
};

// The file is small and every replacement is a whole cell, so a split on the
// unquoted commas is enough — and safer than a regex over the raw text, which
// would also hit the readings.
function parseLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i]!;
    if (c === '"') quoted = !quoted;
    else if (c === "," && !quoted) {
      cells.push(cell);
      cell = "";
    } else cell += c;
  }
  cells.push(cell);
  return cells;
}

const quote = (value: string) => (value.includes(",") || value.includes('"') ? `"${value}"` : value);

const lines = readFileSync(CSV, "utf-8").trimEnd().split(/\r?\n/);
const header = parseLine(lines[0]!);
const at = (name: string) => header.indexOf(name);

let replaced = 0;
const out = [lines[0]!];

for (const line of lines.slice(1)) {
  const cells = parseLine(line);
  for (const variation of [1, 2, 3]) {
    const titleAt = at(`Action_${variation}`);
    const whyAt = at(`Why_${variation}`);
    const rewrite = REWRITES[cells[titleAt]!];
    if (!rewrite) continue;

    cells[titleAt] = rewrite.title;
    cells[whyAt] = rewrite.why;
    replaced += 1;
  }
  out.push(cells.map(quote).join(","));
}

writeFileSync(CSV, `${out.join("\n")}\n`, "utf-8");

const missed = Object.keys(REWRITES).length - replaced;
console.log(`replaced ${replaced} of ${Object.keys(REWRITES).length} titles`);
if (missed) console.log(`WARNING: ${missed} rewrite(s) matched nothing — check for a typo in the key`);
