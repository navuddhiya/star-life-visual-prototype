/**
 * Something on the wall.
 *
 * The back wall is a large flat plane and every room had a bare stretch of it.
 * A default piece per environment fills that, and a player who uploads their
 * own gets theirs in the same frame.
 *
 * The defaults are compositions rather than pictures — three bands and a motif
 * in the environment's own palette, from `STAR_LIFE_ENVIRONMENT_COLORS.md`.
 * Deliberately abstract, and deliberately not the same drawing as the view
 * through the window: two framed landscapes on one wall reads as a mistake.
 */

import type { EnvironmentTokens } from "./environments";
import { BACK, frameAt, type Rect } from "./perspective";

/**
 * Where art hangs in each room, in grid coordinates on the back wall.
 *
 * Chosen against the projected furniture rather than the flat grid: these are
 * the stretches of wall that are still empty once everything else is standing
 * in the room.
 */
export const ART_SLOTS: Record<string, Rect> = {
  // Between the window and the shelves. `wallart.test.ts` checks all three of
  // these against the projected furniture, which is how the first attempt at
  // this one was caught hanging behind the Hobby shelves.
  hobby: { x: 350, y: 210, width: 200, height: 160 },
  kitchen: { x: 1290, y: 200, width: 200, height: 160 },
  bedroom: { x: 700, y: 205, width: 235, height: 180 },
};

/** The slot, projected onto the back wall where it hangs. */
export function artFrame(room: string): Rect | null {
  const slot = ART_SLOTS[room];
  if (!slot) return null;
  const back = frameAt(0);
  const wallHeight = BACK.floorY - BACK.ceilY;
  return {
    x: back.x0 + slot.x * back.scale,
    // Measured down the wall rather than up from the floor: a picture hangs
    // from the ceiling line, and is not standing on anything.
    y: BACK.ceilY + (slot.y / 734) * wallHeight,
    width: slot.width * back.scale,
    height: (slot.height / 734) * wallHeight,
  };
}

/** The default piece for an environment: bands, a horizon, and one shape. */
function DefaultArt({ env, box }: { env: EnvironmentTokens; box: Rect }) {
  const { x, y, width: w, height: h } = box;

  switch (env.id) {
    // Caves: layered dark, one warm break. Firelight in a deep place.
    case "caves":
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.landNight} />
          <rect x={x} y={y + h * 0.58} width={w} height={h * 0.42} fill={env.woodShade} />
          <circle cx={x + w * 0.5} cy={y + h * 0.44} r={h * 0.16} fill={env.metal} />
        </g>
      );

    // Markets: stacked colour blocks, like awnings seen end-on.
    case "markets":
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.wallLower} />
          {[0.12, 0.34, 0.56, 0.78].map((t, index) => (
            <rect
              key={t}
              x={x + w * 0.1}
              y={y + h * t}
              width={w * 0.8}
              height={h * 0.14}
              fill={[env.pop, env.fabric, env.detailDay, env.metal][index]}
            />
          ))}
        </g>
      );

    // Kitchens: a single growing thing, which is what the environment is for.
    case "kitchens":
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.skyDay} />
          <rect x={x} y={y + h * 0.72} width={w} height={h * 0.28} fill={env.landDay} />
          <path
            d={`M${x + w * 0.5} ${y + h * 0.74} L${x + w * 0.5} ${y + h * 0.3}`}
            stroke={env.fabricShade}
            strokeWidth={h * 0.045}
          />
          <ellipse cx={x + w * 0.38} cy={y + h * 0.42} rx={w * 0.14} ry={h * 0.09} fill={env.fabric} />
          <ellipse cx={x + w * 0.63} cy={y + h * 0.35} rx={w * 0.14} ry={h * 0.09} fill={env.fabric} />
          <circle cx={x + w * 0.5} cy={y + h * 0.26} r={h * 0.07} fill={env.pop} />
        </g>
      );

    // Mountains: three peaks, cool, plenty of sky.
    case "mountains":
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.skyDay} />
          <path d={`M${x} ${y + h} L${x + w * 0.34} ${y + h * 0.3} L${x + w * 0.66} ${y + h} Z`} fill={env.landDay} />
          <path d={`M${x + w * 0.42} ${y + h} L${x + w * 0.74} ${y + h * 0.44} L${x + w} ${y + h} Z`} fill={env.woodShade} />
          <path d={`M${x + w * 0.26} ${y + h * 0.44} L${x + w * 0.34} ${y + h * 0.3} L${x + w * 0.42} ${y + h * 0.44} Z`} fill={env.detailDay} />
        </g>
      );

    // Valleys: a river through fields, seen from above.
    case "valleys":
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.landDay} />
          <rect x={x} y={y} width={w} height={h * 0.3} fill={env.skyDay} />
          <path
            d={`M${x + w * 0.2} ${y + h} q ${w * 0.16} ${-h * 0.34} 0 ${-h * 0.68} q ${-w * 0.14} ${-h * 0.2} ${w * 0.1} ${-h * 0.02}`}
            fill="none"
            stroke={env.detailDay}
            strokeWidth={h * 0.07}
          />
          <circle cx={x + w * 0.76} cy={y + h * 0.18} r={h * 0.08} fill={env.pop} />
        </g>
      );

    // Shores: horizon, water, one sail.
    default:
      return (
        <g stroke="none">
          <rect x={x} y={y} width={w} height={h} fill={env.skyDay} />
          <rect x={x} y={y + h * 0.52} width={w} height={h * 0.48} fill={env.fabric} />
          <path d={`M${x + w * 0.56} ${y + h * 0.5} L${x + w * 0.56} ${y + h * 0.2} L${x + w * 0.74} ${y + h * 0.5} Z`} fill={env.detailDay} />
          <rect x={x} y={y + h * 0.68} width={w} height={h * 0.03} fill={env.pop} opacity="0.7" />
        </g>
      );
  }
}

export function WallArt({
  room,
  env,
  custom,
}: {
  room: string;
  env: EnvironmentTokens;
  /** A data URI the player supplied, if any. */
  custom?: string;
}) {
  const box = artFrame(room);
  if (!box) return null;

  const inset = Math.min(box.width, box.height) * 0.07;
  const inner: Rect = {
    x: box.x + inset,
    y: box.y + inset,
    width: box.width - inset * 2,
    height: box.height - inset * 2,
  };
  const clip = `sl-art-${room}`;

  return (
    <g>
      {/* Mount and frame first, so the picture sits inside them. */}
      <rect x={box.x} y={box.y} width={box.width} height={box.height} fill={env.wood} />
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill="none"
        stroke={env.line}
        strokeWidth={4}
      />

      <clipPath id={clip}>
        <rect x={inner.x} y={inner.y} width={inner.width} height={inner.height} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {custom ? (
          // Cover rather than stretch: someone's photograph should not be
          // squashed to the shape of a frame it never knew about.
          <image
            href={custom}
            x={inner.x}
            y={inner.y}
            width={inner.width}
            height={inner.height}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <DefaultArt env={env} box={inner} />
        )}
      </g>

      <rect
        x={inner.x}
        y={inner.y}
        width={inner.width}
        height={inner.height}
        fill="none"
        stroke={env.line}
        strokeWidth={2.5}
        opacity="0.55"
      />
    </g>
  );
}
