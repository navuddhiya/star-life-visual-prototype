/**
 * What she is wearing.
 *
 * Four cuts, which are Venus's four elements wearing clothes: fire takes the
 * striking uncomplicated thing, earth wants weight and layers, air wants
 * structure and detail, water wants something that moves. Venus picks which one
 * you start in; all four are always available at the mirror.
 *
 * Each cut is drawn for each of the three presentations, because a wrap dress
 * and a wrapped tunic are the same idea and not the same garment. Built from
 * shared pieces rather than twelve separate drawings — a top, a bottom, and an
 * optional layer over them — so a change to how a sleeve works lands once.
 *
 * Everything is expressed against the torso and hip widths the figure hands
 * down, so a solid build and a slight one wear the same clothes correctly.
 */

import type { OutfitCut, Presentation } from "../domain/appearance";
import { shade } from "./palette";

export interface OutfitProps {
  presentation: Presentation;
  cut: OutfitCut;
  /** Half-widths of the body underneath, in the character's local box. */
  torsoHalf: number;
  hipHalf: number;
  main: string;
  accent: string;
  line: string;
  ink: number;
}

/** Lines down the body, in the character's 100×240 box. */
const SHOULDER = 72;
const CHEST = 104;
const WAIST = 138;
const HIP = 158;
const THIGH = 172;
const KNEE = 188;
const CALF = 208;
const ANKLE = 226;

type Bottom = "skirt" | "trousers" | "wide";
type Layer = "none" | "coat" | "collar" | "drape" | "robe";

interface Garment {
  bottom: Bottom;
  /** Where the bottom ends. */
  hem: number;
  /** Where the top ends. A top reaching the hem is a dress. */
  top: number;
  layer: Layer;
}

/**
 * Twelve garments, not four garments and a ratio.
 *
 * The presentations used to differ only in the width of a shoulder against a
 * hip: neutral and masculine wore exactly the same clothes as each other, and
 * feminine wore the same clothes with a skirt on three of the four cuts. The
 * cut chose the trimming and nothing else.
 *
 * Each presentation now answers each cut in its own terms. Feminine reads
 * through the hem, neutral through length and looseness — tunics, wide legs,
 * nothing marking a waist — and masculine through a shorter top over a
 * narrower leg.
 */
const WARDROBE: Record<Presentation, Record<OutfitCut, Garment>> = {
  feminine: {
    // One clean line from shoulder to hem: a shift.
    simple: { bottom: "skirt", hem: KNEE, top: KNEE, layer: "none" },
    layered: { bottom: "skirt", hem: KNEE, top: WAIST, layer: "coat" },
    structured: { bottom: "trousers", hem: ANKLE, top: WAIST, layer: "collar" },
    flowing: { bottom: "skirt", hem: ANKLE, top: ANKLE, layer: "drape" },
  },
  neutral: {
    simple: { bottom: "trousers", hem: ANKLE, top: HIP, layer: "none" },
    // A long tunic over a wide leg, with no waist anywhere in it.
    layered: { bottom: "wide", hem: ANKLE, top: THIGH, layer: "none" },
    structured: { bottom: "trousers", hem: CALF, top: WAIST, layer: "collar" },
    flowing: { bottom: "wide", hem: ANKLE, top: THIGH, layer: "robe" },
  },
  masculine: {
    simple: { bottom: "trousers", hem: ANKLE, top: WAIST, layer: "none" },
    layered: { bottom: "trousers", hem: ANKLE, top: WAIST, layer: "coat" },
    structured: { bottom: "trousers", hem: CALF, top: WAIST, layer: "collar" },
    flowing: { bottom: "wide", hem: ANKLE, top: THIGH, layer: "robe" },
  },
};

/** How wide the shoulders sit relative to the hips. */
const SHOULDER_RATIO: Record<Presentation, number> = {
  feminine: 0.94,
  neutral: 1.06,
  masculine: 1.2,
};

const HIP_RATIO: Record<Presentation, number> = {
  feminine: 1.1,
  neutral: 0.94,
  masculine: 0.82,
};

/** What a given presentation wears for a given cut. Exported so it can be
    checked that no two of the twelve are the same garment. */
export function garmentFor(presentation: Presentation, cut: OutfitCut): Garment {
  return WARDROBE[presentation][cut];
}

/** A skirt, or the flare of a dress. */
function Skirt({ hip, from, to, fill }: { hip: number; from: number; to: number; fill: string }) {
  return (
    <path
      d={`M${50 - hip * 0.72} ${from} L${50 + hip * 0.72} ${from} L${50 + hip} ${to} L${50 - hip} ${to} Z`}
      fill={fill}
    />
  );
}

/**
 * Two legs, with a gap between them.
 *
 * `flare` is what separates a tailored leg from a wide one — the same garment
 * with its hem opened out, which is how they actually differ.
 */
function Legs({
  hip,
  from,
  to,
  flare,
  fill,
  line,
  ink,
}: {
  hip: number;
  from: number;
  to: number;
  flare: number;
  fill: string;
  line: string;
  ink: number;
}) {
  const top = hip * 0.78;
  const bottom = top * flare;
  return (
    <g>
      <path d={`M${50 - top} ${from} L${50 - 1.5} ${from} L${50 - 1.5} ${to} L${50 - bottom} ${to} Z`} fill={fill} />
      <path
        d={`M${50 + 1.5} ${from} L${50 + top} ${from} L${50 + bottom} ${to} L${50 + 1.5} ${to} Z`}
        fill={shade(fill, 0.14)}
      />
      <line x1={50} y1={from} x2={50} y2={to} stroke={line} strokeWidth={ink * 0.7} />
    </g>
  );
}

export function Outfit({ presentation, cut, torsoHalf, hipHalf, main, accent, line, ink }: OutfitProps) {
  const shoulder = torsoHalf * SHOULDER_RATIO[presentation];
  const hip = hipHalf * HIP_RATIO[presentation];
  const dark = shade(main, 0.2);
  const garment = WARDROBE[presentation][cut];

  // A top that reaches the hem is one garment, so the waist seam is not drawn
  // and both halves take the same colour.
  const isDress = garment.top >= garment.hem;
  const topFill = isDress ? main : accent;
  const waistTop = isDress ? SHOULDER : WAIST + 2;

  return (
    <g stroke={line} strokeWidth={ink} strokeLinejoin="round">
      {/* Bottom. */}
      {garment.bottom === "skirt" ? (
        <Skirt hip={hip} from={WAIST + 2} to={garment.hem} fill={main} />
      ) : (
        <Legs
          hip={hip}
          from={WAIST + 2}
          to={garment.hem}
          flare={garment.bottom === "wide" ? 1.32 : 0.86}
          fill={main}
          line={line}
          ink={ink}
        />
      )}

      {/* Top. A drape falls from the shoulder with no waist in it; everything
          else follows the torso down to wherever the garment ends. */}
      {garment.layer === "drape" ? (
        <path
          d={`M${50 - shoulder} ${SHOULDER} q${shoulder * 0.3} -7 ${shoulder} -7 q${shoulder * 0.7} 0 ${shoulder} 7 L${50 + hip * 0.9} ${garment.top} L${50 - hip * 0.9} ${garment.top} Z`}
          fill={topFill}
        />
      ) : (
        <path
          d={`M${50 - shoulder} ${SHOULDER + 2} q${shoulder} -8 ${shoulder * 2} 0 L${50 + (isDress ? hip * 0.78 : torsoHalf)} ${garment.top} L${50 - (isDress ? hip * 0.78 : torsoHalf)} ${garment.top} Z`}
          fill={topFill}
        />
      )}

      {garment.layer === "collar" && (
        <g>
          <path
            d={`M${50 - shoulder * 0.55} ${SHOULDER + 1} L50 ${SHOULDER + 15} L${50 + shoulder * 0.55} ${SHOULDER + 1}`}
            fill={dark}
          />
          <rect x={50 - torsoHalf - 1} y={WAIST - 8} width={torsoHalf * 2 + 2} height={9} fill={dark} />
        </g>
      )}

      {garment.layer === "coat" && (
        // Open, over whatever is underneath, hanging past the top's own hem.
        <g>
          <path
            d={`M${50 - shoulder - 2} ${SHOULDER + 1} q${shoulder * 0.4} -8 ${shoulder * 0.55} -6 L${50 - torsoHalf * 0.4} ${THIGH} L${50 - hip * 0.75} ${THIGH} L${50 - shoulder - 3} ${WAIST + 8} Z`}
            fill={main}
          />
          <path
            d={`M${50 + shoulder + 2} ${SHOULDER + 1} q${-shoulder * 0.4} -8 ${-shoulder * 0.55} -6 L${50 + torsoHalf * 0.4} ${THIGH} L${50 + hip * 0.75} ${THIGH} L${50 + shoulder + 3} ${WAIST + 8} Z`}
            fill={shade(main, 0.12)}
          />
        </g>
      )}

      {garment.layer === "robe" && (
        // Longer than a coat and closed at the shoulder: it hangs to the knee.
        <g>
          <path
            d={`M${50 - shoulder - 1} ${SHOULDER + 2} L${50 - torsoHalf * 0.32} ${SHOULDER + 12} L${50 - torsoHalf * 0.32} ${KNEE} L${50 - hip * 0.82} ${KNEE} L${50 - shoulder - 4} ${WAIST} Z`}
            fill={main}
          />
          <path
            d={`M${50 + shoulder + 1} ${SHOULDER + 2} L${50 + torsoHalf * 0.32} ${SHOULDER + 12} L${50 + torsoHalf * 0.32} ${KNEE} L${50 + hip * 0.82} ${KNEE} L${50 + shoulder + 4} ${WAIST} Z`}
            fill={shade(main, 0.12)}
          />
        </g>
      )}

      {garment.layer === "none" && (
        // One clean line and nothing else, which is the whole point of it.
        <line
          x1={50 - torsoHalf * 0.5}
          y1={CHEST}
          x2={50 + torsoHalf * 0.5}
          y2={CHEST}
          stroke={dark}
          strokeWidth={ink * 1.6}
        />
      )}

      {/* Where a separate top meets a separate bottom. */}
      {!isDress && (
        <line x1={50 - torsoHalf} y1={waistTop} x2={50 + torsoHalf} y2={waistTop} stroke={dark} strokeWidth={ink} />
      )}
    </g>
  );
}

/** The figure's own proportions, so the body under the clothes agrees. */
export function proportions(presentation: Presentation, torsoHalf: number, hipHalf: number) {
  return {
    shoulder: torsoHalf * SHOULDER_RATIO[presentation],
    hip: hipHalf * HIP_RATIO[presentation],
  };
}
