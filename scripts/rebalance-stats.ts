/**
 * Pass 1 of the content rebalance: stat emphasis and energy tiers.
 *
 * Two faults found by `pnpm content:audit`:
 *
 * 1. Body was the lowest-fed stat in all three rooms, including the two rooms
 *    that are about the body. Since all three stats decay at the same rate,
 *    Body settled at a permanently lower equilibrium — the ring read as
 *    "you are failing at your body" no matter how well the player played.
 *
 * 2. The 6-energy tier returned less on average than the 4-energy tier, so
 *    56% of the catalog was strictly worse than the cheap actions.
 *
 * The transform preserves each row's authored character — which stat leads for
 * a given placement, and how each placement compares to its siblings — while
 * moving the family-level emphasis onto the documented philosophy. It scales;
 * it never reassigns.
 *
 * Run with: pnpm content:rebalance
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

/**
 * Target family means.
 *
 * Hobby keeps Mind and Soul over Body — that is the documented intent for
 * manifestation and it is already correct; Body only gets a small lift so it
 * is not starved. Kitchen moves Body above Mind, which the mechanics document
 * asks for and the data contradicted. Bedroom gives Body real weight because
 * sleep is the body's primary restoration, and quiets Mind.
 */
const TARGET_MEANS = {
  "STAR_LIFE_MANIFESTATION_ACTIONS.csv": { Mind_Impact: 16, Body_Impact: 11, Soul_Impact: 18 },
  "STAR_LIFE_EATING_ACTIONS.csv": { Mind_Impact: 11, Body_Impact: 19, Soul_Impact: 16 },
  "STAR_LIFE_BEDROOM_ACTIONS.csv": { Mind_Impact: 12, Body_Impact: 15, Soul_Impact: 16 },
} as const;

/** Total stat return each energy tier should buy, so spending more always pays. */
const TARGET_TOTAL_BY_COST: Record<number, number> = { 4: 36, 6: 44, 8: 52 };

const STAT_COLUMNS = ["Mind_Impact", "Body_Impact", "Soul_Impact"] as const;
const STAT_MIN = -5;
const STAT_MAX = 25;

// --- Quote-preserving CSV I/O ------------------------------------------------
// Re-serialising with a generic writer would requote fields the source left
// bare, producing a diff full of noise. Recording each field's original quoting
// keeps untouched cells byte-identical.

interface Cell {
  value: string;
  quoted: boolean;
}

function parseRows(input: string): Cell[][] {
  const rows: Cell[][] = [];
  let row: Cell[] = [];
  let field = "";
  let quoted = false;
  let inQuotes = false;
  let i = 0;

  const pushField = () => {
    row.push({ value: field, quoted });
    field = "";
    quoted = false;
  };

  while (i < input.length) {
    const ch = input[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i += 1; continue;
      }
      field += ch; i += 1; continue;
    }
    if (ch === '"') { inQuotes = true; quoted = true; i += 1; }
    else if (ch === ",") { pushField(); i += 1; }
    else if (ch === "\r") { i += 1; }
    else if (ch === "\n") { pushField(); rows.push(row); row = []; i += 1; }
    else { field += ch; i += 1; }
  }
  if (field !== "" || row.length > 0) { pushField(); rows.push(row); }
  return rows;
}

function serialize(rows: Cell[][], eol: string): string {
  return rows
    .map((row) => row.map((c) => (c.quoted ? `"${c.value.replace(/"/g, '""')}"` : c.value)).join(","))
    .join(eol);
}

// --- Rebalance ---------------------------------------------------------------

const clamp = (v: number) => Math.min(STAT_MAX, Math.max(STAT_MIN, v));
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

interface Report {
  file: string;
  before: Record<string, number>;
  after: Record<string, number>;
  costBefore: Record<number, number>;
  costAfter: Record<number, number>;
}

const reports: Report[] = [];

for (const [file, targets] of Object.entries(TARGET_MEANS)) {
  const full = path.join(SOURCE_DIR, file);
  const bytes = readFileSync(full);
  const hasBom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  let text = bytes.toString("utf-8");
  if (hasBom) text = text.slice(1);
  const eol = text.includes("\r\n") ? "\r\n" : "\n";

  const rows = parseRows(text);
  const header = rows[0]!.map((c) => c.value.trim());
  const body = rows.slice(1).filter((r) => r.some((c) => c.value.trim() !== ""));

  const col = (name: string) => header.indexOf(name);
  const num = (row: Cell[], name: string) => Number(row[col(name)]!.value);

  const before: Record<string, number> = {};
  for (const stat of STAT_COLUMNS) before[stat] = mean(body.map((r) => num(r, stat)));

  const costTotals = (rowsIn: Cell[][]) => {
    const out: Record<number, number[]> = {};
    for (const r of rowsIn) {
      const cost = num(r, "Energy_Cost");
      const total = STAT_COLUMNS.reduce((s, c) => s + num(r, c), 0);
      (out[cost] ??= []).push(total);
    }
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [Number(k), mean(v)]));
  };

  const costBefore = costTotals(body);

  // Step 1 — emphasis. Scale each stat column toward its family target.
  for (const stat of STAT_COLUMNS) {
    const factor = targets[stat] / before[stat]!;
    for (const row of body) {
      row[col(stat)]!.value = String(clamp(Math.round(num(row, stat) * factor)));
    }
  }

  // Step 2 — energy tiers. Scale whole rows so a costlier action always pays
  // more. Applied after emphasis so it corrects the real post-scaling totals.
  const afterEmphasis = costTotals(body);
  for (const row of body) {
    const cost = num(row, "Energy_Cost");
    const target = TARGET_TOTAL_BY_COST[cost];
    const current = afterEmphasis[cost];
    if (!target || !current) continue;
    const factor = target / current;
    for (const stat of STAT_COLUMNS) {
      row[col(stat)]!.value = String(clamp(Math.round(num(row, stat) * factor)));
    }
  }

  const after: Record<string, number> = {};
  for (const stat of STAT_COLUMNS) after[stat] = mean(body.map((r) => num(r, stat)));

  reports.push({ file, before, after, costBefore, costAfter: costTotals(body) });

  const out = serialize(rows, eol);
  writeFileSync(full, hasBom ? `﻿${out}` : out, "utf-8");
}

// --- Report ------------------------------------------------------------------

console.log("STAT REBALANCE");
console.log("=".repeat(74));
for (const r of reports) {
  console.log(`\n${r.file.replace("STAR_LIFE_", "").replace("_ACTIONS.csv", "")}`);
  console.log("  stat        before   after   target");
  for (const stat of STAT_COLUMNS) {
    const target = (TARGET_MEANS as Record<string, Record<string, number>>)[r.file]![stat]!;
    console.log(
      `  ${stat.replace("_Impact", "").padEnd(10)} ${r.before[stat]!.toFixed(1).padStart(6)}  ${r.after[stat]!
        .toFixed(1)
        .padStart(6)}  ${String(target).padStart(6)}`,
    );
  }
  console.log("  energy tier  before   after   target");
  for (const cost of [4, 6, 8]) {
    const b = r.costBefore[cost];
    const a = r.costAfter[cost];
    if (b === undefined || a === undefined) continue;
    console.log(
      `  cost ${cost}      ${b.toFixed(1).padStart(6)}  ${a.toFixed(1).padStart(6)}  ${String(
        TARGET_TOTAL_BY_COST[cost],
      ).padStart(6)}`,
    );
  }
}
console.log(`\n${"=".repeat(74)}`);
