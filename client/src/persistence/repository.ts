/**
 * The persistence boundary.
 *
 * ADR-0001 commits Phase 1 to local-first storage, and requires everything to
 * sit behind this interface so that adding a server later means implementing an
 * existing contract rather than rewriting game rules.
 *
 * A note on FR-01's "encrypt the birth profile at rest": the chart model turned
 * out to be eight signs, which the player enters directly. The app therefore
 * never collects or stores a birth date, time or location, and there is no
 * sensitive record to encrypt. If chart derivation from birth data is added
 * later, that requirement comes back and belongs here.
 */

import type { ContentFamily } from "../content/types";
import type { EnvironmentKey } from "../scene/environments";
import type { ChartInput } from "../domain/chart";
import type { DayHistory } from "../domain/days";
import type { Goal } from "../domain/goals";
import type { DailyBundle, GameState } from "../domain/types";

/**
 * One journal entry, written against the transit that prompted it.
 *
 * `transitId` is body-and-sign rather than body-and-house, so an entry keeps
 * its meaning if the player ever corrects their rising sign — the sky does not
 * change when the chart does.
 */
export interface JournalEntry {
  id: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
  writtenAt: number;
  transitId: string;
  /** Kept with the entry so it still reads correctly years later. */
  headline: string;
  prompt: string;
  text: string;
  /**
   * How far into the sign the body was, 0-30, when this was written.
   *
   * The date alone does not place an entry within its transit. Three degrees
   * of Virgo and twenty-seven degrees of Virgo are the start and the end of
   * the same passage, and lining up what you wrote across occurrences only
   * means something if you know where in the sign each one was written.
   *
   * Optional, because records written before this existed do not have it.
   */
  degree?: number;
  /** The sign the body was in, so history can be read without the headline. */
  sign?: string;
}

/** Everything one player owns. One record; there is no multi-player concept. */
export interface PlayerRecord {
  /** Stable id, used as the daily-bundle seed so bundles are reproducible. */
  id: string;
  displayName: string;
  /** IANA zone — the local day boundary is what rolls the bundles over. */
  timeZone: string;
  chart: ChartInput;
  environment: EnvironmentKey;
  state: GameState;
  /** Cached bundles, keyed by room family. */
  bundles: Partial<Record<ContentFamily, DailyBundle>>;
  /** Everything ever written, newest first. */
  journal?: JournalEntry[];
  /**
   * Notes against a past occurrence of a transit, keyed by
   * `body:sign:YYYY-MM-DD` of when that occurrence began.
   *
   * Separate from `journal` because they are answers to a different question:
   * the journal is what is happening now, these are what you remember about
   * the last time. Tracking the pattern needs both.
   */
  transitNotes?: Record<string, string>;
  /**
   * Wall art the player has supplied, keyed by room, as a data URI.
   *
   * Held in the record rather than in its own store so that export and import
   * carry it, which is the only backup a local-first app has.
   */
  wallArt?: Partial<Record<string, string>>;
  /**
   * Anything changed at the mirror.
   *
   * Only what was actually changed, so a field left alone keeps following the
   * chart. Storing a whole appearance would freeze the derivation the moment
   * the mirror was first opened.
   */
  appearance?: Record<string, number | string>;
  /**
   * What each day was: counts by family and where the three readings ended up.
   *
   * The substrate for the day's closing and for the learning layer — neither
   * can exist without a record of days rather than only of the present moment.
   * A few dozen bytes a day; see `domain/days.ts`.
   */
  days?: DayHistory;
  /**
   * Goals, chosen from what the transits were asking at the time.
   *
   * Kept whole rather than pruned: a goal set under a Saturn transit is worth
   * having in five years when Saturn comes back round, which is the same
   * argument the journal makes for its entries.
   */
  goals?: Goal[];
  /**
   * Sky events already shown, by id.
   *
   * So an ingress interrupts once. Kept in the record rather than in session
   * state because the point of an interruption is that it does not repeat every
   * time the app is opened.
   */
  skySeen?: string[];
  createdAt: number;
  /** Schema version, so a future migration can detect an old record. */
  version: number;
}

export const RECORD_VERSION = 1;

export interface PlayerRepository {
  load(): Promise<PlayerRecord | null>;
  save(record: PlayerRecord): Promise<void>;
  clear(): Promise<void>;
}

/** In-memory implementation, for tests and for a storage-denied browser. */
export function createMemoryRepository(seed: PlayerRecord | null = null): PlayerRepository {
  let record = seed;
  return {
    async load() {
      return record;
    },
    async save(next) {
      record = next;
    },
    async clear() {
      record = null;
    },
  };
}
