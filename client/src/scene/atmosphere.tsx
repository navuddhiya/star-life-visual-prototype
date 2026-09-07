/**
 * The two things that stop a room reading as a painted box.
 *
 * The scene was geometrically correct and completely still: five flat planes,
 * a line of furniture, and nothing between the viewer and the wall. Correct is
 * not the same as inhabited, and what was missing was air.
 *
 * Both of these are deliberately quiet. BRAND.md rules out gradients and caps
 * the palette, and asks for "texture over gradient" by name — which is exactly
 * the licence a plain painted wall needed. Neither adds a colour: the pattern
 * and the specks are both the room's own accent pulled most of the way back
 * towards its wall.
 */

import type { EnvironmentTokens } from "./environments";

/**
 * A quiet motif on the back wall.
 *
 * A tiny four-pointed star, repeated on an offset grid — the pattern a
 * cheap-and-cheerful wallpaper would have, which is the register the room
 * wants. Drawn as one path rather than as a `<pattern>` because the wall is a
 * projected quadrilateral and a tiled pattern would not follow the perspective;
 * placing the marks by hand along the wall's own coordinates does.
 */
export function WallPattern({
  x0,
  x1,
  top,
  bottom,
  env,
}: {
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  env: EnvironmentTokens;
}) {
  const columns = 9;
  const rows = 5;
  const stepX = (x1 - x0) / columns;
  const stepY = (bottom - top) / rows;
  const size = Math.min(stepX, stepY) * 0.14;

  const marks: string[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      // Offset every other row, so it reads as a pattern rather than a grid.
      const cx = x0 + stepX * (column + (row % 2 === 0 ? 0.5 : 1));
      const cy = top + stepY * (row + 0.5);
      if (cx > x1 - stepX * 0.2) continue;
      // A four-pointed star: two long axes pinched at the middle.
      marks.push(
        `M${cx} ${cy - size} Q${cx + size * 0.22} ${cy - size * 0.22} ${cx + size} ${cy} ` +
          `Q${cx + size * 0.22} ${cy + size * 0.22} ${cx} ${cy + size} ` +
          `Q${cx - size * 0.22} ${cy + size * 0.22} ${cx - size} ${cy} ` +
          `Q${cx - size * 0.22} ${cy - size * 0.22} ${cx} ${cy - size} Z`,
      );
    }
  }

  return <path d={marks.join(" ")} fill={env.motif} opacity="0.5" aria-hidden="true" />;
}

/**
 * Specks of light, drifting.
 *
 * Slow enough to be noticed only once, which is the point — a room where
 * nothing at all moves reads as a screenshot of a room. The timings are prime-ish
 * and unequal so they never fall into step with each other or with her
 * breathing.
 */
const MOTES = [
  { x: 0.17, y: 0.34, r: 3.4, seconds: 13, delay: 0 },
  { x: 0.31, y: 0.62, r: 2.2, seconds: 17, delay: 2.6 },
  { x: 0.46, y: 0.22, r: 2.8, seconds: 11, delay: 5.1 },
  { x: 0.63, y: 0.48, r: 3.8, seconds: 19, delay: 1.4 },
  { x: 0.78, y: 0.28, r: 2.4, seconds: 15, delay: 7.2 },
  { x: 0.88, y: 0.58, r: 3.0, seconds: 12, delay: 3.9 },
];

export function Motes({
  width,
  height,
  env,
}: {
  width: number;
  height: number;
  env: EnvironmentTokens;
}) {
  return (
    <g className="sl-motes" fill={env.mote} aria-hidden="true">
      {MOTES.map((mote) => (
        <circle
          key={`${mote.x}-${mote.y}`}
          cx={width * mote.x}
          cy={height * mote.y}
          r={mote.r}
          style={{ animationDuration: `${mote.seconds}s`, animationDelay: `${mote.delay}s` }}
        />
      ))}
    </g>
  );
}
