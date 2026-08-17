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

import { parseCsv, parseCsvRows } from "../client/src/content/csv";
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
// Room geometry, derived from the layout grid
// ---------------------------------------------------------------------------

/**
 * `STAR_LIFE_COMPLETE-LayoutGrid.csv` is a 20-column by 11-row plan of all
 * three rooms, divided by two PILLAR columns. Each room therefore owns its own
 * six-column local grid, which is what AGENTS.md requires: rooms are
 * independent, never one 5760px plane.
 *
 * Station rectangles are emitted in the 1920x1080 design space so the client
 * can scale them responsively without recomputing geometry.
 */
const ROOM_COLUMNS: Record<string, [number, number]> = {
  hobby: [0, 5],
  kitchen: [7, 12],
  bedroom: [14, 19],
};

/** Station id -> the label used in the layout grid. */
const STATION_FURNITURE: Record<string, Record<string, string[]>> = {
  hobby: {
    window: ["Window"],
    sofa_chair: ["Chair"],
    hobby_shelf: ["Shelfs"],
    desk: ["Desk and Desk chair"],
    mirror: ["Mirror"],
  },
  kitchen: {
    snack_cupboard: ["Cupboard"],
    stovetop: ["Stove", "Oven"],
    sink: ["Sink"],
    fridge: ["Fridge"],
    dining_table: ["Dining Table"],
  },
  bedroom: {
    bed: ["Bed"],
    dressing_table: ["Dressing Table"],
    nightstand: ["Side Table"],
    closet: ["Dresser"],
    window: ["Window"],
  },
};

const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;
const ROOM_COLS = 6;

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RoomLayout {
  /** Every piece of furniture in the room, for the scene to draw. */
  scenery: Array<{ label: string; rect: Rect; isWindow: boolean }>;
  /** The subset that actions attach to, for hotspots. */
  stations: Record<string, Rect>;
  /**
   * The piece each station belongs to.
   *
   * The scene projects the room into perspective and needs a depth per
   * hotspot, which is a property of the furniture rather than of the station.
   * Emitting the link here keeps the depth table in one place instead of
   * repeating the station-to-furniture mapping on the client.
   */
  stationLabels: Record<string, string>;
  /**
   * The Kitchen's worktop line, in design pixels.
   *
   * The grid puts the Stove on one row and the Sink three rows lower, so
   * drawing each piece inside its own rectangle left the hob and the sink
   * counter 229px apart. One line, taken from the top of the stove row, and
   * both build down from it. Emitted here so the number lives in one place —
   * the window above the sink has to stop at it too.
   */
  counterY?: number;
}

/** Bounding box of every cell carrying `label` within a room's columns. */
function boundsOf(
  grid: string[][],
  labels: string[],
  firstCol: number,
  lastCol: number,
  cellWidth: number,
  cellHeight: number,
): Rect | null {
  let minCol = Infinity;
  let maxCol = -Infinity;
  let minRow = Infinity;
  let maxRow = -Infinity;

  for (let r = 0; r < grid.length; r += 1) {
    for (let c = firstCol; c <= lastCol; c += 1) {
      const cell = (grid[r]?.[c] ?? "").trim();
      if (!labels.includes(cell)) continue;
      minCol = Math.min(minCol, c - firstCol);
      maxCol = Math.max(maxCol, c - firstCol);
      minRow = Math.min(minRow, r);
      maxRow = Math.max(maxRow, r);
    }
  }

  if (minCol === Infinity) return null;
  return {
    x: Math.round(minCol * cellWidth),
    y: Math.round(minRow * cellHeight),
    width: Math.round((maxCol - minCol + 1) * cellWidth),
    height: Math.round((maxRow - minRow + 1) * cellHeight),
  };
}

function buildLayout() {
  const grid = parseCsvRows(readFileSync(path.join(SOURCE_DIR, "STAR_LIFE_COMPLETE-LayoutGrid.csv"), "utf-8"));
  const rows = grid.length;
  const cellWidth = DESIGN_WIDTH / ROOM_COLS;
  const cellHeight = DESIGN_HEIGHT / rows;

  const layout: Record<string, RoomLayout> = {};

  for (const [room, [firstCol, lastCol]] of Object.entries(ROOM_COLUMNS)) {
    layout[room] = { scenery: [], stations: {}, stationLabels: {} };

    // Every label the room contains, not only the ones actions attach to.
    // The Kitchen has a window above the sink and a chair by the table; the
    // Hobby room has a coffee table. None of them host an action, and all of
    // them have to be in the scene or the room reads as half-built.
    const labels = new Set<string>();
    for (let r = 0; r < rows; r += 1) {
      for (let c = firstCol; c <= lastCol; c += 1) {
        const cell = (grid[r]?.[c] ?? "").trim();
        if (cell && cell !== "PILLAR") labels.add(cell);
      }
    }

    for (const label of [...labels].sort()) {
      const rect = boundsOf(grid, [label], firstCol, lastCol, cellWidth, cellHeight);
      if (rect) layout[room]!.scenery.push({ label, rect, isWindow: label === "Window" });
    }

    for (const [station, furnitureLabels] of Object.entries(STATION_FURNITURE[room]!)) {
      const rect = boundsOf(grid, furnitureLabels, firstCol, lastCol, cellWidth, cellHeight);
      if (!rect) {
        console.warn(`layout: no grid cells for ${room}/${station}`);
        continue;
      }
      layout[room]!.stations[station] = rect;
      layout[room]!.stationLabels[station] = furnitureLabels[0]!;
    }
  }

  // Three stations name things that sit on furniture rather than furniture
  // itself, so the grid has no cell for them. They get geometry derived from
  // the piece they rest on.
  //
  // The alternative — reassigning those actions to a station the grid does
  // know — was tried and was worse: it sent "Relish gourmet cheese" to the
  // fridge and "Meditate on visions" to the wardrobe. The content was right;
  // the geometry was missing.

  /** A region inside another station's rectangle. */
  const inside = (host: Rect, fx: number, fy: number, fw: number, fh: number): Rect => ({
    x: Math.round(host.x + host.width * fx),
    y: Math.round(host.y + host.height * fy),
    width: Math.round(host.width * fw),
    height: Math.round(host.height * fh),
  });

  // Stretching and pacing happen in open space. Local column 2 is clear in
  // rows 4-6, between the chair and the bed; below that is the side table.
  // It runs down to the ground: open floor is floor, and a marker for it that
  // stops three rows short hangs in mid-air once the room is projected.
  layout.bedroom!.stations.floor = {
    x: Math.round(2 * cellWidth),
    y: Math.round(4 * cellHeight),
    width: Math.round(1 * cellWidth),
    height: Math.round(10 * cellHeight) - Math.round(4 * cellHeight),
  };

  // The Kitchen worktop, taken from the top of the Stove row and then dropped
  // 15% of the way to the floor. At the row top the units stood nearly full
  // height and crowded the window above the sink.
  const stove = layout.kitchen!.scenery.find((s) => s.label === "Stove");
  const oven = layout.kitchen!.scenery.find((s) => s.label === "Oven");
  const sink = layout.kitchen!.scenery.find((s) => s.label === "Sink");
  if (stove) {
    const unitsBottom = sink ? sink.rect.y + sink.rect.height : stove.rect.y + stove.rect.height;
    const counterY = Math.round(stove.rect.y + (unitsBottom - stove.rect.y) * 0.15);
    layout.kitchen!.counterY = counterY;

    // Bake the worktop into the rectangles rather than leaving each piece to
    // apply it while drawing.
    //
    // The grid puts the Stove on one row and the Sink three rows lower, so the
    // pieces had to override their own rectangles to line up — and once the
    // room is projected, a piece drawn somewhere other than its rectangle lands
    // at the wrong depth. Correcting the rectangles fixes both: the drawings
    // become honest, and the projection has something true to work from.
    const STOVE_DEPTH = 98;
    stove.rect = { ...stove.rect, y: counterY, height: STOVE_DEPTH };
    if (oven) {
      const top = counterY + STOVE_DEPTH;
      oven.rect = { ...oven.rect, y: top, height: oven.rect.y + oven.rect.height - top };
    }
    if (sink) {
      sink.rect = { ...sink.rect, y: counterY, height: sink.rect.y + sink.rect.height - counterY };
      layout.kitchen!.stations.sink = { ...sink.rect };
    }
    layout.kitchen!.stations.stovetop = {
      x: stove.rect.x,
      y: counterY,
      width: stove.rect.width,
      height: (oven ? oven.rect.y + oven.rect.height : stove.rect.y + stove.rect.height) - counterY,
    };

    // A window over a worktop stops at the worktop. The grid runs this one
    // down to 687 while the counter is at 491, so it was drawn through the
    // sink. Clipped here rather than in the drawing, so the aperture, its
    // frame and its curtains all agree on where the glass ends.
    const window = layout.kitchen!.scenery.find((s) => s.label === "Window");
    if (window && window.rect.y + window.rect.height > counterY) {
      window.rect.height = Math.max(0, counterY - window.rect.y - 12);
      if (layout.kitchen!.stations.window) layout.kitchen!.stations.window = { ...window.rect };
    }
  }

  // A fruit bowl sits on the dining table.
  const diningTable = layout.kitchen!.stations.dining_table;
  if (diningTable) {
    layout.kitchen!.stations.fruit_bowl = inside(diningTable, 0.3, 0.28, 0.42, 0.18);
    layout.kitchen!.stationLabels.fruit_bowl = "Dining Table";
  }

  // A bedroom mirror belongs to the dressing table, above its surface.
  const dressingTable = layout.bedroom!.stations.dressing_table;
  if (dressingTable) {
    layout.bedroom!.stations.mirror = inside(dressingTable, 0.2, 0.05, 0.6, 0.4);
    layout.bedroom!.stationLabels.mirror = "Dressing Table";
  }

  // Open floor belongs to no piece; it is out where you would actually stand.
  layout.bedroom!.stationLabels.floor = "Chair";

  return layout;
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

  const layout = buildLayout();
  writeFileSync(
    path.join(GENERATED_DIR, "layout.json"),
    `${JSON.stringify(layout, null, 2)}\n`,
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
