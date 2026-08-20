/**
 * Her, asleep.
 *
 * Not the standing figure turned on its side. A lying figure drawn by rotating
 * a standing one reads as a person who has fallen over — the proportions that
 * make a standing character work (a head a quarter of the body, feet planted)
 * are the ones that make a lying one look wrong. What a person asleep in a bed
 * actually looks like from the foot of it is a head on a pillow, a shape under
 * a duvet, and nothing else.
 *
 * So this is its own small drawing, placed on the bed rather than in the room.
 * It keeps her hair and her colouring, because it is still her.
 */

import type { Appearance } from "../domain/appearance";
import { headSize } from "./figure";
import { hairArt } from "./haircuts";
import { hairAt, shade, skinAt } from "./palette";
import type { EnvironmentTokens } from "./environments";

const LINE = "#2A1F19";

export interface SleepingProps {
  /** The bed's projected box. */
  rect: { x: number; y: number; width: number; height: number };
  env: EnvironmentTokens;
  look: Appearance;
}

export function Sleeping({ rect, env, look }: SleepingProps) {
  const { x, y, width: w, height: h } = rect;

  const SKIN = skinAt(look.skinTone);
  const HAIR = hairAt(look.hairColour);
  const HAIR_DARK = shade(HAIR, 0.26);

  // Her head, drawn small and in the bed's own coordinates. The face is turned
  // away into the pillow, so there is no expression to get wrong.
  const headR = h * 0.13;
  const cx = x + w * 0.28;
  const cy = y + h * 0.3;

  // The hair, scaled from the same catalogue the standing figure uses, so a
  // change of cut is visible here too rather than resetting her to a default.
  const { rx } = headSize(look);
  const art = hairArt(look, 18);
  const hairScale = (headR * 2.1) / (rx * 2);

  return (
    <g stroke={LINE} strokeWidth={h * 0.022} strokeLinejoin="round">
      {/* The mass of hair spread on the pillow, behind everything. */}
      <g
        transform={`translate(${cx} ${cy}) scale(${hairScale}) rotate(-90) translate(-50 -40)`}
        fill={HAIR_DARK}
      >
        <path d={art.back} />
      </g>

      {/* Head, turned away. */}
      <circle cx={cx} cy={cy} r={headR} fill={SKIN} />
      {/* What is on the near side of the head is the back of it. */}
      <g transform={`translate(${cx} ${cy}) scale(${hairScale}) rotate(-90) translate(-50 -40)`} fill={HAIR}>
        <path d={art.front} />
      </g>

      {/* The duvet, drawn over her and up to the shoulder. It follows the bed's
          own box, so it lands on the mattress at any depth in the room. */}
      <path
        d={
          `M${x + w * 0.36} ${cy + headR * 0.55} ` +
          `C${x + w * 0.5} ${y + h * 0.16} ${x + w * 0.78} ${y + h * 0.2} ${x + w * 0.92} ${y + h * 0.33} ` +
          `L${x + w * 0.92} ${y + h * 0.62} ` +
          `L${x + w * 0.34} ${y + h * 0.62} Z`
        }
        fill={env.fabric}
      />
      {/* A fold, so the cover reads as cloth rather than as a wedge. */}
      <path
        d={`M${x + w * 0.4} ${y + h * 0.44} C${x + w * 0.58} ${y + h * 0.36} ${x + w * 0.76} ${y + h * 0.4} ${x + w * 0.9} ${y + h * 0.46}`}
        fill="none"
        stroke={env.fabricShade}
        strokeWidth={h * 0.018}
      />
    </g>
  );
}

/**
 * The three letters, rising.
 *
 * Kept apart from the figure so the animation is on something with nothing
 * else to do, and so it can be dropped under `prefers-reduced-motion` without
 * taking the sleeping figure with it.
 */
export function SleepMarks({ rect }: { rect: SleepingProps["rect"] }) {
  const { x, y, width: w, height: h } = rect;
  const marks = [
    { dx: 0.3, dy: -0.06, size: 0.13, delay: 0 },
    { dx: 0.38, dy: -0.2, size: 0.17, delay: 1.1 },
    { dx: 0.48, dy: -0.36, size: 0.22, delay: 2.2 },
  ];

  return (
    <g className="sl-zzz" aria-hidden="true">
      {marks.map((mark) => (
        <text
          key={mark.delay}
          x={x + w * mark.dx}
          y={y + h * mark.dy}
          fill="var(--ochre)"
          fontFamily="var(--font-display)"
          fontSize={h * mark.size}
          fontWeight={600}
          stroke="none"
          style={{ animationDelay: `${mark.delay}s` }}
        >
          z
        </text>
      ))}
    </g>
  );
}
