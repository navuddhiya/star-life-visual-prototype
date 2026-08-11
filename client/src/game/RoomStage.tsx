/**
 * One room, drawn from the layout grid.
 *
 * There is no room art yet — the product owner supplies it, and `AGENTS.md`
 * forbids generating any. So the scene is rendered as flat blocks positioned
 * from `layout.json`, which is derived from `STAR_LIFE_COMPLETE-LayoutGrid.csv`.
 * That means furniture sits exactly where the locked grid says it does, and
 * when real art arrives it drops in behind these same coordinates without the
 * hotspots moving.
 *
 * Layer order follows GAME_SHELL_UX_SPEC.md §8: room, exterior behind the
 * window, day/night, mood, then stations. The HUD sits above, outside this file.
 */

import layoutJson from "../content/generated/layout.json";
import type { DailyBundle } from "../domain/types";
import type { EnvironmentTokens } from "../scene/environments";
import type { Room } from "./useGame";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const layout = layoutJson as Record<string, Record<string, Rect>>;

const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;

/** Design-space rectangle to percentages of the stage. */
function place(rect: Rect) {
  return {
    left: `${(rect.x / DESIGN_WIDTH) * 100}%`,
    top: `${(rect.y / DESIGN_HEIGHT) * 100}%`,
    width: `${(rect.width / DESIGN_WIDTH) * 100}%`,
    height: `${(rect.height / DESIGN_HEIGHT) * 100}%`,
  };
}

/**
 * A fraction of a degree off square, derived from the station name so it stays
 * put between renders. BRAND.md: "handmade beats machined; perfect symmetry is
 * not the goal." Small enough to feel, too small to look broken.
 */
function tiltOf(station: string): string {
  let hash = 0;
  for (let i = 0; i < station.length; i += 1) hash = (hash * 31 + station.charCodeAt(i)) | 0;
  const degrees = (((hash % 100) + 100) % 100) / 100 - 0.5; // -0.5 .. 0.5
  return `${(degrees * 1.4).toFixed(2)}deg`;
}

function centre(rect: Rect) {
  return {
    left: `${((rect.x + rect.width / 2) / DESIGN_WIDTH) * 100}%`,
    top: `${((rect.y + rect.height / 2) / DESIGN_HEIGHT) * 100}%`,
  };
}

export interface RoomStageProps {
  room: Room;
  env: EnvironmentTokens;
  bundle: DailyBundle | null;
  isNight: boolean;
  mood: number;
  onSelectStation: (stationId: string) => void;
}

export function RoomStage({ room, env, bundle, isNight, mood, onSelectStation }: RoomStageProps) {
  const stations = layout[room] ?? {};

  // One hotspot per station, never a stack: the spec puts multiple actions on
  // one card rather than crowding the scene with overlapping targets.
  const byStation = new Map<string, { total: number; done: number; title: string }>();
  for (const item of bundle?.items ?? []) {
    const entry = byStation.get(item.action.stationId) ?? { total: 0, done: 0, title: item.action.title };
    entry.total += 1;
    if (item.completedAt !== null) entry.done += 1;
    if (item.completedAt === null) entry.title = item.action.title;
    byStation.set(item.action.stationId, entry);
  }

  // Mood shifts scene warmth and saturation only — never geometry (FR-12).
  const moodTint =
    mood >= 25
      ? "rgba(255, 196, 112, 0.10)"
      : mood <= -25
        ? "rgba(92, 127, 224, 0.12)"
        : "transparent";

  return (
    <div className="sl-scene" style={{ ["--furniture-shade" as string]: env.furnitureShade }}>
      <div className="sl-wall" style={{ background: env.wall }} />
      <div className="sl-floor" style={{ background: env.floor }} />

      {Object.entries(stations).map(([station, rect]) =>
        station === "window" ? (
          <div
            key={station}
            className="sl-window"
            style={{
              ...place(rect),
              ["--tilt" as string]: tiltOf(station),
              background: isNight ? env.exteriorNight : env.exteriorDay,
            }}
          />
        ) : (
          <div
            key={station}
            className="sl-furniture"
            style={{ ...place(rect), ["--tilt" as string]: tiltOf(station), background: env.furniture }}
          />
        ),
      )}

      <div className="sl-grain" />
      <div
        className="sl-light sl-scene-layer"
        style={{ background: isNight ? env.nightLight : env.dayLight }}
      />
      <div className="sl-mood-layer sl-scene-layer" style={{ background: moodTint }} />

      {[...byStation.entries()].map(([station, entry]) => {
        const rect = stations[station];
        if (!rect) return null;
        const allDone = entry.done === entry.total;
        const remaining = entry.total - entry.done;
        return (
          <button
            key={station}
            type="button"
            className="sl-hotspot"
            data-done={allDone}
            style={centre(rect)}
            onClick={() => onSelectStation(station)}
            aria-label={
              allDone
                ? `${station.replace(/_/g, " ")}: done for today`
                : `${station.replace(/_/g, " ")}: ${remaining} action${remaining === 1 ? "" : "s"} available, ${entry.title}`
            }
          />
        );
      })}
    </div>
  );
}

/** Stations that exist in a room, for tests and for the context dock. */
export function stationsIn(room: Room): string[] {
  return Object.keys(layout[room] ?? {});
}

/**
 * Where a station sits, as percentages of the stage.
 *
 * The action bubble anchors to this so it points at the furniture it belongs
 * to, the way the reference game attached its word bubbles to objects.
 */
export function stationAnchor(room: Room, station: string): { left: string; top: string } | null {
  const rect = layout[room]?.[station];
  if (!rect) return null;
  return {
    left: `${((rect.x + rect.width / 2) / DESIGN_WIDTH) * 100}%`,
    // The top edge of the furniture: the bubble sits above it and points down.
    top: `${(rect.y / DESIGN_HEIGHT) * 100}%`,
  };
}
