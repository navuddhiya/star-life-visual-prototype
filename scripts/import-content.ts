/**
 * One-time content import.
 *
 * The CSVs in `docs/source/` are authoring inputs, not a runtime format
 * (WEB_MVP_ARCHITECTURE.md §4). This script validates and normalises them into
 * a generated catalog the app imports, and writes a QA report a content author
 * can act on.
 *
 * Run with: pnpm content:import
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { parseCsv } from "../client/src/content/csv";
import { missingCategories, normalizeFamily } from "../client/src/content/normalize";
import type { ContentAction, ContentFamily, ContentIssue } from "../client/src/content/types";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(REPO_ROOT, "docs", "source");
const GENERATED_DIR = path.join(REPO_ROOT, "client", "src", "content", "generated");
const QA_DIR = path.join(REPO_ROOT, "docs", "content-qa");

const SOURCES: ReadonlyArray<{ family: ContentFamily; file: string }> = [
  { family: "manifestation", file: "STAR_LIFE_MANIFESTATION_ACTIONS.csv" },
  { family: "eating", file: "STAR_LIFE_EATING_ACTIONS.csv" },
  { family: "bedroom", file: "STAR_LIFE_BEDROOM_ACTIONS.csv" },
];

function readCsv(file: string) {
  return parseCsv(readFileSync(path.join(SOURCE_DIR, file), "utf-8"));
}

function issueTable(issues: ContentIssue[]): string {
  if (issues.length === 0) return "_None._\n";
  const header = "| Severity | Row | Placement | Field | Message |\n|---|---:|---|---|---|\n";
  const body = issues
    .map((i) => `| ${i.severity} | ${i.sourceRow} | ${i.placement} | \`${i.field}\` | ${i.message} |`)
    .join("\n");
  return `${header}${body}\n`;
}

// ---------------------------------------------------------------------------
// D-04: row-level diff between the two manifestation datasets
// ---------------------------------------------------------------------------

interface VariationDiff {
  placement: string;
  variation: number;
  field: string;
  actionsFile: string;
  completeFile: string;
}

function diffManifestationSources(): { diffs: VariationDiff[]; onlyInActions: string[]; onlyInComplete: string[] } {
  const actionsRows = readCsv("STAR_LIFE_MANIFESTATION_ACTIONS.csv");
  const completeRows = readCsv("STAR_LIFE_MANIFESTATION_COMPLETE.csv");

  const byPlacement = (rows: ReturnType<typeof readCsv>) =>
    new Map(rows.map((r) => [(r.Placement ?? "").trim(), r]));

  const a = byPlacement(actionsRows);
  const c = byPlacement(completeRows);

  const diffs: VariationDiff[] = [];
  for (const [placement, aRow] of a) {
    const cRow = c.get(placement);
    if (!cRow) continue;
    for (let v = 1; v <= 3; v += 1) {
      for (const field of [`Action_${v}`, `Animation_Type_${v}`, `Station_${v}`]) {
        const left = (aRow[field] ?? "").trim();
        const right = (cRow[field] ?? "").trim();
        if (left !== right) {
          diffs.push({ placement, variation: v, field, actionsFile: left, completeFile: right });
        }
      }
    }
  }

  return {
    diffs,
    onlyInActions: [...a.keys()].filter((k) => !c.has(k)),
    onlyInComplete: [...c.keys()].filter((k) => !a.has(k)),
  };
}

// ---------------------------------------------------------------------------

function main() {
  const allActions: ContentAction[] = [];
  const sections: string[] = [];
  let errorCount = 0;

  for (const { family, file } of SOURCES) {
    const rows = readCsv(file);
    const { actions, issues } = normalizeFamily(family, rows);
    const errors = issues.filter((i) => i.severity === "error");
    const warnings = issues.filter((i) => i.severity === "warning");
    const missing = missingCategories(family, actions);
    errorCount += errors.length;

    allActions.push(...actions);

    const categories = [...new Set(actions.map((x) => x.placementCategory))].sort();
    sections.push(
      [
        `## ${family}`,
        "",
        `**Source:** \`docs/source/${file}\``,
        "",
        `| Metric | Value |`,
        `|---|---:|`,
        `| Source rows | ${rows.length} |`,
        `| Actions produced | ${actions.length} |`,
        `| Errors | ${errors.length} |`,
        `| Warnings | ${warnings.length} |`,
        `| Categories found | ${categories.length} |`,
        "",
        `**Categories present:** ${categories.map((x) => `\`${x}\``).join(", ") || "_none_"}`,
        "",
        missing.length > 0
          ? `**:warning: Categories required by spec but absent from the data:** ${missing
              .map((x) => `\`${x}\``)
              .join(", ")}`
          : "**All spec-required categories present.**",
        "",
        "### Errors",
        "",
        issueTable(errors),
        "### Warnings",
        "",
        issueTable(warnings),
      ].join("\n"),
    );
  }

  mkdirSync(GENERATED_DIR, { recursive: true });
  mkdirSync(QA_DIR, { recursive: true });

  writeFileSync(
    path.join(GENERATED_DIR, "catalog.json"),
    `${JSON.stringify(allActions, null, 2)}\n`,
    "utf-8",
  );

  writeFileSync(
    path.join(QA_DIR, "import-report.md"),
    [
      "# Content import report",
      "",
      "_Generated by `pnpm content:import`. Do not edit by hand._",
      "",
      `**Total actions in catalog:** ${allActions.length}`,
      `**Total errors:** ${errorCount}`,
      "",
      ...sections,
    ].join("\n"),
    "utf-8",
  );

  // D-04 report
  const { diffs, onlyInActions, onlyInComplete } = diffManifestationSources();
  const diffTable =
    diffs.length === 0
      ? "_The two files agree on every compared field._\n"
      : `| Placement | Variation | Field | \`..._ACTIONS.csv\` | \`..._COMPLETE.csv\` |\n|---|---:|---|---|---|\n${diffs
          .map(
            (d) =>
              `| ${d.placement} | ${d.variation} | \`${d.field}\` | ${d.actionsFile} | ${d.completeFile} |`,
          )
          .join("\n")}\n`;

  writeFileSync(
    path.join(QA_DIR, "D-04-manifestation-diff.md"),
    [
      "# D-04 — Manifestation dataset QA diff",
      "",
      "_Generated by `pnpm content:import`. Do not edit by hand._",
      "",
      "Decision D-04 provisionally adopts `STAR_LIFE_MANIFESTATION_ACTIONS.csv` and requires",
      "this row-level comparison against `STAR_LIFE_MANIFESTATION_COMPLETE.csv` before the",
      "catalog is considered published.",
      "",
      `**Differing fields:** ${diffs.length}`,
      `**Placements only in \`..._ACTIONS.csv\`:** ${onlyInActions.length ? onlyInActions.join(", ") : "none"}`,
      `**Placements only in \`..._COMPLETE.csv\`:** ${onlyInComplete.length ? onlyInComplete.join(", ") : "none"}`,
      "",
      "## Field-level differences",
      "",
      diffTable,
    ].join("\n"),
    "utf-8",
  );

  console.log(`catalog: ${allActions.length} actions -> client/src/content/generated/catalog.json`);
  console.log(`errors: ${errorCount}`);
  console.log(`D-04 diffs: ${diffs.length}`);
  console.log("reports -> docs/content-qa/");

  // A non-zero exit makes this usable as a CI content gate later.
  if (errorCount > 0) process.exitCode = 1;
}

main();
