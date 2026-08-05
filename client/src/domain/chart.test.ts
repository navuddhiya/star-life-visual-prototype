import { describe, expect, it } from "vitest";

import { FIXTURE_CHART, houseOfSign, houseSign, resolveChart } from "./chart";

describe("houseSign", () => {
  it("counts whole signs from the ascendant", () => {
    expect(houseSign("Sagittarius", 1)).toBe("Sagittarius");
    expect(houseSign("Sagittarius", 2)).toBe("Capricorn");
    expect(houseSign("Sagittarius", 4)).toBe("Pisces");
    expect(houseSign("Sagittarius", 6)).toBe("Taurus");
    expect(houseSign("Sagittarius", 8)).toBe("Cancer");
    expect(houseSign("Sagittarius", 12)).toBe("Scorpio");
  });

  it("wraps around the zodiac", () => {
    expect(houseSign("Pisces", 2)).toBe("Aries");
    expect(houseSign("Aries", 12)).toBe("Pisces");
  });
});

describe("houseOfSign", () => {
  it("places a planet by its sign", () => {
    // Venus in Taurus, Sagittarius rising, is the 6th house.
    expect(houseOfSign("Sagittarius", "Taurus")).toBe("6th");
    // Jupiter in Libra is the 11th.
    expect(houseOfSign("Sagittarius", "Libra")).toBe("11th");
  });

  it("puts the rising sign itself in the 1st", () => {
    expect(houseOfSign("Sagittarius", "Sagittarius")).toBe("1st");
  });
});

describe("resolveChart", () => {
  const chart = resolveChart(FIXTURE_CHART);

  it("resolves the manifestation categories", () => {
    expect(chart.rising).toEqual({ resolution: "known", value: "Sagittarius" });
    expect(chart.jupiter_sign).toEqual({ resolution: "known", value: "Libra" });
    expect(chart.jupiter_house).toEqual({ resolution: "known", value: "11th" });
    expect(chart.venus_house).toEqual({ resolution: "known", value: "6th" });
    expect(chart.second_house_ruler).toEqual({ resolution: "known", value: "Capricorn" });
  });

  it("resolves the eating categories", () => {
    expect(chart.moon_sign?.value).toBe("Libra");
    expect(chart.venus_sign?.value).toBe("Taurus");
    expect(chart.mars_sign?.value).toBe("Virgo");
    expect(chart.second_house_sign?.value).toBe("Capricorn");
    expect(chart.fourth_house_sign?.value).toBe("Pisces");
    expect(chart.sixth_house_ruler?.value).toBe("Taurus");
  });

  it("resolves the bedroom categories", () => {
    expect(chart.rising_sign?.value).toBe("Sagittarius");
    expect(chart.mercury_sign?.value).toBe("Cancer");
    expect(chart.saturn_placement?.value).toBe("Pisces");
    expect(chart.neptune_placement?.value).toBe("Capricorn");
    expect(chart.mars_placement?.value).toBe("Virgo");
    expect(chart.eighth_house_ruler?.value).toBe("Cancer");
    expect(chart.twelfth_house_ruler?.value).toBe("Scorpio");
  });

  it("reads a house-sign category as the house's sign, not a ruler's placement", () => {
    // Saturn rules Capricorn and sits in Pisces. If "2nd House Ruler" meant the
    // ruler's placement this would be Pisces; the product treats it as the
    // house sign, so it is Capricorn.
    expect(chart.second_house_ruler?.value).toBe("Capricorn");
    expect(chart.second_house_ruler?.value).not.toBe("Pisces");
  });

  it("resolves every category the bedroom catalog defines", () => {
    // The dataset's tenth bedroom category was mislabelled "Virgo Placement"
    // and rewritten as "Mars Placement" on 2026-08-05; nothing is unresolved.
    const unresolved = Object.entries(chart).filter(([, p]) => p.resolution !== "known");
    expect(unresolved).toEqual([]);
  });

  it("gives shared categories one consistent value across rooms", () => {
    expect(chart.rising?.value).toBe(chart.rising_sign?.value);
    expect(chart.second_house_ruler?.value).toBe(chart.second_house_sign?.value);
  });
});
