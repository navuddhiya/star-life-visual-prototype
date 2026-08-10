/**
 * The bridge between the pure domain and React.
 *
 * This is the only place in the app that reads the clock. Every domain call
 * takes `now` as an argument, so the rules stay testable and a server could
 * later pass its own time without touching them.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import catalogJson from "../content/generated/catalog.json";
import type { ContentAction, ContentFamily } from "../content/types";
import { ensureDailyBundle } from "../domain/bundle";
import { resolveChart, type ChartInput } from "../domain/chart";
import { executeAction, transitionSleepState, type ExecuteResult } from "../domain/execute";
import { deriveNeatness } from "../domain/neatness";
import { applyElapsedTime, createInitialState, localDate } from "../domain/state";
import type { DailyBundle, GameState, Player } from "../domain/types";
import { createIndexedDbRepository } from "../persistence/indexeddb";
import { RECORD_VERSION, type PlayerRecord } from "../persistence/repository";
import type { EnvironmentKey } from "../scene/environments";

const catalog = catalogJson as ContentAction[];

export const ROOMS = ["hobby", "kitchen", "bedroom"] as const;
export type Room = (typeof ROOMS)[number];

/** Each room draws from one content family. */
export const ROOM_FAMILY: Record<Room, ContentFamily> = {
  hobby: "manifestation",
  kitchen: "eating",
  bedroom: "bedroom",
};

export const ROOM_LABEL: Record<Room, string> = {
  hobby: "Hobby",
  kitchen: "Kitchen",
  bedroom: "Bedroom",
};

export interface NewPlayer {
  displayName: string;
  chart: ChartInput;
  environment: EnvironmentKey;
}

export interface Game {
  status: "loading" | "onboarding" | "ready";
  record: PlayerRecord | null;
  room: Room;
  bundle: DailyBundle | null;
  /** Set for a moment after an action, so the UI can explain a refusal. */
  lastResult: ExecuteResult | null;
  setRoom: (room: Room) => void;
  start: (player: NewPlayer) => Promise<void>;
  perform: (actionId: string) => Promise<void>;
  dismissResult: () => void;
  reset: () => Promise<void>;
}

const repository = createIndexedDbRepository();

export function useGame(): Game {
  const [record, setRecord] = useState<PlayerRecord | null>(null);
  const [status, setStatus] = useState<Game["status"]>("loading");
  const [room, setRoom] = useState<Room>("hobby");
  const [lastResult, setLastResult] = useState<ExecuteResult | null>(null);

  // Saves are fire-and-forget; the UI never waits on storage.
  const persist = useRef((next: PlayerRecord) => {
    void repository.save(next);
  }).current;

  useEffect(() => {
    let cancelled = false;
    void repository.load().then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        setStatus("onboarding");
        return;
      }
      // Bring the state up to date exactly once, on open (FR-11).
      const next: PlayerRecord = { ...loaded, state: applyElapsedTime(loaded.state, Date.now()) };
      setRecord(next);
      persist(next);
      setStatus("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [persist]);

  const player: Player | null = useMemo(() => {
    if (!record) return null;
    return { id: record.id, timeZone: record.timeZone, chart: resolveChart(record.chart) };
  }, [record]);

  /** The bundle for the current room, generated on demand and cached. */
  const bundle = useMemo(() => {
    if (!record || !player) return null;
    const family = ROOM_FAMILY[room];
    return ensureDailyBundle(record.bundles[family] ?? null, {
      player,
      family,
      localDate: localDate(Date.now(), record.timeZone),
      sleepState: record.state.sleepState,
      catalog,
    });
  }, [record, player, room]);

  // Persist a bundle the moment it is first generated, so a reload shows the
  // same actions rather than reseeding (FR-11).
  useEffect(() => {
    if (!record || !bundle) return;
    const family = ROOM_FAMILY[room];
    if (record.bundles[family] === bundle) return;
    const next: PlayerRecord = { ...record, bundles: { ...record.bundles, [family]: bundle } };
    setRecord(next);
    persist(next);
  }, [record, bundle, room, persist]);

  const start = useCallback(
    async (fresh: NewPlayer) => {
      const now = Date.now();
      const created: PlayerRecord = {
        id: `p-${now.toString(36)}`,
        displayName: fresh.displayName,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        chart: fresh.chart,
        environment: fresh.environment,
        state: createInitialState(now),
        bundles: {},
        createdAt: now,
        version: RECORD_VERSION,
      };
      setRecord(created);
      await repository.save(created);
      setStatus("ready");
    },
    [],
  );

  const perform = useCallback(
    async (actionId: string) => {
      if (!record || !player || !bundle) return;
      const now = Date.now();
      const family = ROOM_FAMILY[room];
      const item = bundle.items.find((i) => i.action.id === actionId);

      // A Bedroom sleep or wake trigger changes state and regenerates the
      // bundle atomically, so it takes the dedicated path.
      const isTransition =
        family === "bedroom" &&
        (item?.action.activityType === "sleep" || item?.action.activityType === "wake") &&
        item.action.activityType === (record.state.sleepState === "awake" ? "sleep" : "wake");

      const result = isTransition
        ? transitionSleepState({
            player,
            state: record.state,
            bundle,
            actionId,
            localDate: localDate(now, record.timeZone),
            catalog,
            now,
          })
        : executeAction({ playerId: record.id, state: record.state, bundle, actionId, now });

      setLastResult(result);
      if (!result.ok) return;

      const next: PlayerRecord = {
        ...record,
        state: result.state,
        bundles: { ...record.bundles, [family]: result.bundle },
      };
      setRecord(next);
      persist(next);
    },
    [record, player, bundle, room, persist],
  );

  const reset = useCallback(async () => {
    await repository.clear();
    setRecord(null);
    setLastResult(null);
    setStatus("onboarding");
  }, []);

  return {
    status,
    record,
    room,
    bundle,
    lastResult,
    setRoom,
    start,
    perform,
    dismissResult: () => setLastResult(null),
    reset,
  };
}

/** Bedroom presentation band, derived from the chart rather than from play. */
export function neatnessFor(chart: ChartInput) {
  return deriveNeatness(catalog, resolveChart(chart));
}

export { catalog };
