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
import type { DailyBundle, GameState } from "../domain/types";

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
