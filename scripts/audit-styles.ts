/**
 * Every class the app uses, against every class it defines.
 *
 * Written when Tailwind came out. Removing a styling system is the kind of
 * change that looks fine on the screen you happen to be looking at and has
 * broken three you are not, and "I checked it visually" does not scale to
 * every panel, state and room.
 *
 * So: parse the class names out of the components, parse the selectors out of
 * the stylesheets, and report anything used but never styled. It does not
 * prove the app looks right — only that nothing is relying on a rule that no
 * longer exists, which is the specific way that removal fails.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const SRC = path.join(process.cwd(), "client/src");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(SRC);

/** Class names appearing in className="..." and className={`...`}. */
const used = new Map<string, string[]>();
for (const file of files.filter((f) => f.endsWith(".tsx"))) {
  const source = readFileSync(file, "utf-8");
  for (const match of source.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
    const raw = match[1] ?? match[2] ?? "";
    for (const name of raw.split(/[\s${}?:]+/).filter((n) => /^[a-z][\w-]*$/i.test(n))) {
      used.set(name, [...(used.get(name) ?? []), path.relative(SRC, file)]);
    }
  }
}

/** Class names any stylesheet defines a rule for. */
const defined = new Set<string>();
for (const file of files.filter((f) => f.endsWith(".css"))) {
  for (const match of readFileSync(file, "utf-8").matchAll(/\.([a-zA-Z][\w-]*)/g)) {
    defined.add(match[1]!);
  }
}

const orphans = [...used.entries()].filter(([name]) => !defined.has(name));

console.log(`${used.size} class names used, ${defined.size} defined in CSS\n`);

if (orphans.length === 0) {
  console.log("every class the app uses has a rule.");
} else {
  console.log(`${orphans.length} used but never styled:`);
  for (const [name, where] of orphans) {
    console.log(`  .${name.padEnd(24)} ${[...new Set(where)].join(", ")}`);
  }
  process.exitCode = 1;
}
