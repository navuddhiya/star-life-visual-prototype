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

import type { Appearance } from "../domain/appearance";
import type { Bearing } from "../domain/bearing";
import type { EnvironmentTokens } from "./environments";
import { eyeAt, hairAt, lift, outfitAt, shade, skinAt } from "./palette";
import {
  BOX_HEIGHT,
  BOX_WIDTH,
  capPath,
  figureGeometry,
  frontPath,
  hairShape,
  headSize,
  locksPath,
  partingPath,
  tailPath,
  tiePath,
} from "./figure";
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
 * The hair behind the head, at whatever length and texture she has.
 *
 * Length runs the mass down her back; texture changes its edge — straight
 * falls, wavy scallops, curly bunches. Drawn as one path per texture rather
 * than one path with parameters, because the three are different shapes and a
 * single interpolated outline reads as none of them.
 */
function BackHair({ look, colour }: { look: Appearance; colour: string }) {
  return (
    <g fill={colour} stroke="none">
      {/* A tie-back sits behind the head and is the whole silhouette of the
          styles that have one. */}
      <path d={tiePath(look)} />
      <path d={hairShape(look).d} />
    </g>
  );
}

/**
 * The strands that come over the shoulder.
 *
 * Drawn after the clothes, unlike the mass behind her — hair entirely behind
 * the body reads as a wig on a stand. How much comes forward is a property of
 * the haircut, which is the bug this replaces: these used to read a length
 * slider and never asked what the hair was doing, so a bun grew shoulder locks
 * as the slider went up.
 */
function FrontLocks({ look, colour, shoulder }: { look: Appearance; colour: string; shoulder: number }) {
  return (
    <g fill={colour} stroke="none">
      <path d={locksPath(look, shoulder)} />
      {/* A tail or a plait comes over the shoulder for the same reason. Down
          her back it was drawn every frame and never once visible. */}
      <path d={tailPath(look, shoulder)} />
    </g>
  );
}

function Figure({
  env,
  bearing,
  look,
}: {
  env: EnvironmentTokens;
  bearing: Bearing;
  look: Appearance;
}) {
  // Posture. A few pixels of drop and a degree of lean is enough — at this
  // size, more reads as injured rather than tired.
  const drop = bearing.slump * 7;
  const lean = bearing.slump * 2.4;

  const SKIN = skinAt(look.skinTone);
  const SKIN_SHADE = shade(SKIN);
  const HAIR = hairAt(look.hairColour);
  const HAIR_LIFT = lift(HAIR);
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

  // Measured in `figure.ts` with everything else the hair has to fit around,
  // so the cap and the mass behind cannot drift out of agreement with the head
  // they are sitting on.
  const { rx: headRx, ry: headRy } = headSize(look);
  const chin = 40 + headRy;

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
        <BackHair look={look} colour={HAIR} />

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

        {/* Arms, resting against the sides of whatever shoulders she has. */}
        <rect x={50 - shoulder - limb + 1} y={80} width={limb} height={56} rx={limb / 2} fill={SKIN_SHADE} />
        <rect x={50 + shoulder - 1} y={80} width={limb} height={56} rx={limb / 2} fill={SKIN} />

        {/* Over the shoulders, in front of the clothes. */}
        <FrontLocks look={look} colour={HAIR} shoulder={shoulder} />

        {/* Neck and head. */}
        <rect x={45} y={chin - 18} width={10} height={20} fill={SKIN_SHADE} />

        {/* Face, then the fringe over it. */}
        <ellipse cx={50} cy={40} rx={headRx} ry={headRy} fill={SKIN} />
        <ellipse cx={50} cy={40} rx={headRx} ry={headRy} fill="none" stroke={LINE} strokeWidth={INK} />

        {/* Cap, then front, then the parting over both. The cap covers the
            skull, which nothing did before — every figure had a band of bare
            scalp between the top of the head and the top of the fringe. The
            parting is drawn rather than implied by the shape of the fringe,
            which is why partings never showed. */}
        <path d={capPath(look)} fill={HAIR} />
        <path d={frontPath(look)} fill={HAIR} />
        <path d={partingPath(look)} fill={HAIR_LIFT} />
        <path
          d={`M${50 - headRx - 2} ${40 - headRy * 0.42} q-4 22 -1 34 q4 -16 6 -30 Z`}
          className="sl-char-hair"
          fill={HAIR_LIFT}
        />
        <path
          d={`M${50 + headRx + 2} ${40 - headRy * 0.42} q4 22 1 34 q-4 -16 -6 -30 Z`}
          className="sl-char-hair sl-char-hair-b"
          fill={HAIR_LIFT}
        />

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
 * What she does with herself while nothing is happening.
 *
 * One per room, because standing identically in three different places is
 * what makes a character read as a sprite rather than as someone who lives
 * there. All of it is small and slow and none of it rewards anything — the
 * Hobby room gets a shift of weight, the Kitchen a lean as though something
 * is on, the Bedroom the slow sway of being nearly ready for bed.
 *
 * Named per room so the stylesheet holds the timings, and all of it stops
 * under `prefers-reduced-motion` with everything else.
 */
const IDLE: Record<string, string> = {
  hobby: "sl-idle-shift",
  kitchen: "sl-idle-lean",
  bedroom: "sl-idle-sway",
};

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
      {/* The idle sits outside the figure so it does not fight the breathing,
          the walk bob or the reaction, each of which owns its own element. */}
      <g className={walking || reacting ? undefined : IDLE[room ?? ""]}>
        <Figure env={env} bearing={bearing} look={look} />
      </g>
    </g>
  );
}
