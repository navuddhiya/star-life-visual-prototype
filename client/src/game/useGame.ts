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
import { absenceSince, isNightAt, type Absence } from "../domain/daylight";
import {
  closeDay,
  earnedToday as earnedIn,
  markCloseSeen,
  needsClosing,
  recordAction,
  recordEarned,
} from "../domain/days";
import { grantFor, type Grant } from "../domain/earned";
import { makeGoal, type Horizon, type Suggestion } from "../domain/goals";
import { skyInterrupt, type SkyEvent } from "../domain/sky";
import { executeAction, transitionSleepState, type ExecuteResult } from "../domain/execute";
import type { Appearance, Presentation } from "../domain/appearance";
import { deriveNeatness } from "../domain/neatness";
import { nodalAxis } from "../domain/nodes";
import { applySelfCheck, needsSelfCheck, type SelfCheck } from "../domain/selfcheck";
import { applyElapsedTime, createInitialState, hasVisibleChange, localDate } from "../domain/state";
import { ENERGY_CAP, type DailyBundle, type GameState, type Player } from "../domain/types";
import { createIndexedDbRepository } from "../persistence/indexeddb";
import { makeEntry, type Transit } from "../domain/transits";
import { RECORD_VERSION, type PlayerRecord } from "../persistence/repository";
import type { EnvironmentKey } from "../scene/environments";

const catalog = catalogJson as ContentAction[];

/** Actions by id, for refreshing a stored bundle against the live content. */
const byId = new Map(catalog.map((action) => [action.id, action]));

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
  /** How the figure is built. The chart cannot say, so it is asked. */
  presentation: Presentation;
}

export interface Game {
  status: "loading" | "onboarding" | "ready";
  record: PlayerRecord | null;
  room: Room;
  bundle: DailyBundle | null;
  /** Set for a moment after an action, so the UI can explain a refusal. */
  lastResult: ExecuteResult | null;
  /** Night where the player is, from their clock rather than a switch. */
  clockIsNight: boolean;
  /** The player's local date, which is what a day means here. */
  today: string;
  /** An ingress worth interrupting for, or null. Rarest wins when two land. */
  sky: SkyEvent | null;
  /** Stop showing this one. */
  dismissSky: (id: string) => void;
  /**
   * Today has ended and its closing has not been read.
   *
   * There is no separate way to close a day. Going to bed is what ends one, and
   * `perform` does it in the same write as the sleep action — a second path
   * would be a second place for "is today over" to be decided.
   */
  dayNeedsClosing: boolean;
  /** Mark the closing read, so it is shown once rather than every reopen. */
  dismissDayClose: () => void;
  /** Choose one of the things today's sky is asking for. */
  addGoal: (suggestion: Suggestion, horizon: Horizon) => void;
  /** Mark it done. Notes come afterwards, never before. */
  completeGoal: (goalId: string) => void;
  /** Write, or rewrite, what happened — and whether anyone else may see it. */
  noteGoal: (goalId: string, note: string, isPrivate: boolean) => void;
  /** How much energy the computer has paid out today, against its daily cap. */
  earnedToday: number;
  /**
   * Exchange Star Check points for energy. Returns what was actually paid, so
   * the game can mark exactly that much as spent and no more.
   */
  earnEnergy: (unpaidPoints: number) => Grant;
  /** How long they were away, if it was long enough to be worth saying. */
  away: Absence | null;
  /** Stop mentioning the absence — they are plainly back. */
  dismissAway: () => void;
  /** Write today's entry against a transit. */
  writeEntry: (transit: Transit, text: string) => void;
  /** Note what was happening the last time this transit ran. */
  noteOccurrence: (key: string, text: string) => void;
  /** Hang a picture in a room. Resolves to an error message, or null. */
  hangArt: (room: Room, file: File) => Promise<string | null>;
  /** Take it down again and go back to the environment's own piece. */
  clearArt: (room: Room) => void;
  /** Today's own read on how you are. */
  recordSelfCheck: (check: SelfCheck) => void;
  /** Disagree with the chart about how you look. */
  changeAppearance: (change: Partial<Appearance>) => void;
  /** Take it all back and follow the chart again. */
  resetAppearance: () => void;
  /** Move house. Changes the room's materials and the view from every window. */
  setEnvironment: (environment: EnvironmentKey) => void;
  setRoom: (room: Room) => void;
  start: (player: NewPlayer) => Promise<void>;
  perform: (actionId: string) => Promise<void>;
  dismissResult: () => void;
  /** Download the whole record as JSON. */
  exportRecord: () => void;
  /** Restore from a downloaded file. Resolves to an error message, or null. */
  importRecord: (file: File) => Promise<string | null>;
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
      // Open where she is. Coming back to find the Hobby room empty, with no
      // indication of why, is a puzzle rather than a game — and waking her is
      // the only thing there is to do until it is done.
      if (next.state.sleepState === "asleep") setRoom("bedroom");
      setStatus("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [persist]);

  /**
   * Elapsed time was only applied on load, so a session left open showed the
   * energy countdown reach zero and then nothing happen — the point never
   * arrived until a reload. The same staleness meant a bundle would not roll
   * over if the app was open across local midnight.
   *
   * This ticks the state forward on the same cadence the rail displays, and
   * only writes when something a player could see has actually changed.
   */
  useEffect(() => {
    const id = setInterval(() => {
      setRecord((current) => {
        if (!current) return current;
        const next = applyElapsedTime(current.state, Date.now());
        if (!hasVisibleChange(current.state, next)) return current;
        const updated = { ...current, state: next };
        persist(updated);
        return updated;
      });
    }, 30_000);
    return () => clearInterval(id);
  }, [persist]);

  /** Recomputed on a tick so a bundle rolls over at local midnight. */
  const [today, setToday] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setToday(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  /**
   * Night follows the clock, not a switch.
   *
   * The same minute tick carries it, so dusk arrives in a session left open
   * rather than waiting for a reload — which is the point of it being real.
   */
  const clockIsNight = record ? isNightAt(today, record.timeZone) : false;
  const localToday = record ? localDate(today, record.timeZone) : "";

  /**
   * What the sky has just done, if it has done anything.
   *
   * Recomputed on the same minute tick as everything else, so an ingress that
   * happens while the app is open arrives rather than waiting for a reload —
   * which is the whole point of the sky being allowed to interrupt.
   */
  const sky = useMemo(
    () => (record ? skyInterrupt(today, record.skySeen) : null),
    [record, today],
  );

  /**
   * How long they were gone, measured once when the record loads.
   *
   * It has to be captured before anything touches `lastInteractionAt`, or the
   * first action of the session erases the evidence of the absence it followed.
   */
  const [away, setAway] = useState<Absence | null>(null);
  const measuredAway = useRef(false);
  useEffect(() => {
    if (!record || measuredAway.current) return;
    measuredAway.current = true;
    const gap = absenceSince(record.state.lastInteractionAt, Date.now());
    setAway(gap.noticeable ? gap : null);
  }, [record]);

  const player: Player | null = useMemo(() => {
    if (!record) return null;
    return { id: record.id, timeZone: record.timeZone, chart: resolveChart(record.chart) };
  }, [record]);

  /**
   * The bundle for the current room, generated on demand and cached.
   *
   * A stored bundle keeps a *copy* of each action, so a correction to the
   * content did not reach a player who already had today's bundle — they kept
   * seeing yesterday's wording until local midnight. Every stored item is
   * refreshed from the live catalog by id here, which keeps the day's
   * selection and completions stable while the text stays current.
   */
  const bundle = useMemo(() => {
    if (!record || !player) return null;
    const family = ROOM_FAMILY[room];
    const stored = record.bundles[family] ?? null;

    // Identity matters: the effect below compares the returned bundle against
    // the stored one to decide whether to save. Returning a fresh object every
    // render would loop, so the original is handed back untouched unless an
    // action really did change.
    let changed = false;
    const refreshed = stored
      ? {
          ...stored,
          items: stored.items.map((item) => {
            const live = byId.get(item.action.id);
            if (!live || live === item.action) return item;
            if (live.title === item.action.title && live.why === item.action.why && live.stationId === item.action.stationId) {
              return item;
            }
            changed = true;
            return { ...item, action: live };
          }),
        }
      : null;

    return ensureDailyBundle(changed ? refreshed : stored, {
      player,
      family,
      localDate: localDate(today, record.timeZone),
      sleepState: record.state.sleepState,
      catalog,
    });
  }, [record, player, room, today]);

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
        // The one appearance choice made before the mirror exists.
        appearance: { presentation: fresh.presentation },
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
        : executeAction({
            playerId: record.id,
            state: record.state,
            bundle,
            actionId,
            now,
            // Only when the chart has a north node in it. Without one there is
            // no axis, and the rail is honest about sitting still.
            ...(record.chart.northNode
              ? {
                  nodes: {
                    rising: record.chart.rising,
                    axis: nodalAxis(record.chart.rising, record.chart.northNode),
                  },
                }
              : {}),
          });

      setLastResult(result);
      if (!result.ok) return;

      // Note it against today. Three of the four things built on top of this —
      // the day's closing, the learning layer, and what the closing has to say
      // about tomorrow — need a record of days rather than only of the present.
      const date = localDate(now, record.timeZone);
      const logged = recordAction(record.days, date, family, result.state);
      // Going to bed is what ends a day. Closed in the same write as the action
      // that caused it, so there is no window where she is asleep and today is
      // still open.
      const wentToBed = isTransition && item?.action.activityType === "sleep";

      const next: PlayerRecord = {
        ...record,
        state: result.state,
        bundles: { ...record.bundles, [family]: result.bundle },
        days: wentToBed ? closeDay(logged, date, result.state, now) : logged,
      };
      setRecord(next);
      persist(next);
    },
    [record, player, bundle, room, persist],
  );

  /**
   * The day's closing has been read.
   *
   * Written to the record rather than kept in the session: a fresh session has
   * no memory of having shown it, so held in state it came back every time the
   * app was opened for the rest of that day, with no way to be rid of it.
   */
  const dismissDayClose = useCallback(() => {
    setRecord((current) => {
      if (!current) return current;
      const now = Date.now();
      const days = markCloseSeen(current.days, localDate(now, current.timeZone), now);
      if (days === current.days) return current;
      const updated = { ...current, days };
      persist(updated);
      return updated;
    });
  }, [persist]);

  /**
   * Pay out for a Star Check run.
   *
   * Reads the record synchronously rather than through `setRecord`, because the
   * caller needs to know what it got — a payout the game cannot see is one it
   * cannot mark as spent, and it would offer the same points again.
   */
  const earnEnergy = useCallback(
    (unpaidPoints: number): Grant => {
      if (!record) return { granted: 0, spent: 0, reason: "not_enough_points" };
      const now = Date.now();
      const date = localDate(now, record.timeZone);
      const grant = grantFor(unpaidPoints, earnedIn(record.days, date), record.state.energy);
      if (grant.granted === 0) return grant;

      const state: GameState = {
        ...record.state,
        energy: Math.min(ENERGY_CAP, record.state.energy + grant.granted),
        lastInteractionAt: now,
      };
      const updated: PlayerRecord = {
        ...record,
        state,
        days: recordEarned(record.days, date, grant.granted, state),
      };
      setRecord(updated);
      persist(updated);
      return grant;
    },
    [record, persist],
  );

  /**
   * Goals.
   *
   * Three small writers over one list. Adding takes a suggestion rather than a
   * string, because a goal you typed yourself is not a goal the sky asked for —
   * which is the whole constraint the feature is built on.
   */
  const addGoal = useCallback(
    (suggestion: Suggestion, horizon: Horizon) => {
      setRecord((current) => {
        if (!current) return current;
        const now = Date.now();
        const goal = makeGoal(suggestion, horizon, localDate(now, current.timeZone), now);
        const updated = { ...current, goals: [...(current.goals ?? []), goal] };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const completeGoal = useCallback(
    (goalId: string) => {
      setRecord((current) => {
        if (!current) return current;
        const now = Date.now();
        const goals = (current.goals ?? []).map((goal) =>
          // Completing an already-done goal keeps the first time, so a stray
          // tap does not rewrite when it happened.
          goal.id === goalId && goal.completedAt === undefined ? { ...goal, completedAt: now } : goal,
        );
        const updated = { ...current, goals };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const noteGoal = useCallback(
    (goalId: string, note: string, isPrivate: boolean) => {
      setRecord((current) => {
        if (!current) return current;
        const text = note.trim();
        const goals = (current.goals ?? []).map((goal) =>
          goal.id === goalId
            ? { ...goal, note: text || undefined, notePrivate: isPrivate || undefined }
            : goal,
        );
        const updated = { ...current, goals };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  /** An ingress interrupts once, so what has been shown is remembered. */
  const dismissSky = useCallback(
    (id: string) => {
      setRecord((current) => {
        if (!current || current.skySeen?.includes(id)) return current;
        const updated = { ...current, skySeen: [...(current.skySeen ?? []), id].slice(-40) };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  /**
   * ADR-0001 accepts browser storage loss as a risk and names export/import as
   * the mitigation. Without it, clearing site data silently ends a player's
   * history with no way back.
   */
  const exportRecord = useCallback(() => {
    if (!record) return;
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `star-life-${localDate(Date.now(), record.timeZone)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [record]);

  const importRecord = useCallback(
    async (file: File): Promise<string | null> => {
      try {
        const parsed = JSON.parse(await file.text()) as PlayerRecord;
        // Enough of a shape check to reject the wrong file without pretending
        // to validate someone's hand-edited JSON.
        if (!parsed?.chart?.rising || !parsed?.state || typeof parsed.id !== "string") {
          return "That file is not a Star Life backup.";
        }
        const restored: PlayerRecord = {
          ...parsed,
          state: applyElapsedTime(parsed.state, Date.now()),
        };
        setRecord(restored);
        await repository.save(restored);
        setStatus("ready");
        return null;
      } catch {
        return "That file could not be read.";
      }
    },
    [],
  );

  const reset = useCallback(async () => {
    await repository.clear();
    setRecord(null);
    setLastResult(null);
    setStatus("onboarding");
  }, []);

  /**
   * One entry per transit per day. Writing again replaces what is there rather
   * than stacking a second entry against the same prompt — the journal is a
   * record of days, not of edits.
   */
  const writeEntry = useCallback(
    (transit: Transit, text: string) => {
      setRecord((current) => {
        if (!current) return current;
        const now = Date.now();
        const entry = makeEntry(transit, text, localDate(now, current.timeZone), now);
        const rest = (current.journal ?? []).filter((e) => e.id !== entry.id);
        const journal = entry.text ? [entry, ...rest] : rest;
        const updated = { ...current, journal };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const noteOccurrence = useCallback(
    (key: string, text: string) => {
      setRecord((current) => {
        if (!current) return current;
        const notes = { ...(current.transitNotes ?? {}) };
        if (text.trim()) notes[key] = text.trim();
        else delete notes[key];
        const updated = { ...current, transitNotes: notes };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  /**
   * A picture goes into the record as a data URI.
   *
   * It rides along with export and import that way, which is the only backup a
   * local-first app has — a picture held somewhere else would quietly not be
   * in the file the player saved.
   *
   * Scaled down first. A phone photograph is several megabytes, three of them
   * would make every save rewrite that much, and the frame it lands in is a
   * few hundred pixels across.
   */
  const hangArt = useCallback(
    async (target: Room, file: File): Promise<string | null> => {
      if (!file.type.startsWith("image/")) return "That file is not an image.";

      try {
        const bitmap = await createImageBitmap(file);
        const longest = Math.max(bitmap.width, bitmap.height);
        const scale = Math.min(1, 720 / longest);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);

        const context = canvas.getContext("2d");
        if (!context) return "This browser will not let us resize the image.";
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();

        const dataUri = canvas.toDataURL("image/webp", 0.82);
        setRecord((current) => {
          if (!current) return current;
          const updated = { ...current, wallArt: { ...(current.wallArt ?? {}), [target]: dataUri } };
          persist(updated);
          return updated;
        });
        return null;
      } catch {
        return "That image could not be read.";
      }
    },
    [persist],
  );

  const clearArt = useCallback(
    (target: Room) => {
      setRecord((current) => {
        if (!current) return current;
        const wallArt = { ...(current.wallArt ?? {}) };
        delete wallArt[target];
        const updated = { ...current, wallArt };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const recordSelfCheck = useCallback(
    (check: SelfCheck) => {
      setRecord((current) => {
        if (!current) return current;
        const today = localDate(Date.now(), current.timeZone);
        if (!needsSelfCheck(current.state, today)) return current;
        const updated = { ...current, state: applySelfCheck(current.state, check, today) };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const changeAppearance = useCallback(
    (change: Partial<Appearance>) => {
      setRecord((current) => {
        if (!current) return current;
        // Only what was actually changed is kept, so a field left alone goes on
        // following the chart rather than being frozen at whatever it was the
        // first time the mirror opened.
        const updated = {
          ...current,
          appearance: { ...(current.appearance ?? {}), ...change } as Record<string, number | string>,
        };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const setEnvironment = useCallback(
    (environment: EnvironmentKey) => {
      setRecord((current) => {
        if (!current || current.environment === environment) return current;
        const updated = { ...current, environment };
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const resetAppearance = useCallback(() => {
    setRecord((current) => {
      if (!current) return current;
      const updated = { ...current, appearance: undefined };
      persist(updated);
      return updated;
    });
  }, [persist]);

  return {
    status,
    record,
    room,
    bundle,
    lastResult,
    clockIsNight,
    today: localToday,
    sky,
    dismissSky,
    dayNeedsClosing: needsClosing(record?.days, localToday),
    dismissDayClose,
    addGoal,
    completeGoal,
    noteGoal,
    earnedToday: earnedIn(record?.days, localToday),
    earnEnergy,
    away,
    dismissAway: () => setAway(null),
    writeEntry,
    noteOccurrence,
    hangArt,
    clearArt,
    recordSelfCheck,
    changeAppearance,
    resetAppearance,
    setEnvironment,
    setRoom,
    start,
    perform,
    dismissResult: () => setLastResult(null),
    exportRecord,
    importRecord,
    reset,
  };
}

/** Bedroom presentation band, derived from the chart rather than from play. */
export function neatnessFor(chart: ChartInput) {
  return deriveNeatness(catalog, resolveChart(chart));
}

export { catalog };
