import { describe, expect, it } from "vitest";

import { parseCsv, parseCsvRows } from "./csv";

describe("parseCsvRows", () => {
  it("splits plain rows and cells", () => {
    expect(parseCsvRows("a,b\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("keeps commas inside quoted fields", () => {
    // This is the case the authoring `Why` column actually hits.
    expect(parseCsvRows('a,b\n"one, two",3')).toEqual([
      ["a", "b"],
      ["one, two", "3"],
    ]);
  });

  it("unescapes doubled quotes", () => {
    expect(parseCsvRows('a\n"she said ""hi"""')).toEqual([["a"], ['she said "hi"']]);
  });

  it("handles CRLF line endings", () => {
    expect(parseCsvRows("a,b\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("preserves newlines inside quoted fields", () => {
    expect(parseCsvRows('a\n"line1\nline2"')).toEqual([["a"], ["line1\nline2"]]);
  });

  it("strips a UTF-8 BOM from the first header", () => {
    expect(parseCsvRows("﻿Placement,x\n1,2")[0]).toEqual(["Placement", "x"]);
  });
});

describe("parseCsv", () => {
  it("keys cells by header and trims them", () => {
    expect(parseCsv("Placement, Why \nAries Rising, because ")).toEqual([
      { Placement: "Aries Rising", Why: "because" },
    ]);
  });

  it("drops trailing blank rows", () => {
    expect(parseCsv("a,b\n1,2\n\n")).toHaveLength(1);
  });

  it("returns nothing for empty input", () => {
    expect(parseCsv("")).toEqual([]);
  });

  it("fills missing trailing cells with empty strings", () => {
    expect(parseCsv("a,b,c\n1,2")).toEqual([{ a: "1", b: "2", c: "" }]);
  });
});
