/**
 * Whether it is night where the player is.
 *
 * Night was a button. That is the least Tamagotchi thing the app could do with
 * time — it says the hour is a setting, when the whole spell of the form is
 * that the thing runs on your clock and you find it as you find it. Opening
 * this at eleven at night and getting a warm room and a dark window, without
 * having asked for either, is most of the product.
 *
 * Pure, and takes `now`, like everything else in the domain. The clock is read
 * in one place and it is not here.
 */

/** Lights on from here. */
export const DUSK_HOUR = 19;
/** Lights off from here. */
export const DAWN_HOUR = 6;

/** The local hour, 0-23, in the player's own zone. */
export function localHour(now: number, timeZone: string): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hour12: false,
    timeZone,
  }).format(now);
  // "24" is a legal formatting of midnight in some environments.
  return Number(hour) % 24;
}

export function isNightAt(now: number, timeZone: string): boolean {
  const hour = localHour(now, timeZone);
  return hour >= DUSK_HOUR || hour < DAWN_HOUR;
}

/**
 * How long the player has been gone, and whether that is worth saying.
 *
 * The stats decay whether or not anyone is watching, which is the bargain the
 * form is built on — but until now the only trace of an absence was smaller
 * numbers, and nothing said where they went. This is for acknowledging it, not
 * for charging for it: a self-care app that greets you with a reprimand is
 * worse than one that says nothing.
 */
export const AWAY_NOTICEABLE_HOURS = 20;

export interface Absence {
  hours: number;
  /** Whole days away, for phrasing. */
  days: number;
  /** Long enough that not mentioning it would be strange. */
  noticeable: boolean;
}

export function absenceSince(lastInteractionAt: number, now: number): Absence {
  const hours = Math.max(0, now - lastInteractionAt) / 3_600_000;
  return {
    hours,
    days: Math.floor(hours / 24),
    noticeable: hours >= AWAY_NOTICEABLE_HOURS,
  };
}

/** How to say it. Plain, and never disappointed in you. */
export function describeAbsence(absence: Absence): string {
  if (absence.days >= 2) return `Back after ${absence.days} days`;
  if (absence.days === 1) return "Back after a day";
  return "Back after a while";
}
