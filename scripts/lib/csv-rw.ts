/**
 * Quote-preserving CSV read/write for the authoring files.
 *
 * `client/src/content/csv.ts` is read-only and drops quoting information,
 * which is fine at runtime. Editing scripts need more: re-serialising with a
 * generic writer would requote fields the source left bare, producing a diff
 * full of noise that hides the real change. Recording each field's original
 * quoting keeps every untouched cell byte-identical.
 */

import { readFileSync, writeFileSync } from "node:fs";

export interface Cell {
  value: string;
  quoted: boolean;
}

export interface CsvFile {
  header: string[];
  /** Data rows only; the header row is held separately. */
  rows: Cell[][];
  /** Everything needed to write the file back exactly as it was found. */
  raw: { all: Cell[][]; eol: string; hasBom: boolean; path: string };
}

export function readCsv(path: string): CsvFile {
  const bytes = readFileSync(path);
  const hasBom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  let text = bytes.toString("utf-8");
  if (hasBom) text = text.slice(1);
  const eol = text.includes("\r\n") ? "\r\n" : "\n";

  const all: Cell[][] = [];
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

  while (i < text.length) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i += 1; continue;
      }
      field += ch; i += 1; continue;
    }
    if (ch === '"') { inQuotes = true; quoted = true; i += 1; }
    else if (ch === ",") { pushField(); i += 1; }
    else if (ch === "\r") { i += 1; }
    else if (ch === "\n") { pushField(); all.push(row); row = []; i += 1; }
    else { field += ch; i += 1; }
  }
  if (field !== "" || row.length > 0) { pushField(); all.push(row); }

  const header = all[0]!.map((c) => c.value.trim());
  const rows = all.slice(1).filter((r) => r.some((c) => c.value.trim() !== ""));

  return { header, rows, raw: { all, eol, hasBom, path } };
}

export function writeCsv(file: CsvFile): void {
  const body = file.raw.all
    .map((row) => row.map((c) => (c.quoted ? `"${c.value.replace(/"/g, '""')}"` : c.value)).join(","))
    .join(file.raw.eol);
  writeFileSync(file.raw.path, file.raw.hasBom ? `﻿${body}` : body, "utf-8");
}

/** Index of a named column, throwing rather than silently writing the wrong cell. */
export function columnIndex(file: CsvFile, name: string): number {
  const index = file.header.indexOf(name);
  if (index === -1) throw new Error(`Column "${name}" not found in ${file.raw.path}`);
  return index;
}
