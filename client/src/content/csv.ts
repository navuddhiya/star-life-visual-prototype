/**
 * Minimal RFC 4180 CSV reader.
 *
 * Written rather than taken from a package because the authoring CSVs contain
 * quoted `Why` fields with embedded commas, and this is the only parsing the
 * project needs. Being local means it is directly testable and adds no runtime
 * dependency to a local-first app.
 */

export type CsvRow = Record<string, string>;

/** Split raw CSV text into rows of raw cells, honouring quotes and CRLF. */
export function parseCsvRows(input: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  // A UTF-8 BOM would otherwise become part of the first header name.
  let i = input.charCodeAt(0) === 0xfeff ? 1 : 0;

  while (i < input.length) {
    const ch = input[i]!;

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      i += 1;
    } else if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
    } else if (ch === "\r") {
      i += 1;
    } else if (ch === "\n") {
      row.push(field);
      out.push(row);
      row = [];
      field = "";
      i += 1;
    } else {
      field += ch;
      i += 1;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    out.push(row);
  }

  return out;
}

/**
 * Parse CSV text into header-keyed records.
 *
 * Cells are trimmed, and rows that are entirely blank are dropped — trailing
 * newlines in the authoring files would otherwise produce an empty record.
 */
export function parseCsv(input: string): CsvRow[] {
  const rows = parseCsvRows(input);
  const header = rows[0];
  if (!header) return [];

  return rows
    .slice(1)
    .filter((cells) => cells.some((c) => c.trim() !== ""))
    .map((cells) => {
      const record: CsvRow = {};
      header.forEach((name, index) => {
        record[name.trim()] = (cells[index] ?? "").trim();
      });
      return record;
    });
}
