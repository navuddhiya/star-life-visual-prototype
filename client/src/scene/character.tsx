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

import { useEffect, useRef, useState } from "react";

import type { Appearance } from "../domain/appearance";
import type { Bearing } from "../domain/bearing";
import type { EnvironmentTokens } from "./environments";
import { eyeAt, hairAt, lift, outfitAt, shade, skinAt } from "./palette";
import { BOX_HEIGHT, BOX_WIDTH, figureGeometry, headSize } from "./figure";
import { hairArt, type HairArt } from "./haircuts";
import { ARM_LENGTH, armGeometry, idleAt, type IdleActivity, type IdleProp } from "./idle";
import { Outfit } from "./outfit";

/**
 * Her palette is her own, deliberately not the environment's.
 *
 * Rooms change with your Human Design environment; you do not. Only what she is
 * wearing picks up the room, the way clothes do.
 *
 * Skin and hair now come from the appearance she is handed — derived in part
 * from the chart, and changeable at the mirror.
 */
const CLOTH = "#EFE7D9";
const CLOTH_SHADE = "#D9CDB9";
const LINE = "#2A1F19";

/** Line weight inside the local box; scaled with her. */
const INK = 1.7;

/**
 * The mass behind the head, in the shadow tone.
 *
 * Outlined like everything else on the figure. Hair used to be the one part
 * with no line around it, which is most of why it read as pasted on rather
 * than as part of the drawing.
 */
function BackHair({ art, colour, line, ink }: { art: HairArt; colour: string; line: string; ink: number }) {
  return (
    <g
      className="sl-char-hair"
      fill={colour}
      stroke={line}
      strokeWidth={ink}
      strokeLinejoin="round"
    >
      <path d={art.knot} />
      <path d={art.back} />
    </g>
  );
}

/**
 * What comes over the shoulder: strands, or a whole tail or plait.
 *
 * Drawn after the clothes, unlike the mass behind her — hair entirely behind
 * the body reads as a wig on a stand, and a ponytail down her back is drawn
 * every frame and visible in none of them.
 */
function FrontHair({ art, colour, line, ink }: { art: HairArt; colour: string; line: string; ink: number }) {
  if (!art.over) return null;
  return <path d={art.over} fill={colour} stroke={line} strokeWidth={ink} strokeLinejoin="round" />;
}

/**
 * A capsule between two points, outlined like the rest of her.
 *
 * Two strokes rather than a path: the wide dark one underneath is the outline,
 * the narrow light one on top is the fill. Round caps do the joints for free,
 * which is why the elbow needs nothing of its own.
 */
function Limb({
  from,
  to,
  width,
  colour,
  outline,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  width: number;
  colour: string;
  outline: string | null;
}) {
  return (
    <line
      x1={from.x}
      y1={from.y}
      x2={to.x}
      y2={to.y}
      stroke={outline ?? colour}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

/** What she is holding, drawn at the wrist. */
function Prop({ kind, at, line, ink }: { kind: IdleProp; at: { x: number; y: number }; line: string; ink: number }) {
  const { x, y } = at;
  const common = { stroke: line, strokeWidth: ink * 0.8, strokeLinejoin: "round" as const };

  if (kind === "mug") {
    return (
      <g {...common}>
        <path d={`M${x + 4} ${y - 4} q4 0 4 3 t-4 3`} fill="none" />
        <rect x={x - 5} y={y - 6} width={10} height={11} rx={2} fill="#E4DED0" />
      </g>
    );
  }
  if (kind === "book") {
    return (
      <g {...common}>
        <rect x={x - 9} y={y - 6} width={18} height={13} rx={1.5} fill="#B4715A" />
        <path d={`M${x} ${y - 5} V${y + 6}`} fill="none" />
      </g>
    );
  }
  if (kind === "pencil") {
    return (
      <g {...common}>
        <path d={`M${x - 1} ${y - 7} l3 0 l0 13 l-1.5 3 l-1.5 -3 Z`} fill="#D8A24A" />
      </g>
    );
  }
  if (kind === "spoon") {
    return (
      <g {...common}>
        <path d={`M${x} ${y - 7} V${y + 5}`} fill="none" />
        <ellipse cx={x} cy={y + 7} rx={3.4} ry={4.2} fill="#C9BFAC" />
      </g>
    );
  }
  if (kind === "brush") {
    return (
      <g {...common}>
        <rect x={x - 2} y={y - 8} width={4} height={10} rx={1.6} fill="#8A6440" />
        <rect x={x - 4.5} y={y + 1} width={9} height={6} rx={1.6} fill="#3F3428" />
      </g>
    );
  }
  // cloth
  return (
    <g {...common}>
      <path d={`M${x - 8} ${y - 4} h16 q1 6 -2 9 h-12 q-3 -3 -2 -9 Z`} fill="#DCE3DA" />
    </g>
  );
}

/**
 * Both arms, posed.
 *
 * The outlines of every segment go down first and the fills on top, so the
 * elbow does not get a seam drawn across it. The small continuous movement is
 * a translate loop on the whole arm — the one transform that does not depend on
 * where its origin is, which rotating about a joint very much does.
 */
function Arms({
  shoulder,
  limb,
  activity,
  near,
  far,
  line,
  ink,
}: {
  shoulder: number;
  limb: number;
  activity: IdleActivity | null;
  near: string;
  far: string;
  line: string;
  ink: number;
}) {
  const pose = activity?.pose ?? { near: { upper: 0, fore: 0 }, far: { upper: 0, fore: 0 } };
  const right = armGeometry(50 + shoulder + limb / 2 - 1, 82, ARM_LENGTH, pose.near, 1);
  const left = armGeometry(50 - shoulder - limb / 2 + 1, 82, ARM_LENGTH, pose.far, -1);
  const motion = activity ? `sl-act-${activity.motion}` : undefined;
  const held = activity?.prop ?? null;

  const arm = (g: typeof right, colour: string, prop: IdleProp | null) => (
    <>
      <Limb from={g.shoulder} to={g.elbow} width={limb + ink * 2} colour={colour} outline={line} />
      <Limb from={g.elbow} to={g.hand} width={limb + ink * 2} colour={colour} outline={line} />
      <Limb from={g.shoulder} to={g.elbow} width={limb} colour={colour} outline={null} />
      <Limb from={g.elbow} to={g.hand} width={limb} colour={colour} outline={null} />
      {prop && <Prop kind={prop} at={g.hand} line={line} ink={ink} />}
    </>
  );

  return (
    <g className={motion} stroke="none">
      {arm(left, far, held && activity?.propIn === "far" ? held : null)}
      {arm(right, near, held && activity?.propIn === "near" ? held : null)}
    </g>
  );
}

function Figure({
  env,
  bearing,
  look,
  activity,
}: {
  env: EnvironmentTokens;
  bearing: Bearing;
  look: Appearance;
  activity: IdleActivity | null;
}) {
  // Posture. A few pixels of drop and a degree of lean is enough — at this
  // size, more reads as injured rather than tired.
  const drop = bearing.slump * 7;
  const lean = bearing.slump * 2.4;

  const SKIN = skinAt(look.skinTone);
  const SKIN_SHADE = shade(SKIN);
  // Three tones, not one. The mass behind is in shadow, what falls over the
  // face is the base colour, and the crown catches a highlight — which is the
  // difference between hair and a silhouette of hair.
  const HAIR = hairAt(look.hairColour);
  const HAIR_DARK = shade(HAIR, 0.26);
  const EYE = eyeAt(look.eyeColour);
  // Darker than the outfit rather than a fixed black, so they read as part of
  // what she is wearing at every colour.
  const SHOE = shade(outfitAt(look.outfitMain), 0.45);

  // Build widens the body without moving where it stands: everything grows
  // about the centre line, so a solid figure and a slight one share a spine.
  // Presentation is a ratio rather than a separate body: the same figure with
  // the shoulder and hip weighted differently, so build still means build.
  // Measured in `figure.ts` so the hair's clearance can be tested rather than
  // worked out by hand, which has now been wrong once.
  const { torsoHalf, hipHalf, limb, legHalf, shoulder, frontHalf } = figureGeometry(look);

  // Measured in `figure.ts` because the hair is measured entirely against it,
  // and a head defined in two places drifts.
  const { rx: headRx, ry: headRy } = headSize(look);
  const chin = 40 + headRy;

  // Every shape the haircut is made of, in head units. See `haircuts.ts`.
  const art = hairArt(look, shoulder);

  // Sharp features: a steeper brow, a smaller eye, a narrower mouth.
  const eyeRx = 4.1 - look.features * 1;
  const eyeRy = 5.2 - look.features * 1.2;
  const eyeGap = 8.2 + look.faceLength * -1.2;
  const browSlant = 1.4 + look.features * 2.6;
  const mouthHalf = 4.4 - look.features * 1.2;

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
        <rect x={46 - legHalf * 2} y={181} width={legHalf * 2} height={50} rx={3.4} fill={SKIN} />
        <rect x={54} y={181} width={legHalf * 2} height={50} rx={3.4} fill={SKIN_SHADE} />
        {/* Shoes take their colour from the outfit, not from her hair. They
            borrowed the hair colour as a shortcut for "something dark", which
            held only while hair was always near-black — with teal hair she was
            wearing teal shoes. */}
        <rect x={43.5 - legHalf * 2} y={228} width={legHalf * 2 + 4} height={9} rx={3.2} fill={SHOE} />
        <rect x={52} y={228} width={legHalf * 2 + 4} height={9} rx={3.2} fill={SHOE} />
      </g>

      {/* Torso, breathing. The skirt takes the room's own colour.
          Everything above the legs carries the posture, so the drop and the
          lean are applied once here rather than to each part. */}
      <g
        className="sl-char-torso"
        style={{ animationDuration: `${bearing.breathSeconds}s` }}
        transform={`translate(0 ${drop}) rotate(${lean} 50 186)`}
      >
        {/* Hair first, so it falls down her back. It was drawn after the body
            and long hair hung over the front of her clothes. */}
        <BackHair art={art} colour={HAIR_DARK} line={LINE} ink={INK} />

        <Outfit
          presentation={look.presentation}
          cut={look.outfitCut}
          torsoHalf={torsoHalf}
          hipHalf={hipHalf}
          main={outfitAt(look.outfitMain)}
          accent={outfitAt(look.outfitAccent)}
          line={LINE}
          ink={INK}
        />

        {/* Arms. Two hinged segments, posed by whatever she is doing — see
            `idle.ts`. At rest the pose is straight down, which is where they
            hung before there was anything for them to do. */}
        <Arms
          shoulder={shoulder}
          limb={limb}
          activity={activity}
          near={SKIN}
          far={SKIN_SHADE}
          line={LINE}
          ink={INK}
        />

        {/* Over the shoulders, in front of the clothes. */}
        <FrontHair art={art} colour={HAIR} line={LINE} ink={INK} />

        {/* Neck. It used to start eighteen units above the chin and stop two
            below it, so all but a sliver was hidden inside the head and she
            read as having no neck at all. It runs from just under the jaw down
            into the collar. */}
        <rect x={45.5} y={chin - 7} width={9} height={19} rx={2} fill={SKIN_SHADE} />

        {/* Face, then the fringe over it. */}
        <ellipse cx={50} cy={40} rx={headRx} ry={headRy} fill={SKIN} />
        <ellipse cx={50} cy={40} rx={headRx} ry={headRy} fill="none" stroke={LINE} strokeWidth={INK} />

        {/* The haircut itself: one shape over the face whose lower edge is the
            hairline, then a highlight on the crown. This used to be a plain
            ellipse scaled off the head with a fringe floating below it, which
            is why every short cut came out as the same swimming cap. */}
        <path d={art.front} fill={HAIR} stroke={LINE} strokeWidth={INK} strokeLinejoin="round" />

        {/* The eye was one solid dark shape, which is fine until it has a
            colour — an iris with nothing inside it reads as a flat dot and the
            colour never registers. Iris, then pupil at just over half its
            width, then the highlight. Dark eyes still read as dark; the pupil
            simply stops being visible, which is what dark eyes do. */}
        <g className="sl-char-eyes">
          {[-1, 1].map((side) => (
            <g key={side}>
              <ellipse cx={50 + eyeGap * side} cy={41} rx={eyeRx} ry={eyeRy} fill={EYE} stroke="none" />
              <ellipse
                cx={50 + eyeGap * side}
                cy={41}
                rx={eyeRx * 0.56}
                ry={eyeRy * 0.62}
                fill={LINE}
                stroke="none"
              />
              <ellipse
                cx={50 + eyeGap * side}
                cy={41}
                rx={eyeRx}
                ry={eyeRy}
                fill="none"
                stroke={LINE}
                strokeWidth={INK * 0.5}
              />
              <circle cx={50 + eyeGap * side + 1.2} cy={39.3} r={1.25} fill="#F6F1E8" stroke="none" />
            </g>
          ))}
          {/* Lids, in skin rather than a shrunken eye — that is what tiredness
              looks like, and the gaze stays where it was. */}
          {lidHeight > 0.4 && (
            <g fill={SKIN} stroke="none">
              <rect x={50 - eyeGap - eyeRx - 0.4} y={36.2} width={eyeRx * 2 + 0.8} height={lidHeight} rx={1.4} />
              <rect x={50 + eyeGap - eyeRx - 0.4} y={36.2} width={eyeRx * 2 + 0.8} height={lidHeight} rx={1.4} />
            </g>
          )}
        </g>
        <path
          d={`M${50 - eyeGap - 4.5} ${33.5} q4.5 ${-browSlant - browTilt} 9 ${-browSlant * 0.2 - browTilt * 0.4}`}
          fill="none"
          strokeWidth={INK * 1.1}
        />
        <path
          d={`M${50 + eyeGap - 4.5} ${33.5 - browSlant * 0.2} q4.5 ${-browSlant - browTilt} 9 ${browSlant * 0.2 + browTilt * 0.4}`}
          fill="none"
          strokeWidth={INK * 1.1}
        />
        <path d={`M${50 - mouthHalf} ${chin - 12} q${mouthHalf} ${mouthCurve} ${mouthHalf * 2} 0`} fill="none" strokeWidth={INK * 1.1} />
        <ellipse cx={50 - headRx + 3} cy={46} rx={3.6} ry={2.2} fill="#C98F7A" opacity={0.2 + Math.max(0, bearing.cheer) * 0.35} stroke="none" />
        <ellipse cx={50 + headRx - 3} cy={46} rx={3.6} ry={2.2} fill="#C98F7A" opacity={0.2 + Math.max(0, bearing.cheer) * 0.35} stroke="none" />
      </g>
    </g>
  );
}

/**
 * Her, on her own, at whatever appearance you are currently choosing.
 *
 * Deliberately not carrying her current bearing. In the mirror you are
 * deciding what she is like, not how her day is going, and a slumped figure
 * would make a change to build or stature impossible to read.
 */
const MIRROR_BEARING: Bearing = {
  slump: 0.06,
  weariness: 0.04,
  cheer: 0.45,
  breathSeconds: 4.2,
  flagging: false,
};

export function CharacterPreview({ look, env }: { look: Appearance; env: EnvironmentTokens }) {
  return (
    <svg viewBox="0 0 200 270" className="sl-mirror-preview" role="img" aria-label="How you look now">
      <Character
        x={100}
        floorY={258}
        height={232}
        walking={false}
        facing={1}
        env={env}
        bearing={MIRROR_BEARING}
        reacting={false}
        look={look}
      />
    </svg>
  );
}

/**
 * The slow shift of weight underneath whatever she is doing.
 *
 * One per room so three rooms are never choreographed. This used to be the
 * whole of the idle, which is why it read as nothing happening — what she is
 * actually doing is in `idle.ts` now, and this is the accent under it.
 */
const SETTLE: Record<string, string> = {
  hobby: "sl-idle-shift",
  kitchen: "sl-idle-lean",
  bedroom: "sl-idle-sway",
};

/**
 * What she is doing right now, from the room and how long she has been left.
 *
 * The tick is a second, but a re-render only happens when the activity itself
 * changes — `idleAt` hands back the same object out of the catalogue, so React
 * bails on the identical state.
 */
function useIdleActivity(room: string | undefined, active: boolean): IdleActivity | null {
  const [activity, setActivity] = useState<IdleActivity | null>(null);
  const since = useRef(Date.now());

  useEffect(() => {
    since.current = Date.now();
    setActivity(null);
  }, [room]);

  useEffect(() => {
    if (!active || !room) {
      setActivity(null);
      return;
    }
    const id = setInterval(() => {
      setActivity(idleAt(room, (Date.now() - since.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [room, active]);

  return activity;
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
  /** Who she is: the chart's suggestion, with anything changed at the mirror. */
  look: Appearance;
  /** Which room she is standing in, for the idle she does there. */
  room?: string;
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
  look,
  room,
}: CharacterProps) {
  // Stature, within a band the room can hold. A fifth either way is plenty:
  // beyond that a tall figure meets the ceiling and a short one reads as a
  // child rather than as someone shorter.
  const scale = (height * (0.9 + look.height * 0.2)) / BOX_HEIGHT;
  const width = BOX_WIDTH * scale;

  // She stops what she was doing to walk somewhere or to react to an action.
  const activity = useIdleActivity(room, !walking && !reacting);

  return (
    <g
      className="sl-char"
      data-walking={walking}
      data-reacting={reacting}
      data-doing={activity?.id}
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
      {/* The idle sits outside the figure so it does not fight the breathing,
          the walk bob or the reaction, each of which owns its own element. */}
      <g className={walking || reacting ? undefined : SETTLE[room ?? ""]}>
        <Figure env={env} bearing={bearing} look={look} activity={activity} />
      </g>
    </g>
  );
}
