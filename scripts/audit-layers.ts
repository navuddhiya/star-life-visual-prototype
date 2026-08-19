/**
 * Every positioned rule, and whether it sits on the layer ladder.
 *
 * Written because I "fixed" the layering by hand and shipped it broken: I moved
 * the eight rules that already had a z-index onto the ladder and never checked
 * the ones that had none — which was the actual bug, and left the settings
 * panel underneath the hotspots.
 *
 * A positive z-index lifts an element above the *whole* z-auto layer, so any
 * positioned element without a rung paints below every element that has one.
 * That is not something to eyeball across seventeen hundred lines of CSS.
 *
 *   pnpm audit:layers
 */

import { readFileSync } from "node:fs";

const CSS = "client/src/game/shell.css";

/** Rules that are positioned only to be a containing block for something else. */
const ANCHORS_ONLY = new Set([".sl-root", ".sl-stage", ".sl-mood-wrap", ".sl-why"]);

/**
 * Pseudo-elements are exempt.
 *
 * One cannot escape an ancestor that is a stacking context, and every one in
 * this stylesheet decorates an element that already has a rung. If that stops
 * being true the element itself will fail this audit first.
 */
const isPseudo = (selector: string) => /::(before|after)\b/.test(selector);

/**
 * Rules whose stacking is settled by their parent rather than by themselves.
 *
 * A child of an element that is already on the ladder inherits its place: the
 * close button inside a sheet cannot escape the sheet. Listing them here is a
 * claim that has to stay true, which is why they are named rather than guessed
 * at by prefix.
 */
const INSIDE_A_LAYER = new Set([
  // The shared positioning helper; the elements wearing it carry their own rung.
  ".sl-scene-layer",
  ".sl-sky-close",
  ".sl-bubble-close",
  ".sl-day-learned-mark",
  ".sl-mood-mid",
  ".sl-mood-fill",
  ".sl-mood-head",
  ".sl-hotspot-count",
  ".sl-nav-dot",
  ".sl-visually-hidden",
  // Inside `.sl-panel`, which is inside `.sl-panel-backdrop`.
  ".sl-close",
]);

const raw = readFileSync(CSS, "utf8");
// Comments first, or a comment above a selector becomes part of it.
const css = raw.replace(/\/\*[\s\S]*?\*\//g, "");

interface Rule {
  selector: string;
  body: string;
}

/**
 * Every block, with the selector that opened it.
 *
 * One buffer, cleared at both braces. The first version of this let the buffer
 * run on past the closing brace, so every selector came out carrying the
 * previous rule's declarations — which is a nicely ironic way to write a tool
 * whose job is catching things you did not look at.
 */
function rulesIn(text: string): Rule[] {
  const out: Rule[] = [];
  const stack: string[] = [];
  let buffer = "";

  for (const ch of text) {
    if (ch === "{") {
      stack.push(buffer.trim().replace(/\s+/g, " "));
      buffer = "";
    } else if (ch === "}") {
      const opened = stack.pop();
      if (opened !== undefined && !opened.startsWith("@")) out.push({ selector: opened, body: buffer });
      buffer = "";
    } else {
      buffer += ch;
    }
  }
  return out;
}

const positioned = rulesIn(css).filter((rule) => /position:\s*(absolute|fixed)/.test(rule.body));

const missing: string[] = [];
const placed: Array<[string, string]> = [];

for (const rule of positioned) {
  const z = /z-index:\s*([^;]+)/.exec(rule.body);
  // A selector list can name several; any one of them being exempt is enough,
  // because they share the declaration.
  const names = rule.selector.split(",").map((s) => s.trim());
  const exempt = names.some(
    (name) =>
      isPseudo(name) ||
      ANCHORS_ONLY.has(name) ||
      INSIDE_A_LAYER.has(name.split(/[\s:[]/)[0] ?? ""),
  );
  if (z) placed.push([z[1]!.trim(), rule.selector]);
  else if (!exempt) missing.push(rule.selector);
}

console.log(`${positioned.length} positioned rules, ${placed.length} on the ladder\n`);

for (const [z, selector] of placed) console.log(`  ${z.padEnd(24)} ${selector}`);

if (missing.length > 0) {
  console.log(`\n${missing.length} positioned, no rung, not exempt:`);
  for (const selector of missing) console.log(`  ${selector}`);
  console.log(
    "\nEach of these paints below every element that has a rung. Give it one from\n" +
      "the ladder in :root, or add it to INSIDE_A_LAYER here with the reason.",
  );
  process.exit(1);
}

// A rung that is not on the ladder is the same mistake in a different place.
const rungs = new Map(
  [...raw.matchAll(/(--z-[a-z-]+):\s*(\d+)\s*;/g)].map((m) => [m[1]!, Number(m[2])]),
);
const offLadder = placed.filter(([z]) => !/^var\(--z-/.test(z) || !rungs.has(z.slice(4, -1)));
if (offLadder.length > 0) {
  console.log("\nz-index set to something that is not on the ladder:");
  for (const [z, selector] of offLadder) console.log(`  ${z.padEnd(24)} ${selector}`);
  process.exit(1);
}

/**
 * The order itself, asserted.
 *
 * Presence is not the property that matters — the settings panel had a
 * stacking problem while every rule around it looked fine. These are the rules
 * the ladder exists to keep, written as comparisons so they are checked rather
 * than believed.
 */
const ORDER: Array<[string, string, string]> = [
  // The room is one layer and everything over it is above that layer, so a
  // hotspot cannot reach a panel. This is the one that was broken.
  ["--z-scene", "--z-sheet", "a sheet must cover the room"],
  ["--z-scene", "--z-bubble", "the action panel must cover the room"],
  ["--z-scene", "--z-chrome", "chrome must cover the room"],
  // The panel is inset clear of the chrome rather than layered under it: with
  // chrome on top, a chevron sat in the middle of the panel's own text.
  ["--z-chrome", "--z-bubble", "chrome must not print through the action panel"],
  ["--z-chrome", "--z-note", "what chrome opens must sit over the chrome that opened it"],
  ["--z-chrome", "--z-sheet", "a sheet must cover the chrome"],
  ["--z-sky", "--z-sheet", "the day's closing must cover an ingress"],
  // Inside the room, in the document order these were written in.
  ["--z-room", "--z-grain", "grain lies over the room"],
  ["--z-grain", "--z-wash", "day and night must be over the grain"],
  ["--z-wash", "--z-scene-target", "a target must be reachable through the night wash"],
  ["--z-scene-target", "--z-hotspot", "an action must sit over the scene target it shares a place with"],
];

const broken = ORDER.filter(([below, above]) => (rungs.get(below) ?? 0) >= (rungs.get(above) ?? 0));
if (broken.length > 0) {
  console.log("\nthe ladder is out of order:");
  for (const [below, above, why] of broken) {
    console.log(`  ${below} (${rungs.get(below)}) is not below ${above} (${rungs.get(above)}) — ${why}`);
  }
  process.exit(1);
}

console.log(`\nevery positioned rule is on the ladder, and ${ORDER.length} order rules hold.`);
