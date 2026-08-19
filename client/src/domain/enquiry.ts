/**
 * Asking an astrologer where your planets are.
 *
 * The app asks for nine placements and most people do not know nine placements.
 * That is the wall at the front door: someone who has only ever been told their
 * sun sign gets to the second screen and cannot fill it in.
 *
 * So there is a way to ask. It collects the three things a chart is calculated
 * from — date, time, place — and hands them to the player's own mail client as
 * a pre-written message. The reply comes back by email, free.
 *
 * ---
 *
 * Why a mailto and not a form that posts somewhere.
 *
 * ADR-0001 commits this phase to local-first: there is no server, and the note
 * at the top of `persistence/repository.ts` says the app never collects a birth
 * date, time or location, so there is no sensitive record to encrypt. That is a
 * property worth keeping. Birth data is the most identifying thing a person can
 * hand an astrology app — date and place of birth is most of a stolen identity.
 *
 * A mailto keeps it: what is typed here lives in component state for as long as
 * the form is open and is then handed to the operating system's mail handler.
 * It is never written to the record, never in IndexedDB, and never in an
 * export. The moment the message is sent it belongs to their email account and
 * to ours, which is a place a person already understands the privacy of.
 *
 * Everything below is pure, so what gets composed can be checked.
 */

export interface Enquiry {
  /** So the reply can be addressed to someone. */
  name: string;
  /** As typed, in whatever the field gives back — YYYY-MM-DD from a date input. */
  birthDate: string;
  /** HH:MM, or empty when unknown. */
  birthTime: string;
  timeKnown: boolean;
  /** Town and country. Precise enough to look up a latitude and a timezone. */
  birthPlace: string;
  /** Anything else they want to say. */
  notes: string;
}

export const EMPTY_ENQUIRY: Enquiry = {
  name: "",
  birthDate: "",
  birthTime: "",
  timeKnown: true,
  birthPlace: "",
  notes: "",
};

/**
 * What is still missing, in the order it appears on the form.
 *
 * Date and place are required because without them there is no chart to
 * calculate. Time is not required, because a great many people genuinely do not
 * know theirs and turning them away would defeat the point of the form.
 */
export function enquiryProblems(enquiry: Enquiry): string[] {
  const problems: string[] = [];
  if (!enquiry.birthDate.trim()) problems.push("the date you were born");
  if (!enquiry.birthPlace.trim()) problems.push("the town and country");
  if (enquiry.timeKnown && !enquiry.birthTime.trim()) problems.push("the time, or tick that you do not know it");
  return problems;
}

export function isSendable(enquiry: Enquiry): boolean {
  return enquiryProblems(enquiry).length === 0;
}

/**
 * What an unknown birth time costs, said plainly.
 *
 * The rising sign is the single placement most of this app is built on — every
 * house-based category is arithmetic on the ascendant — and it is the one
 * placement that cannot be had without a time. Better to say so than to take
 * the enquiry and disappoint them in the reply.
 */
export const NO_TIME_NOTE =
  "Without a birth time there is no rising sign, and the rising sign is what most of " +
  "Star Life is built on. Send what you have — a birth certificate often has it, and " +
  "we will tell you what we can either way.";

export interface Composed {
  subject: string;
  body: string;
}

export function composeEnquiry(enquiry: Enquiry): Composed {
  const who = enquiry.name.trim();
  const lines = [
    who ? `Name: ${who}` : "Name: (not given)",
    `Born: ${enquiry.birthDate.trim() || "(not given)"}`,
    `Time: ${enquiry.timeKnown ? enquiry.birthTime.trim() || "(not given)" : "unknown"}`,
    `Place: ${enquiry.birthPlace.trim() || "(not given)"}`,
  ];

  if (enquiry.notes.trim()) lines.push("", "Notes:", enquiry.notes.trim());

  lines.push(
    "",
    "Please could you send back my rising sign and the signs for the Moon, Mercury,",
    "Venus, Mars, Jupiter, Saturn, Neptune and the North Node. Thank you.",
  );

  return {
    subject: who ? `Placements for ${who}` : "Placements, please",
    body: lines.join("\n"),
  };
}

/**
 * The link that opens their mail client with all of it already written.
 *
 * CRLF rather than a bare newline: some clients drop bare line feeds out of a
 * mailto body and deliver the whole thing as one paragraph.
 */
export function mailtoFor(address: string, enquiry: Enquiry): string {
  const { subject, body } = composeEnquiry(enquiry);
  const encode = (value: string) => encodeURIComponent(value).replace(/%0A/g, "%0D%0A");
  return `mailto:${address}?subject=${encode(subject)}&body=${encode(body)}`;
}

/** The same message as plain text, for copying when a mailto goes nowhere. */
export function enquiryAsText(address: string, enquiry: Enquiry): string {
  const { subject, body } = composeEnquiry(enquiry);
  return `To: ${address}\nSubject: ${subject}\n\n${body}`;
}
