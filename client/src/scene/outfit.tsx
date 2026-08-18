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

/** Waist, hem and shoulder lines in the character's 100×240 box. */
const SHOULDER = 72;
const WAIST = 138;
const KNEE = 186;
const ANKLE = 231;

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

/** A skirt, or the flare of a dress. */
function Skirt({ hip, from, to, fill }: { hip: number; from: number; to: number; fill: string }) {
  return <path d={`M${50 - hip * 0.72} ${from} L${50 + hip * 0.72} ${from} L${50 + hip} ${to} L${50 - hip} ${to} Z`} fill={fill} />;
}

/** Two legs of a trouser, with a gap between them. */
function Trousers({ hip, from, to, fill, line, ink }: { hip: number; from: number; to: number; fill: string; line: string; ink: number }) {
  const legWidth = hip * 0.78;
  return (
    <g>
      <path d={`M${50 - hip * 0.78} ${from} L${50 - 1.5} ${from} L${50 - 1.5} ${to} L${50 - legWidth} ${to} Z`} fill={fill} />
      <path d={`M${50 + 1.5} ${from} L${50 + hip * 0.78} ${from} L${50 + legWidth} ${to} L${50 + 1.5} ${to} Z`} fill={shade(fill, 0.14)} />
      <line x1={50} y1={from} x2={50} y2={to} stroke={line} strokeWidth={ink * 0.7} />
    </g>
  );
}

export function Outfit({ presentation, cut, torsoHalf, hipHalf, main, accent, line, ink }: OutfitProps) {
  const shoulder = torsoHalf * SHOULDER_RATIO[presentation];
  const hip = hipHalf * HIP_RATIO[presentation];
  const dark = shade(main, 0.2);

  // Feminine cuts fall to a hem; the others wear trousers unless the cut is
  // explicitly a robe. This is the one place presentation changes a garment
  // rather than only its proportions.
  const wearsSkirt = presentation === "feminine" && cut !== "structured";
  const hemFrom = presentation === "feminine" ? WAIST + 4 : WAIST + 2;
  const hemTo = cut === "flowing" ? ANKLE - 4 : KNEE;

  return (
    <g stroke={line} strokeWidth={ink} strokeLinejoin="round">
      {/* Bottom half. */}
      {wearsSkirt ? (
        <Skirt hip={hip} from={hemFrom} to={hemTo} fill={main} />
      ) : (
        <Trousers hip={hip} from={hemFrom} to={cut === "flowing" ? ANKLE - 6 : ANKLE - 12} fill={main} line={line} ink={ink} />
      )}

      {/* Top half: a torso block shaped by the cut. */}
      {cut === "flowing" ? (
        // Draped: no waist, the whole thing falls from the shoulder.
        <path
          d={`M${50 - shoulder} ${SHOULDER} q${shoulder * 0.3} -7 ${shoulder} -7 q${shoulder * 0.7} 0 ${shoulder} 7 L${50 + shoulder * 1.15} ${WAIST + 10} L${50 - shoulder * 1.15} ${WAIST + 10} Z`}
          fill={accent}
        />
      ) : (
        <path
          d={`M${50 - shoulder} ${SHOULDER + 2} q${shoulder} -8 ${shoulder * 2} 0 L${50 + torsoHalf} ${WAIST + 4} L${50 - torsoHalf} ${WAIST + 4} Z`}
          fill={accent}
        />
      )}

      {cut === "structured" && (
        // A collar and a belt: the detail air wants.
        <g>
          <path d={`M${50 - shoulder * 0.55} ${SHOULDER + 1} L50 ${SHOULDER + 15} L${50 + shoulder * 0.55} ${SHOULDER + 1}`} fill={dark} />
          <rect x={50 - torsoHalf - 1} y={WAIST - 8} width={torsoHalf * 2 + 2} height={9} fill={dark} />
        </g>
      )}

      {cut === "layered" && (
        // A coat, open, over whatever is underneath.
        <g>
          <path
            d={`M${50 - shoulder - 2} ${SHOULDER + 1} q${shoulder * 0.4} -8 ${shoulder * 0.55} -6 L${50 - torsoHalf * 0.4} ${WAIST + 26} L${50 - hip * 0.72} ${WAIST + 26} L${50 - shoulder - 3} ${WAIST + 10} Z`}
            fill={main}
          />
          <path
            d={`M${50 + shoulder + 2} ${SHOULDER + 1} q${-shoulder * 0.4} -8 ${-shoulder * 0.55} -6 L${50 + torsoHalf * 0.4} ${WAIST + 26} L${50 + hip * 0.72} ${WAIST + 26} L${50 + shoulder + 3} ${WAIST + 10} Z`}
            fill={shade(main, 0.12)}
          />
        </g>
      )}

      {cut === "simple" && (
        // One clean line and nothing else, which is the whole point of it.
        <line x1={50 - torsoHalf * 0.5} y1={SHOULDER + 16} x2={50 + torsoHalf * 0.5} y2={SHOULDER + 16} stroke={dark} strokeWidth={ink * 1.6} />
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
