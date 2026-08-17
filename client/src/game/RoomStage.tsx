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
import { FURNITURE, LAMPS } from "../scene/furniture";
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  depthOf,
  floorQuad,
  frameAt,
  project,
  roomPaths,
  type Rect,
} from "../scene/perspective";
import type { Room } from "./useGame";

interface RoomLayout {
  scenery: Array<{ label: string; rect: Rect; isWindow: boolean }>;
  stations: Record<string, Rect>;
  stationLabels: Record<string, string>;
  /** The Kitchen worktop line; the layout owns it so it is stated once. */
  counterY?: number;
}

const layout = layoutJson as unknown as Record<string, RoomLayout>;

/**
 * Radii of a lamp's pool, as fractions of its reach.
 *
 * Seven faint steps rather than three strong ones. The brand rules out
 * gradients, so a pool has to be built from flat discs — but few enough of
 * them and the edges read as drawn rings, which looks harsh against flat
 * illustration. These are close enough together to pass for falloff.
 */
const LAMP_STEPS = [1, 0.88, 0.75, 0.62, 0.48, 0.34, 0.2];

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

/** Floorboards, as fractions across the room. They converge as they recede. */
const BOARDS = [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88];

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
  const {
    scenery,
    stations,
    stationLabels = {},
  } = layout[room] ?? { scenery: [], stations: {}, stationLabels: {} };

  // Depth decides both size and paint order, so it is resolved once. Sorting by
  // it replaces the old back-to-front table: a piece further into the room is
  // drawn later because it is nearer, not because a list said so.
  const pieces = scenery
    .map((piece) => ({ ...piece, t: depthOf(piece.label) }))
    .sort((a, b) => a.t - b.t);

  const room3d = roomPaths();
  const back = frameAt(0);
  const front = frameAt(1);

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
    <div className="sl-scene">
      {/* The room is a box, not a backdrop. Ceiling, two side walls, a back
          wall and a floor that recedes — the grid gives the plan, this gives
          it depth. Everything in it, furniture and hotspots alike, is placed
          by the one projection in `perspective.ts`. */}
      <svg
        className="sl-furniture-layer"
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={room3d.ceiling} fill={env.skirting} />
        <path d={room3d.leftWall} fill={env.wallLower} />
        <path d={room3d.rightWall} fill={env.wallLower} />
        <path d={room3d.backWall} fill={env.wall} />
        <path d={room3d.floor} fill={env.floor} />

        {/* Boards running away from you. Nothing states the depth of a room
            faster than the lines on its floor converging. */}
        <g stroke={env.floorNear} strokeWidth={3} opacity="0.7">
          {BOARDS.map((f) => (
            <line
              key={f}
              x1={back.x0 + (back.x1 - back.x0) * f}
              y1={back.floorY}
              x2={front.x0 + (front.x1 - front.x0) * f}
              y2={front.floorY}
            />
          ))}
        </g>

        {/* A rug, lying flat in the room rather than drawn as a rectangle. */}
        <path d={floorQuad(0.66, 0.16, 0.22, 0.78)} fill={env.fabric} opacity="0.85" />
        <path d={floorQuad(0.6, 0.22, 0.27, 0.73)} fill={env.fabricShade} opacity="0.5" />

        {/* Where the walls meet the floor. One continuous line around the
            room, which is what tells you it is a room. */}
        <path
          d={`M0 ${DESIGN_HEIGHT} L${back.x0} ${back.floorY} H${back.x1} L${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          fill="none"
          stroke={env.skirting}
          strokeWidth={13}
          strokeLinejoin="round"
        />
        {/* And where they meet the ceiling. */}
        <path
          d={`M0 0 L${back.x0} ${back.ceilY} H${back.x1} L${DESIGN_WIDTH} 0`}
          fill="none"
          stroke={env.line}
          strokeWidth={4}
          opacity="0.35"
          strokeLinejoin="round"
        />

        {pieces.map(({ label, rect, t }) => {
          const Piece = FURNITURE[label];
          const box = project(rect, t);
          const tilt = tiltOf(label);
          const cx = box.x + box.width / 2;
          const cy = box.y + box.height / 2;
          return (
            <g key={label} transform={`rotate(${parseFloat(tilt)} ${cx} ${cy})`}>
              {Piece ? (
                <Piece rect={box} env={env} isNight={isNight} room={room} />
              ) : (
                <rect {...box} fill={env.wood} stroke={env.line} strokeWidth={4} rx={8} />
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

          Concentric discs of one colour rather than a gradient, which the
          brand rules out. Enough of them, closely spaced and faint, that the
          pool reads as light in the room instead of as rings drawn on it —
          three heavy steps looked like a target. */}
      {isNight && (
        <svg
          className="sl-lamp-layer"
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {pieces
            .filter((s) => LAMPS[s.label])
            .map(({ label, rect, t }) => {
              const lamp = LAMPS[label]!;
              const box = project(rect, t);
              const cx = box.x + box.width * lamp.fx;
              const cy = box.y + box.height * lamp.fy;
              const reach = box.width * lamp.reach;
              return (
                <g key={`lamp-${label}`} className="sl-lamp-glow" stroke="none" fill={env.lampGlow}>
                  {LAMP_STEPS.map((step) => (
                    <circle key={step} cx={cx} cy={cy} r={reach * step} opacity="0.3" />
                  ))}
                </g>
              );
            })}
        </svg>
      )}

      <div className="sl-mood-layer sl-scene-layer" style={{ background: moodTint }} />

      {[...byStation.entries()].map(([station, entry]) => {
        const flat = stations[station];
        if (!flat) return null;
        // Same projection as the furniture, so a hotspot cannot come adrift
        // from the thing it marks.
        const rect = project(flat, depthOf(stationLabels[station]));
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
  const flat = layout[room]?.stations?.[station];
  if (!flat) return null;
  const rect = project(flat, depthOf(layout[room]?.stationLabels?.[station]));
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
