import { describe, expect, it } from "vitest";

import {
  composeEnquiry,
  EMPTY_ENQUIRY,
  enquiryAsText,
  enquiryProblems,
  isSendable,
  mailtoFor,
  type Enquiry,
} from "./enquiry";

const filled: Enquiry = {
  name: "Navu",
  birthDate: "1988-03-29",
  birthTime: "19:58",
  timeKnown: true,
  birthPlace: "Colombo, Sri Lanka",
  notes: "",
};

describe("what the form still needs", () => {
  it("asks for a date and a place, because there is no chart without them", () => {
    const problems = enquiryProblems(EMPTY_ENQUIRY);
    expect(problems).toContain("the date you were born");
    expect(problems).toContain("the town and country");
    expect(isSendable(EMPTY_ENQUIRY)).toBe(false);
  });

  it("takes an enquiry with no birth time, as long as that is said on purpose", () => {
    // A great many people genuinely do not know theirs, and turning them away
    // would defeat the point of the form.
    const unsure = { ...filled, birthTime: "", timeKnown: false };
    expect(isSendable(unsure)).toBe(true);
    // But a blank time field with the box unticked is an omission, not a choice.
    expect(isSendable({ ...filled, birthTime: "" })).toBe(false);
  });

  it("is satisfied by a complete one", () => {
    expect(enquiryProblems(filled)).toEqual([]);
  });
});

describe("what gets sent", () => {
  it("carries the three things a chart is calculated from", () => {
    const { body } = composeEnquiry(filled);
    expect(body).toContain("1988-03-29");
    expect(body).toContain("19:58");
    expect(body).toContain("Colombo, Sri Lanka");
  });

  it("says the time is unknown rather than leaving it blank", () => {
    // A blank line reads as an oversight; "unknown" is information.
    const { body } = composeEnquiry({ ...filled, birthTime: "", timeKnown: false });
    expect(body).toContain("Time: unknown");
  });

  it("asks for exactly the placements the app needs", () => {
    const { body } = composeEnquiry(filled);
    for (const wanted of ["rising", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Neptune", "North Node"]) {
      expect(body, wanted).toContain(wanted);
    }
  });

  it("names the sender in the subject when there is a name", () => {
    expect(composeEnquiry(filled).subject).toBe("Placements for Navu");
    expect(composeEnquiry({ ...filled, name: "  " }).subject).toBe("Placements, please");
  });

  it("includes notes only when there are any", () => {
    expect(composeEnquiry(filled).body).not.toContain("Notes:");
    expect(composeEnquiry({ ...filled, notes: "Twin" }).body).toContain("Notes:\nTwin");
  });
});

describe("the link that opens their mail client", () => {
  it("points at the address and carries the whole message", () => {
    const link = mailtoFor("hello@example.com", filled);
    expect(link.startsWith("mailto:hello@example.com?")).toBe(true);
    expect(link).toContain(encodeURIComponent("Placements for Navu"));
    expect(link).toContain(encodeURIComponent("Colombo, Sri Lanka"));
  });

  it("uses CRLF, because some clients drop a bare line feed", () => {
    // A body delivered as one paragraph is what that looks like from the other
    // end, and the whole message is short lines.
    const link = mailtoFor("hello@example.com", filled);
    expect(link).toContain("%0D%0A");
    expect(link).not.toMatch(/%0A(?!.)/);
  });

  it("survives an address and a place with characters that need escaping", () => {
    const odd = { ...filled, birthPlace: "Kraków, Poland & nearby", notes: "a=b?c#d" };
    const link = mailtoFor("hello@example.com", odd);
    expect(link).not.toContain("&nearby");
    expect(link).toContain(encodeURIComponent("Kraków, Poland & nearby"));
    expect(link).toContain(encodeURIComponent("a=b?c#d"));
  });

  it("offers the same message as plain text for when a mailto goes nowhere", () => {
    const text = enquiryAsText("hello@example.com", filled);
    expect(text).toContain("To: hello@example.com");
    expect(text).toContain("Subject: Placements for Navu");
    expect(text).toContain("Colombo, Sri Lanka");
  });
});
