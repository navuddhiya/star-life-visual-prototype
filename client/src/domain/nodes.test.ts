import { describe, expect, it } from "vitest";

import catalogJson from "../content/generated/catalog.json";
import type { ContentAction } from "../content/types";
import { ZODIAC_SIGNS } from "../content/types";
import {
  applyNodalPull,
  houseOfPlacement,
  nodalAxis,
  nodalBand,
  nodalPull,
  settleNodal,
  southNodeOf,
} from "./nodes";

const catalog = catalogJson as unknown as ContentAction[];

describe("the nodes", () => {
  it("puts them opposite each other", () => {
    expect(southNodeOf("Aries")).toBe("Libra");
    expect(southNodeOf("Libra")).toBe("Aries");
    expect(southNodeOf("Cancer")).toBe("Capricorn");
    for (const sign of ZODIAC_SIGNS) expect(southNodeOf(southNodeOf(sign))).toBe(sign);
  });

  it("puts their houses opposite too", () => {
    // Whole sign, so opposite signs are always opposite houses. If this ever
    // fails the axis has stopped being an axis.
    for (const rising of ZODIAC_SIGNS) {
      for (const node of ZODIAC_SIGNS) {
        const axis = nodalAxis(rising, node);
        const gap = Math.abs(
          Number(axis.rahuHouse.replace(/\D/g, "")) - Number(axis.ketuHouse.replace(/\D/g, "")),
        );
        expect(gap).toBe(6);
      }
    }
  });
});

describe("finding the house a placement falls in", () => {
  it("reads a house category's value directly", () => {
    expect(houseOfPlacement("jupiter_house", "5th", "Aries")).toBe("5th");
    expect(houseOfPlacement("venus_house", "11th", "Sagittarius")).toBe("11th");
  });

  it("reads a ruler category's house out of its own name", () => {
    // "6th House Ruler Aries" means the sixth house is Aries — the house is in
    // the category, and the value is the sign sitting in it.
    expect(houseOfPlacement("sixth_house_ruler", "Aries", "Sagittarius")).toBe("6th");
    expect(houseOfPlacement("twelfth_house_ruler", "Pisces", "Aries")).toBe("12th");
    expect(houseOfPlacement("second_house_sign", "Leo", "Cancer")).toBe("2nd");
  });

  it("counts a planet's sign from the rising sign", () => {
    // Sagittarius rising: Sagittarius is the 1st, so Capricorn is the 2nd.
    expect(houseOfPlacement("venus_sign", "Sagittarius", "Sagittarius")).toBe("1st");
    expect(houseOfPlacement("venus_sign", "Capricorn", "Sagittarius")).toBe("2nd");
    expect(houseOfPlacement("mars_placement", "Scorpio", "Sagittarius")).toBe("12th");
  });

  it("resolves every action in the catalog", () => {
    // A placement it cannot place contributes nothing, so a silent failure
    // here would be a rail that quietly stopped moving.
    const unresolved = catalog.filter(
      (a) => houseOfPlacement(a.placementCategory, a.placementValue, "Sagittarius") === null,
    );
    expect(unresolved.map((a) => `${a.placementCategory}=${a.placementValue}`)).toEqual([]);
  });
});

describe("how far an action pulls", () => {
  const axis = nodalAxis("Sagittarius", "Gemini");

  it("pulls fully to Ketu at Ketu's own house", () => {
    // Sagittarius rising with the north node in Gemini puts Ketu in
    // Sagittarius, the 1st house.
    expect(axis.ketuHouse).toBe("1st");
    const action = { placementCategory: "venus_sign", placementValue: "Sagittarius" } as ContentAction;
    expect(nodalPull(action, "Sagittarius", axis)).toBe(-1);
  });

  it("pulls fully to Rahu at Rahu's own house", () => {
    expect(axis.rahuHouse).toBe("7th");
    const action = { placementCategory: "venus_sign", placementValue: "Gemini" } as ContentAction;
    expect(nodalPull(action, "Sagittarius", axis)).toBe(1);
  });

  it("sits at zero square to both", () => {
    // Three houses from each is neither a stretch nor a retreat.
    const action = { placementCategory: "venus_sign", placementValue: "Pisces" } as ContentAction;
    expect(nodalPull(action, "Sagittarius", axis)).toBe(0);
  });

  it("stays inside the axis for everything in the catalog", () => {
    for (const action of catalog) {
      const pull = nodalPull(action, "Sagittarius", axis);
      expect(pull).toBeGreaterThanOrEqual(-1);
      expect(pull).toBeLessThanOrEqual(1);
    }
  });

  it("uses the whole axis across the catalog", () => {
    // If every action landed near zero the rail would never move and the
    // feature would be decoration.
    const pulls = catalog.map((a) => nodalPull(a, "Sagittarius", axis));
    expect(Math.max(...pulls)).toBeGreaterThan(0.6);
    expect(Math.min(...pulls)).toBeLessThan(-0.6);
  });
});

describe("the rail over time", () => {
  it("takes several actions to cross", () => {
    // One action should move it visibly and not decide it.
    let value = 0;
    for (let i = 0; i < 3; i += 1) value = applyNodalPull(value, 1);
    expect(value).toBeGreaterThan(20);
    expect(value).toBeLessThan(100);
  });

  it("never leaves the scale", () => {
    let value = 0;
    for (let i = 0; i < 40; i += 1) value = applyNodalPull(value, 1);
    expect(value).toBe(100);
    for (let i = 0; i < 80; i += 1) value = applyNodalPull(value, -1);
    expect(value).toBe(-100);
  });

  it("eases back to the middle rather than towards a node", () => {
    // A rail that drifted towards Ketu whenever the app was closed would be
    // saying you have been resting, which is a judgement and not a reading.
    expect(settleNodal(80, 24)).toBeLessThan(80);
    expect(settleNodal(80, 24)).toBeGreaterThan(0);
    expect(settleNodal(-80, 24)).toBeGreaterThan(-80);
    expect(settleNodal(-80, 24)).toBeLessThan(0);
  });

  it("settles to exactly zero rather than drifting forever", () => {
    expect(settleNodal(80, 24 * 30)).toBe(0);
  });

  it("names every part of the scale", () => {
    expect(nodalBand(-100)).toBe("ketu");
    expect(nodalBand(-30)).toBe("ketu_leaning");
    expect(nodalBand(0)).toBe("even");
    expect(nodalBand(30)).toBe("rahu_leaning");
    expect(nodalBand(100)).toBe("rahu");
  });
});
