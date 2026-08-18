/**
 * How the Bedroom is kept.
 *
 * `deriveNeatness` has been in the domain the whole time, with its own tests
 * and its own authored column in the Bedroom CSV, and nothing has ever drawn
 * it. This draws it.
 *
 * It reads from the chart, not from play — FR-14 — so it is a portrait rather
 * than a verdict. A cluttered room is not a room you have failed to look
 * after; it is what someone with those placements actually lives in, and the
 * app should not moralise about it. Nothing here changes station geometry or
 * what you can do, which the spec also requires.
 */

import type { NeatnessBand } from "../domain/neatness";
import type { EnvironmentTokens } from "./environments";
import { frameAt } from "./perspective";

/** Deterministic scatter, so the room does not reshuffle on every render. */
function noise(seed: number): number {
  const x = Math.sin(seed * 91.7) * 47521.31;
  return x - Math.floor(x);
}

export function Clutter({ band, env }: { band: NeatnessBand; env: EnvironmentTokens }) {
  if (band === "lived_in") return null;

  // Laid on the floor plane at a mid depth, so the pieces sit among the
  // furniture rather than in front of it or against the wall.
  const near = frameAt(0.46);
  const far = frameAt(0.2);
  const span = (t: number, f: number) => {
    const frame = t === 0 ? far : near;
    return frame.x0 + (frame.x1 - frame.x0) * f;
  };

  if (band === "organized") {
    return (
      <g stroke={env.line} strokeWidth={3} strokeLinejoin="round" opacity="0.9">
        {/* A folded pile and a pair of shoes, squared to the room. Order shows
            as alignment, not as emptiness — an empty room reads as unfinished
            art rather than as a tidy person. */}
        <g>
          <rect x={span(0, 0.3)} y={far.floorY - 26} width={74} height={13} rx={3} fill={env.fabric} />
          <rect x={span(0, 0.3)} y={far.floorY - 14} width={74} height={13} rx={3} fill={env.fabricShade} />
          <rect x={span(0, 0.3)} y={far.floorY - 2} width={74} height={13} rx={3} fill={env.fabric} />
        </g>
        <g fill={env.woodShade}>
          <rect x={span(1, 0.72)} y={near.floorY - 15} width={34} height={15} rx={5} />
          <rect x={span(1, 0.72) + 40} y={near.floorY - 15} width={34} height={15} rx={5} />
        </g>
      </g>
    );
  }

  // Cluttered: things where they were put down rather than where they live.
  const dropped = [0.16, 0.34, 0.58, 0.79];

  return (
    <g stroke={env.line} strokeWidth={3} strokeLinejoin="round" opacity="0.92">
      {dropped.map((f, index) => {
        const x = span(index % 2, f);
        const y = (index % 2 === 0 ? far.floorY : near.floorY) - 12;
        const tilt = (noise(index) - 0.5) * 26;
        return (
          <g key={f} transform={`rotate(${tilt.toFixed(1)} ${x + 20} ${y})`}>
            {index % 2 === 0 ? (
              // A book, face down and left open.
              <>
                <path d={`M${x} ${y} l 46 0 l -6 13 l -46 0 Z`} fill="#F2EDE4" />
                <path d={`M${x + 23} ${y} l 0 13`} />
              </>
            ) : (
              // A jumper, where it landed.
              <path
                d={`M${x} ${y + 8} q 10 -14 26 -8 q 16 -7 24 8 q -8 9 -25 7 q -17 2 -25 -7 Z`}
                fill={index === 1 ? env.fabric : env.pop}
              />
            )}
          </g>
        );
      })}

      {/* A mug that did not make it back to the kitchen. */}
      <g>
        <rect x={span(1, 0.46)} y={near.floorY - 22} width={22} height={22} rx={3} fill={env.metal} />
        <path d={`M${span(1, 0.46) + 22} ${near.floorY - 17} q 9 5 0 11`} fill="none" />
      </g>
    </g>
  );
}
