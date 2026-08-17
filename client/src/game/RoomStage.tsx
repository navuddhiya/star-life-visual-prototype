/**
 * One room, drawn from the layout grid.
 *
 * There is no room art yet — the product owner supplies it, and `AGENTS.md`
 * forbids generating any. So the scene is rendered as flat blocks positioned
 * from `layout.json`, which is derived from `STAR_LIFE_COMPLETE-LayoutGrid.csv`.
 * Furniture sits exactly where the locked grid says, and when real art arrives
 * it drops in behind these coordinates without the hotspots moving.
 *
 * Scenery and stations are separate lists. Every piece of furniture in the grid
 * is drawn; only the ones actions attach to get a hotspot. The Kitchen's window
 * above the sink, its chair, and the Hobby room's coffee table host no actions
 * and still have to be there, or the room reads as half-built.
 *
 * Layer order follows GAME_SHELL_UX_SPEC.md §8: room, exterior behind the
 * window, day/night, mood, then stations. The HUD sits above, outside this file.
 */

import layoutJson from "../content/generated/layout.json";
import type { DailyBundle } from "../domain/types";
import type { EnvironmentTokens } from "../scene/environments";
import { FLOOR_Y, FURNITURE, LAMPS } from "../scene/furniture";
import type { Room } from "./useGame";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RoomLayout {
  scenery: Array<{ label: string; rect: Rect; isWindow: boolean }>;
  stations: Record<string, Rect>;
  /** The Kitchen worktop line; the layout owns it so it is stated once. */
  counterY?: number;
}

const layout = layoutJson as Record<string, RoomLayout>;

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
 * A fraction of a degree off square, derived from the label so it stays put
 * between renders. BRAND.md: "handmade beats machined; perfect symmetry is not
 * the goal." Small enough to feel, too small to look broken.
 */
function tiltOf(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) hash = (hash * 31 + label.charCodeAt(i)) | 0;
  const degrees = (((hash % 100) + 100) % 100) / 100 - 0.5;
  return `${(degrees * 1.4).toFixed(2)}deg`;
}

/**
 * Back to front. Scenery arrived in alphabetical order, which put `Window`
 * last and painted it over the sink standing in front of it — tap and all.
 *
 * A window is a hole in the wall and belongs furthest back; things fixed to
 * the wall come next; freestanding furniture in front of those; and the pieces
 * nearest the viewer last.
 */
const DEPTH: Record<string, number> = {
  Window: 0,
  Cupboard: 1,
  Shelfs: 1,
  Mirror: 1,
  Dresser: 1,
  Fridge: 2,
  Oven: 2,
  Stove: 3,
  Sink: 3,
  "Dressing Table": 3,
  Bed: 3,
  "Desk and Desk chair": 3,
  "Dining Table": 4,
  "Side Table": 4,
  "Coffee Table": 4,
  Chair: 5,
};

/**
 * Pieces that stand on the floor, and so drop a contact shadow.
 *
 * Wall-fixed things (window, cupboard, shelves, mirror) and the run of kitchen
 * units against the back wall are left out — a shadow under those would read as
 * a smudge rather than as weight.
 */
const GROUNDED = new Set([
  "Chair",
  "Bed",
  "Dining Table",
  "Coffee Table",
  "Side Table",
  "Dresser",
  "Dressing Table",
  "Desk and Desk chair",
  "Fridge",
]);

/**
 * Daylight coming through a window, landing on the floor.
 *
 * A flat parallelogram with hard edges, not a fade — the brand rules out
 * gradients, and cel-shaded light is the anime half of the direction anyway.
 * Drawn under the furniture so pieces stand in it rather than on it.
 */
function floorCast(rect: Rect) {
  const near = FLOOR_Y;
  const far = FLOOR_Y + 250;
  return `M${rect.x + 40} ${near} L${rect.x + rect.width + 40} ${near} L${rect.x + rect.width + 190} ${far} L${rect.x + 110} ${far} Z`;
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
  openStation: string | null;
  onSelectStation: (stationId: string) => void;
}

export function RoomStage({
  room,
  env,
  bundle,
  isNight,
  mood,
  openStation,
  onSelectStation,
}: RoomStageProps) {
  const { scenery, stations, counterY } = layout[room] ?? { scenery: [], stations: {} };

  // One hotspot per station, never a stack. Several actions can share a station
  // — the Bedroom puts most of them on the bed — so the hotspot carries a count
  // and the bubble lists them all.
  const byStation = new Map<string, { total: number; done: number }>();
  for (const item of bundle?.items ?? []) {
    const entry = byStation.get(item.action.stationId) ?? { total: 0, done: 0 };
    entry.total += 1;
    if (item.completedAt !== null) entry.done += 1;
    byStation.set(item.action.stationId, entry);
  }

  // Mood shifts scene warmth only — never geometry (FR-12).
  const moodTint =
    mood >= 25 ? "rgba(255, 196, 112, 0.10)" : mood <= -25 ? "rgba(92, 127, 224, 0.12)" : "transparent";

  return (
    <div className="sl-scene" >
      <div className="sl-wall" style={{ background: env.wall }} />
      <div className="sl-wall-lower" style={{ background: env.wallLower }} />
      <div className="sl-skirting" style={{ background: env.skirting }} />
      <div className="sl-floor" style={{ background: env.floor }} />
      <div className="sl-floor-near" style={{ background: env.floorNear }} />

      {/* Furniture is drawn as vector shapes inside the grid rectangles, so the
          geometry stays locked to the layout while the room stops looking like
          a wireframe. Anything without a drawing falls back to a block. */}
      <svg
        className="sl-furniture-layer"
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Daylight on the floor, and the shadows furniture drops into it.
            Both are laid down before any piece is drawn — a shadow emitted
            alongside its own piece would be painted over by the next one. */}
        {!isNight &&
          scenery
            .filter((s) => s.isWindow)
            .map(({ label, rect }) => (
              <path key={`cast-${label}`} d={floorCast(rect)} fill="#FFF3D8" opacity="0.17" />
            ))}

        {scenery
          .filter((s) => GROUNDED.has(s.label))
          .map(({ label, rect }) => (
            <ellipse
              key={`shadow-${label}`}
              cx={rect.x + rect.width / 2}
              cy={Math.min(rect.y + rect.height, DESIGN_HEIGHT - 8)}
              rx={rect.width * 0.47}
              ry={13}
              fill={env.line}
              opacity="0.17"
            />
          ))}

        {[...scenery]
          .sort((a, b) => (DEPTH[a.label] ?? 3) - (DEPTH[b.label] ?? 3))
          .map(({ label, rect }) => {
            const Piece = FURNITURE[label];
            const tilt = tiltOf(label);
            const cx = rect.x + rect.width / 2;
            const cy = rect.y + rect.height / 2;
            return (
              <g key={label} transform={`rotate(${parseFloat(tilt)} ${cx} ${cy})`}>
                {Piece ? (
                  <Piece rect={rect} env={env} isNight={isNight} room={room} counterY={counterY} />
                ) : (
                  <rect {...rect} fill={env.wood} stroke={env.line} strokeWidth={4} rx={8} />
                )}
              </g>
            );
          })}
      </svg>

      <div className="sl-grain" />
      <div className="sl-light sl-scene-layer" style={{ background: isNight ? env.nightLight : env.dayLight }} />

      {/* Lamplight, above the wash.
          Drawn inside the furniture it belonged to, a glow sat beneath the
          night overlay and was dimmed by the very darkness it was meant to
          push back — which is why the rooms went dark with the lamps still on.
          Three concentric discs of one colour, screen-blended: the centre gets
          all three, the middle two, the edge one. A stepped falloff out of a
          single value, and not a gradient anywhere in it. */}
      {isNight && (
        <svg
          className="sl-lamp-layer"
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Moonlight through the window, the night counterpart of the floor
              cast. Above the wash, or it would be swallowed by it. */}
          {scenery
            .filter((s) => s.isWindow)
            .map(({ label, rect }) => (
              <path key={`moon-${label}`} d={floorCast(rect)} fill="#CFE0FF" opacity="0.1" />
            ))}

          {scenery
            .filter((s) => LAMPS[s.label])
            .map(({ label, rect }) => {
              const lamp = LAMPS[label]!;
              const cx = rect.x + rect.width * lamp.fx;
              const base = lamp.fromCounter && counterY != null ? counterY : rect.y;
              const cy = base + rect.height * lamp.fy;
              const reach = rect.width * lamp.reach;
              return (
                <g key={`lamp-${label}`} className="sl-lamp-glow" stroke="none" fill={env.lampGlow}>
                  <circle cx={cx} cy={cy} r={reach} />
                  <circle cx={cx} cy={cy} r={reach * 0.62} />
                  <circle cx={cx} cy={cy} r={reach * 0.3} />
                </g>
              );
            })}
        </svg>
      )}

      <div className="sl-mood-layer sl-scene-layer" style={{ background: moodTint }} />

      {[...byStation.entries()].map(([station, entry]) => {
        const rect = stations[station];
        if (!rect) return null;
        const remaining = entry.total - entry.done;
        const allDone = remaining === 0;
        const name = station.replace(/_/g, " ");
        return (
          <button
            key={station}
            type="button"
            className="sl-hotspot"
            data-done={allDone}
            data-open={openStation === station}
            style={centre(rect)}
            onClick={() => onSelectStation(station)}
            aria-label={
              allDone
                ? `${name}: done for today`
                : `${name}: ${remaining} action${remaining === 1 ? "" : "s"} to do`
            }
          >
            {/* The count is the point: three things on the bed should look like
                three things, not one. */}
            {!allDone && entry.total > 1 && <span className="sl-hotspot-count">{remaining}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Stations that exist in a room, for tests and for the context dock. */
export function stationsIn(room: Room): string[] {
  return Object.keys(layout[room]?.stations ?? {});
}

/**
 * Where the bubble goes: on the hotspot, not on the furniture.
 *
 * It used to anchor to the top edge of the station's rectangle while the
 * hotspot sat at the centre — on the fridge, which is 785 design pixels tall,
 * that put the bubble a third of a screen away from the thing it belonged to.
 *
 * `below` flips it under the hotspot when there is no room above, so a bubble
 * on the window or the cupboard is never clipped by the top of the stage.
 */
export function stationAnchor(
  room: Room,
  station: string,
): { left: string; top: string; below: boolean } | null {
  const rect = layout[room]?.stations?.[station];
  if (!rect) return null;
  const centreY = ((rect.y + rect.height / 2) / DESIGN_HEIGHT) * 100;
  return {
    left: `${((rect.x + rect.width / 2) / DESIGN_WIDTH) * 100}%`,
    top: `${centreY}%`,
    below: centreY < 34,
  };
}

/** Human-readable station name, for the bubble header. */
export function stationLabel(station: string): string {
  return station.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
