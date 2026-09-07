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
import { stationState } from "../domain/budget";
import type { BundleItem, DailyBundle } from "../domain/types";
import type { EnvironmentTokens } from "../scene/environments";
import { useEffect, useRef, useState } from "react";

import type { Appearance } from "../domain/appearance";
import type { Bearing } from "../domain/bearing";
import type { NeatnessBand } from "../domain/neatness";
import { Motes, WallPattern } from "../scene/atmosphere";
import { Character } from "../scene/character";
import { Clutter } from "../scene/clutter";
import { Sleeping, SleepMarks } from "../scene/sleeping";
import { artFrame, WallArt } from "../scene/wallart";
import { DESK_JOURNAL, DESK_PC, FURNITURE } from "../scene/furniture";
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  depthOf,
  floorQuad,
  frameAt,
  project,
  roomPaths,
  verticalAt,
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

/**
 * The action panel, as a percentage of the stage.
 *
 * Stated here and handed to CSS rather than written in both, because the
 * leader line has to start exactly at the panel's inner edge. Two copies of a
 * number that must agree is how the hob ended up floating above the worktop.
 */
/**
 * Narrower, and further in from the edge.
 *
 * A third of the stage put four actions in a column of very wide tiles, and a
 * gap of 1.6% put the panel's edge exactly where the room chevron sits. The gap
 * now clears the chevron, so both are visible at once rather than one printing
 * through the other.
 */
export const PANEL_WIDTH = 28;
export const PANEL_GAP = 5.6;

/** For the stage element, so the stylesheet and the leader use one source. */
export const PANEL_VARS = {
  "--panel-w": `${PANEL_WIDTH}%`,
  "--panel-gap": `${PANEL_GAP}%`,
} as React.CSSProperties;

/**
 * Where you stand, and how big you are.
 *
 * Far enough forward to be in front of the furniture and read as being in the
 * room rather than against its wall. The height is in grid units — roughly two
 * thirds of the room's own height, which is about right for a person — and gets
 * projected like everything else.
 */
const CHARACTER_DEPTH = 0.58;
const CHARACTER_HEIGHT = 640;

/** Long enough to read as a walk, short enough not to make you wait. */
const WALK_MS = 620;

/**
 * Whether she is walking, and which way she is facing.
 *
 * Facing has to be remembered rather than derived: it depends on the direction
 * she last travelled, and once she arrives there is nothing left in the props
 * to say which way that was. Changing room puts her back to neutral instead of
 * having her stride across a room she was never in.
 */
function useWalk(x: number, room: Room): { walking: boolean; facing: 1 | -1 } {
  const previous = useRef(x);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [walking, setWalking] = useState(false);
  const entered = useRef(room);

  useEffect(() => {
    if (entered.current !== room) {
      entered.current = room;
      previous.current = x;
      setFacing(1);
      setWalking(false);
      return;
    }
    if (Math.abs(x - previous.current) < 1) return;

    setFacing(x < previous.current ? -1 : 1);
    previous.current = x;
    setWalking(true);
    const done = setTimeout(() => setWalking(false), WALK_MS);
    return () => clearTimeout(done);
  }, [x, room]);

  return { walking, facing };
}

function centre(rect: Rect) {
  return {
    left: `${((rect.x + rect.width / 2) / DESIGN_WIDTH) * 100}%`,
    top: `${((rect.y + rect.height / 2) / DESIGN_HEIGHT) * 100}%`,
  };
}

/**
 * A transparent tap target over something drawn in the scene.
 *
 * The scene SVG does not take pointer events, so anything in it that is meant
 * to be tappable needs a real element over it. Guessing at pass-through was
 * how the picture and the journal both ended up opening the file picker.
 */
function SceneTarget({
  rect,
  label,
  onClick,
}: {
  rect: Rect;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="sl-scene-target"
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        left: `${(rect.x / DESIGN_WIDTH) * 100}%`,
        top: `${(rect.y / DESIGN_HEIGHT) * 100}%`,
        width: `${(rect.width / DESIGN_WIDTH) * 100}%`,
        height: `${(rect.height / DESIGN_HEIGHT) * 100}%`,
      }}
    />
  );
}

export interface RoomStageProps {
  room: Room;
  env: EnvironmentTokens;
  bundle: DailyBundle | null;
  /** Energy in hand, so a hotspot can say whether anything there is reachable. */
  energy: number;
  /**
   * She is in bed.
   *
   * The Bedroom draws her there; the other two rooms draw nobody, and offer
   * nothing. Sleeping is not a badge worn while cooking.
   */
  asleep: boolean;
  isNight: boolean;
  mood: number;
  /** How the character is doing, from `domain/bearing`. */
  bearing: Bearing;
  /** The last action's effect, while it is still worth showing. */
  care: { mind: number; body: number; soul: number; key: number } | null;
  /** How the Bedroom is kept, from the chart. Ignored in the other rooms. */
  neatness: NeatnessBand;
  /** A picture the player hung here, if they have. */
  wallArt?: string;
  /** Tapping the picture on the wall. */
  onPickArt: () => void;
  /** Tapping the journal on the desk. */
  onOpenJournal: () => void;
  /** Tapping the computer on the desk, which is where Star Check lives. */
  onOpenStarCheck: () => void;
  /** Tapping the mirror. */
  onOpenMirror: () => void;
  /** Tapping a window. Every room has one, and any of them will do. */
  onOpenEnvironment: () => void;
  /** Who she is. */
  look: Appearance;
  openStation: string | null;
  onSelectStation: (stationId: string) => void;
}

export function RoomStage({
  room,
  env,
  bundle,
  energy,
  asleep,
  isNight,
  mood,
  bearing,
  care,
  neatness,
  wallArt,
  onPickArt,
  onOpenJournal,
  onOpenStarCheck,
  onOpenMirror,
  onOpenEnvironment,
  look,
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

  const artBox = artFrame(room);

  // The journal lies on the desk, so its target is derived from the desk's own
  // projected box rather than from a second set of coordinates.
  /**
   * Every mirror opens the mirror, and the whole of it does.
   *
   * The Hobby room has a Mirror among its scenery; the Bedroom's is drawn
   * inside the dressing table and exists only as a station, so looking for the
   * piece found one mirror out of two. Falling back to the station covers both.
   *
   * It used to be the top 45% of the glass, which on a full-length mirror is a
   * box floating near the ceiling. The action hotspot sits over this and wins
   * where they overlap, so there is no need to leave it room.
   */
  /**
   * The window opens the environment picker.
   *
   * It is the one object in the room that is about where you are rather than
   * what you are doing, and every room has one — so wherever you are standing,
   * the way to change where you live is in front of you.
   */
  const windowPiece = scenery.find((piece) => piece.isWindow);
  const windowBox = windowPiece ? project(windowPiece.rect, depthOf(windowPiece.label)) : null;

  const mirrorPiece = scenery.find((piece) => piece.label === "Mirror");
  const mirrorBox = mirrorPiece
    ? project(mirrorPiece.rect, depthOf(mirrorPiece.label))
    : stations.mirror
      ? project(stations.mirror, depthOf(stationLabels.mirror))
      : null;

  /**
   * The two things on the desk you can open.
   *
   * Both derived from the desk's own projected box using the fractions the
   * drawing uses, so a target cannot come adrift from the object it is for.
   */
  const desk = scenery.find((piece) => piece.label === "Desk and Desk chair");
  const onDesk = (part: { fx: number; fy: number; fw: number; fh: number }) => {
    if (!desk) return null;
    const box = project(desk.rect, depthOf(desk.label));
    return {
      x: box.x + box.width * part.fx,
      y: box.y + box.height * part.fy,
      width: box.width * part.fw,
      height: box.height * part.fh,
    };
  };
  const journalBox = onDesk(DESK_JOURNAL);
  const pcBox = onDesk(DESK_PC);

  // Where she is when she is asleep. Only the Bedroom has one, which is the
  // point: the other rooms have nobody in them.
  const bedPiece = scenery.find((piece) => piece.label === "Bed");
  const bedBox = asleep && bedPiece ? project(bedPiece.rect, depthOf(bedPiece.label)) : null;

  // She walks to whatever you open, and stands in the middle of the room when
  // nothing is open. Kept inside the walls at her own depth, so she never steps
  // through one to reach a hotspot near the edge.
  const here = frameAt(CHARACTER_DEPTH);
  const tall = CHARACTER_HEIGHT * verticalAt(CHARACTER_DEPTH);
  const openRect = openStation ? stations[openStation] : undefined;
  const target = openRect ? project(openRect, depthOf(stationLabels[openStation!])) : null;
  const wantX = target ? target.x + target.width / 2 : (here.x0 + here.x1) / 2;
  const standX = Math.min(here.x1 - tall * 0.2, Math.max(here.x0 + tall * 0.2, wantX));
  const { walking, facing } = useWalk(standX, room);

  // The leader's geometry, in design coordinates so it can be drawn inside the
  // scene. The panel edge comes from the same constants the stylesheet is
  // given, so the line begins exactly where the panel ends.
  const open = openStation ? stationAnchor(room, openStation) : null;
  const leader = open && {
    edge:
      ((open.side === "left" ? PANEL_GAP + PANEL_WIDTH : 100 - PANEL_GAP - PANEL_WIDTH) / 100) *
      DESIGN_WIDTH,
    elbow:
      ((open.side === "left" ? PANEL_GAP + PANEL_WIDTH + 2.4 : 100 - PANEL_GAP - PANEL_WIDTH - 2.4) /
        100) *
      DESIGN_WIDTH,
    panelY: (open.panelY / 100) * DESIGN_HEIGHT,
    x: (open.x / 100) * DESIGN_WIDTH,
    y: (open.y / 100) * DESIGN_HEIGHT,
  };

  // One hotspot per station, never a stack. Several actions can share a station
  // — the Bedroom puts most of them on the bed — so the hotspot carries a count
  // and the bubble lists them all.
  const byStation = new Map<string, BundleItem[]>();
  for (const item of bundle?.items ?? []) {
    const at = byStation.get(item.action.stationId) ?? [];
    at.push(item);
    byStation.set(item.action.stationId, at);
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
        {/* The wall's own quiet pattern. A plain painted box is geometrically
            correct and completely uninhabited; this is the cheapest thing that
            fixes it, and BRAND.md asks for texture over gradient by name. */}
        <WallPattern x0={back.x0} x1={back.x1} top={back.ceilY} bottom={back.floorY} env={env} />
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

        {/* On the wall, so before anything standing in front of it. */}
        <WallArt room={room} env={env} custom={wallArt} />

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

        {/* How the room is kept. Chart-derived, so it is a portrait rather than
            a verdict on how you have been playing. */}
        {room === "bedroom" && <Clutter band={neatness} env={env} />}

        {/* The leader, from the action panel back to the hotspot it belongs to.
            Docking the panel to the edge cost it its tail, and with it the only
            thing saying which object these actions came from.

            Drawn here, before the character, so it passes behind her — a line
            across the room is acceptable, a line across her face is not. */}
        {leader && (
          <g stroke={env.line} fill="none" opacity="0.9">
            <path
              d={`M${leader.edge} ${leader.panelY} H${leader.elbow} L${leader.x} ${leader.y}`}
              stroke="var(--ochre)"
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={leader.x} cy={leader.y} r={7} fill="var(--ochre)" stroke="none" />
          </g>
        )}

        {/* Asleep, she is in one place — in bed — rather than standing up in
            whichever room you happen to be looking at. The other two rooms are
            simply empty, which is the plainest way to say where she is. */}
        {asleep && bedBox && (
          <>
            <Sleeping rect={bedBox} env={env} look={look} />
            <SleepMarks rect={bedBox} />
          </>
        )}

        {/* Last, because she stands in front of the furniture. */}
        {!asleep && (
        <Character
          x={standX}
          floorY={here.floorY}
          height={tall}
          walking={walking}
          facing={facing}
          env={env}
          bearing={bearing}
          reacting={care !== null}
          look={look}
          room={room}
        />
        )}

        {/* What the action gave, floating off her.
            Only the stats that actually moved, and only for a moment — a
            permanent readout is what the rings are for. */}
        {care && (
          <g key={care.key} className="sl-care">
            {[
              { label: "Mind", value: care.mind },
              { label: "Body", value: care.body },
              { label: "Soul", value: care.soul },
            ]
              .filter((stat) => stat.value !== 0)
              .map((stat, index) => (
                <text
                  key={stat.label}
                  x={standX + tall * 0.26}
                  y={here.floorY - tall * (0.72 + index * 0.11)}
                  fill="var(--ochre)"
                  stroke="none"
                  fontFamily="var(--font-display)"
                  fontSize={tall * 0.085}
                  fontWeight={600}
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  {stat.value > 0 ? "+" : ""}
                  {stat.value} {stat.label}
                </text>
              ))}
          </g>
        )}
      </svg>

      <svg
        className="sl-air"
        viewBox={`0 0 ${DESIGN_WIDTH} ${DESIGN_HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Air. A room where nothing at all moves reads as a screenshot of a
            room, and she cannot be the only thing alive in it. */}
        <Motes width={DESIGN_WIDTH} height={DESIGN_HEIGHT} env={env} />
      </svg>

      <div className="sl-grain" />

      {/* Night is one wash over the whole room, and it is warm.
          Cast pools were tried and thrown out: a room with the lights on does
          not read as bright discs on a dark floor, it reads as an evenly lit
          warm room with the dark outside the window. So the wash carries the
          environment's own colour temperature, the lampshades come on, and the
          window does the rest. */}
      <div className="sl-light sl-scene-layer" style={{ background: isNight ? env.nightLight : env.dayLight }} />

      <div className="sl-mood-layer sl-scene-layer" style={{ background: moodTint }} />

      {/* Things in the room that are their own way in. */}
      {artBox && <SceneTarget rect={artBox} label="Change the picture" onClick={onPickArt} />}
      {journalBox && <SceneTarget rect={journalBox} label="Open your journal" onClick={onOpenJournal} />}
      {pcBox && <SceneTarget rect={pcBox} label="Play Star Check" onClick={onOpenStarCheck} />}
      {mirrorBox && <SceneTarget rect={mirrorBox} label="Change how you look" onClick={onOpenMirror} />}
      {windowBox && (
        <SceneTarget rect={windowBox} label="Change your environment" onClick={onOpenEnvironment} />
      )}

      {/* Nothing to tap in a room she is not in. The Bedroom keeps its
          hotspots, because the only one that matters there is the one that
          wakes her. */}
      {(!asleep || room === "bedroom") &&
        [...byStation.entries()].map(([station, items]) => {
        const flat = stations[station];
        if (!flat) return null;
        // Same projection as the furniture, so a hotspot cannot come adrift
        // from the thing it marks.
        const rect = project(flat, depthOf(stationLabels[station]));
        const remaining = items.filter((item) => item.completedAt === null).length;
        // Whether anything here is within reach right now. The energy budget
        // used to be a line of help text under the rail; it belongs on the
        // object instead, so a hotspot you can afford to use looks different
        // from one you cannot and nothing needs explaining.
        const state = stationState(items, energy);
        const name = station.replace(/_/g, " ");
        return (
          <button
            key={station}
            type="button"
            className="sl-hotspot"
            data-state={state}
            data-open={openStation === station}
            style={centre(rect)}
            onClick={() => onSelectStation(station)}
            aria-label={
              state === "done"
                ? `${name}: done for today`
                : state === "waiting"
                  ? `${name}: ${remaining} action${remaining === 1 ? "" : "s"}, none affordable yet`
                  : `${name}: ${remaining} action${remaining === 1 ? "" : "s"} to do`
            }
          >
            {/* The count is the point: three things on the bed should look like
                three things, not one. */}
            {state !== "done" && items.length > 1 && (
              <span className="sl-hotspot-count">{remaining}</span>
            )}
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
 * Which side of the stage the action panel docks to.
 *
 * It used to hang directly off its hotspot, which put it over the middle of
 * the screen — exactly where the character stands, so opening anything hid
 * her completely. The reference game keeps the character clear and puts the
 * panel at the edge, so this does too.
 *
 * The side is the one the station is *not* on. She walks to whatever you open,
 * so the station's half of the room is the half she will be standing in.
 */
export interface StationAnchor {
  side: "left" | "right";
  /** Hotspot centre, in stage percentages. */
  x: number;
  y: number;
  /**
   * Where the panel's own centre sits.
   *
   * It follows the hotspot's height rather than staying at 50%, so the leader
   * between them runs nearly level. A panel fixed to the middle meant the line
   * to a window or a wardrobe crossed the whole room on a diagonal.
   */
  panelY: number;
}

export function stationAnchor(room: Room, station: string): StationAnchor | null {
  const flat = layout[room]?.stations?.[station];
  if (!flat) return null;
  const rect = project(flat, depthOf(layout[room]?.stationLabels?.[station]));
  const x = ((rect.x + rect.width / 2) / DESIGN_WIDTH) * 100;
  const y = ((rect.y + rect.height / 2) / DESIGN_HEIGHT) * 100;
  // Clear of the top capsules and the bottom dock whatever the hotspot's height.
  return { side: x > 50 ? "left" : "right", x, y, panelY: Math.min(68, Math.max(34, y)) };
}

/** Human-readable station name, for the bubble header. */
export function stationLabel(station: string): string {
  return station.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
