/**
 * You, standing in the room.
 *
 * The scene had furniture and hotspots and no one in it, which is most of why
 * it read as a floor plan rather than a game. The reference puts a character in
 * the room and has her walk to whatever you tap; that single thing does more
 * for "this is a place" than any amount of shading.
 *
 * Drawn in a local 100×240 box with her feet at the bottom centre, then scaled
 * into the room by `Character`. Everything inside is expressed against that box
 * so she keeps her proportions at any depth.
 *
 * Motion is ambient and small, per the product owner: she breathes, her hair
 * moves, she blinks. She bobs while walking and stops when she arrives. None of
 * it rewards you, and all of it stops under `prefers-reduced-motion`.
 */

import type { Bearing } from "../domain/bearing";
import type { EnvironmentTokens } from "./environments";

/**
 * Her own palette, deliberately not the environment's.
 *
 * Rooms change with your Human Design environment; you do not. Only what she is
 * wearing picks up the room, the way clothes do.
 *
 * Brown skin and dark hair are the default rather than a placeholder — this is
 * an app about seeing yourself in your own chart, and a default that looks like
 * nobody is its own statement. Making her adjustable is a later piece of work.
 */
const SKIN = "#A9714B";
const SKIN_SHADE = "#8B5B3B";
const HAIR = "#241A16";
const HAIR_LIFT = "#3E2C23";
const CLOTH = "#EFE7D9";
const CLOTH_SHADE = "#D9CDB9";
const LINE = "#2A1F19";

const BOX_WIDTH = 100;
const BOX_HEIGHT = 240;

/** Line weight inside the local box; scaled with her. */
const INK = 1.7;

function Figure({ env, bearing }: { env: EnvironmentTokens; bearing: Bearing }) {
  // Posture. A few pixels of drop and a degree of lean is enough — at this
  // size, more reads as injured rather than tired.
  const drop = bearing.slump * 7;
  const lean = bearing.slump * 2.4;

  // Eyelids come down over the eye rather than the eye shrinking, which is what
  // tiredness actually looks like and keeps the gaze where it was.
  const lidHeight = bearing.weariness * 7.2;

  // In SVG a positive control-point offset curves the line downward, so a
  // smile is a positive number here and a downturn a negative one.
  const mouthCurve = 0.6 + bearing.cheer * 3.4;
  const browTilt = bearing.cheer * 1.6;

  return (
    <g stroke={LINE} strokeWidth={INK} strokeLinejoin="round" strokeLinecap="round">
      {/* Legs and shoes first — everything else overlaps them. */}
      <g className="sl-char-legs">
        <rect x={41} y={181} width={7.5} height={50} rx={3.4} fill={SKIN} />
        <rect x={51.5} y={181} width={7.5} height={50} rx={3.4} fill={SKIN_SHADE} />
        <rect x={38.5} y={228} width={11} height={9} rx={3.2} fill={HAIR} />
        <rect x={50.5} y={228} width={11} height={9} rx={3.2} fill={HAIR} />
      </g>

      {/* Torso, breathing. The skirt takes the room's own colour.
          Everything above the legs carries the posture, so the drop and the
          lean are applied once here rather than to each part. */}
      <g
        className="sl-char-torso"
        style={{ animationDuration: `${bearing.breathSeconds}s` }}
        transform={`translate(0 ${drop}) rotate(${lean} 50 186)`}
      >
        <path d={`M34 138 L66 138 L73 186 L27 186 Z`} fill={env.pop} />
        <path d={`M27 186 L73 186 L71.5 179 L28.5 179 Z`} fill={env.fabricShade} opacity="0.55" stroke="none" />
        <rect x={34} y={72} width={32} height={68} rx={11} fill={CLOTH} />
        <path d={`M50 72 L50 140`} stroke={CLOTH_SHADE} strokeWidth={INK * 1.4} />

        {/* Arms, resting. */}
        <rect x={26.5} y={78} width={8} height={58} rx={4} fill={SKIN_SHADE} />
        <rect x={65.5} y={78} width={8} height={58} rx={4} fill={SKIN} />

        {/* Neck and head. */}
        <rect x={45} y={58} width={10} height={16} fill={SKIN_SHADE} />

        {/* Hair behind, then face, then the fringe over it. */}
        <path d={`M23 44 q0 -34 27 -34 q27 0 27 34 q0 26 -6 40 q-6 -30 -21 -30 q-15 0 -21 30 q-6 -14 -6 -40 Z`} fill={HAIR} />
        <ellipse cx={50} cy={40} rx={20.5} ry={23.5} fill={SKIN} />
        <ellipse cx={50} cy={40} rx={20.5} ry={23.5} fill="none" stroke={LINE} strokeWidth={INK} />

        {/* Fringe, and the two locks that move. */}
        <path d={`M29.5 32 q7 -18 20.5 -18 q13.5 0 20.5 18 q-11 -8 -20.5 -8 q-9.5 0 -20.5 8 Z`} fill={HAIR} />
        <path d={`M26 30 q-4 22 -1 34 q4 -16 6 -30 Z`} className="sl-char-hair" fill={HAIR_LIFT} />
        <path d={`M74 30 q4 22 1 34 q-4 -16 -6 -30 Z`} className="sl-char-hair sl-char-hair-b" fill={HAIR_LIFT} />

        {/* Face. Two dots and a line is enough at this size; more detail reads
            as noise once she is 380px tall on a 1080 stage. */}
        <g className="sl-char-eyes">
          <ellipse cx={41.5} cy={41} rx={3.6} ry={4.6} fill={LINE} stroke="none" />
          <ellipse cx={58.5} cy={41} rx={3.6} ry={4.6} fill={LINE} stroke="none" />
          <circle cx={42.7} cy={39.3} r={1.25} fill="#F6F1E8" stroke="none" />
          <circle cx={59.7} cy={39.3} r={1.25} fill="#F6F1E8" stroke="none" />
          {/* Lids, in skin rather than a shrunken eye — that is what tiredness
              looks like, and the gaze stays where it was. */}
          {lidHeight > 0.4 && (
            <g fill={SKIN} stroke="none">
              <rect x={37.6} y={36.2} width={7.8} height={lidHeight} rx={1.4} />
              <rect x={54.6} y={36.2} width={7.8} height={lidHeight} rx={1.4} />
            </g>
          )}
        </g>
        <path d={`M37 32.5 q4.5 ${-3 - browTilt} 9 ${-0.5 - browTilt * 0.4}`} fill="none" strokeWidth={INK * 1.1} />
        <path d={`M54 32 q4.5 ${-2.5 - browTilt} 9 ${0.5 + browTilt * 0.4}`} fill="none" strokeWidth={INK * 1.1} />
        <path d={`M46.5 51 q3.5 ${mouthCurve} 7 0`} fill="none" strokeWidth={INK * 1.1} />
        <ellipse cx={34.5} cy={46} rx={3.6} ry={2.2} fill="#C98F7A" opacity={0.2 + Math.max(0, bearing.cheer) * 0.35} stroke="none" />
        <ellipse cx={65.5} cy={46} rx={3.6} ry={2.2} fill="#C98F7A" opacity={0.2 + Math.max(0, bearing.cheer) * 0.35} stroke="none" />
      </g>
    </g>
  );
}

export interface CharacterProps {
  /** Where she stands, in stage coordinates. */
  x: number;
  floorY: number;
  /** How tall she is on screen. */
  height: number;
  /** True when she is walking somewhere. */
  walking: boolean;
  /** -1 faces left, 1 faces right. */
  facing: 1 | -1;
  env: EnvironmentTokens;
  /** How she is doing, from `domain/bearing`. */
  bearing: Bearing;
  /** Set for a moment after an action lands, so the care is visible. */
  reacting: boolean;
}

export function Character({
  x,
  floorY,
  height,
  walking,
  facing,
  env,
  bearing,
  reacting,
}: CharacterProps) {
  const scale = height / BOX_HEIGHT;
  const width = BOX_WIDTH * scale;

  return (
    <g
      className="sl-char"
      data-walking={walking}
      data-reacting={reacting}
      style={{
        transform: `translate(${x - width / 2}px, ${floorY - height}px) scale(${scale * facing}, ${scale})`,
        transformOrigin: facing === -1 ? `${width / 2}px 0px` : "0px 0px",
      }}
      aria-hidden="true"
    >
      {/* She needs to touch the floor or she reads as pasted on. One very soft
          ellipse only — hard contact shadows were tried across the whole room
          and fought the flat illustration. */}
      <ellipse cx={BOX_WIDTH / 2} cy={BOX_HEIGHT - 2} rx={26} ry={5.5} fill={LINE} opacity="0.13" />
      <Figure env={env} bearing={bearing} />
    </g>
  );
}
