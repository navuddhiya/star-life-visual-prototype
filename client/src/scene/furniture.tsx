/**
 * Furniture, drawn as flat vector shapes.
 *
 * Anime line work over cel fills: one lit face, one shade face, one dark
 * outline, no gradients anywhere. Each piece is handed the grid rectangle it
 * must fill and draws inside it, so geometry stays locked to
 * `STAR_LIFE_COMPLETE-LayoutGrid.csv` and real art can replace any single
 * piece later without moving a hotspot.
 *
 * Every animated element is small and ambient, per the product owner: curtains
 * breathe, steam rises, a lamp flickers. Nothing moves to reward you, and all
 * of it stops under `prefers-reduced-motion`.
 */

import type { ReactElement } from "react";

import type { EnvironmentTokens } from "./environments";
import { projectY, worldTransform } from "./perspective";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PieceProps {
  rect: Rect;
  env: EnvironmentTokens;
  isNight: boolean;
  /** Some labels appear in more than one room and should not look the same:
      the grid calls both an armchair and a dining chair "Chair". */
  room: string;
}

/** Outline weight in design pixels — anime line work reads at this scale. */
const STROKE = 4;

/**
 * A round-topped opening: straight sides, a semicircle on top.
 *
 * The arch is doing most of the work in the whimsy pass. A square hole in a
 * wall is a building; a round-topped one is a cottage, and the difference costs
 * one path. Falls back to a plain rectangle when the opening is wider than it
 * is tall — a squashed arch reads as a mistake, and the Kitchen's window is
 * short because the worktop cuts it off.
 */
export function archPath(x: number, y: number, w: number, h: number): string {
  const r = w / 2;
  if (h <= r * 1.15) return `M${x} ${y} h${w} v${h} h${-w} Z`;
  return `M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z`;
}

/**
 * A leg that tapers, which is the difference between furniture and a diagram.
 *
 * Straight rectangles read as construction. Everything in a picture book stands
 * on something that narrows towards the floor and turns a corner rather than
 * meeting one.
 */
export function legPath(x: number, y: number, w: number, h: number, taper = 0.42): string {
  const inset = (w * (1 - taper)) / 2;
  return (
    `M${x} ${y} h${w} ` +
    `C${x + w} ${y + h * 0.55} ${x + w - inset} ${y + h * 0.7} ${x + w - inset} ${y + h} ` +
    `h${-(w - inset * 2)} ` +
    `C${x + inset} ${y + h * 0.7} ${x} ${y + h * 0.55} ${x} ${y} Z`
  );
}

/**
 * Where the journal lies on the desk, as fractions of the desk's rectangle.
 *
 * Stated here because the scene needs to put a tap target over it: the journal
 * on the desk is how you open the journal, and an object that acts as a button
 * has to be one. The drawing's own detail sits inside this box.
 */
export const DESK_JOURNAL = { fx: 0.07, fy: 0.28, fw: 0.32, fh: 0.13 };

/**
 * The screen on the desk, as a fraction of the desk's own box.
 *
 * Same arrangement as the journal beside it: the drawing owns where the object
 * is and the tap target is derived from that, so the two cannot drift apart.
 */
export const DESK_PC = { fx: 0.58, fy: 0.135, fw: 0.24, fh: 0.185 };

/**
 * Lamps here are fixtures, not light sources.
 *
 * Each one showed its shade lit and cast a pool on the room, and the pools were
 * wrong twice over: drawn inside the furniture they sat under the night wash
 * and were dimmed by the darkness they existed to push back, and lifted above
 * it they read as bright discs painted on the floor. A room with the lights on
 * does not look like that. It looks evenly warm, with the dark outside the
 * window — which is what the night wash does now, on its own.
 *
 * So a shade comes on and that is all. The room's brightness is the room's
 * business.
 */

// ---------------------------------------------------------------------------
// Window: an aperture, with the exterior behind it and a curtain that breathes
// ---------------------------------------------------------------------------

/**
 * The world outside, drawn once across all three rooms.
 *
 * Every window used to draw its own copy of the view, so two windows in the
 * same home showed the same tree in the same place. The rooms are three
 * 1920-wide segments of one 5760-wide space, so the exterior is drawn once at
 * that width and each window is a viewport onto its own part of it. Walking
 * from the Hobby room to the Kitchen moves you along the same landscape.
 */
const WORLD_WIDTH = 5760;
const ROOM_INDEX: Record<string, number> = { hobby: 0, kitchen: 1, bedroom: 2 };

/**
 * The horizon, fixed in design pixels rather than derived from each aperture.
 *
 * It used to be a fraction of the window's own height, which was fine while
 * every window was the same size. The Kitchen window is now shorter — it has to
 * stop at the worktop — and a proportional horizon would have sat 120px higher
 * there, so the same landscape appeared to bend between rooms. One line for the
 * whole world keeps it continuous.
 */
const WORLD_HORIZON = 430;

/**
 * The exterior's vertical extent, in grid coordinates.
 *
 * The view used to be measured against whichever aperture was drawing it, so
 * a tree's height depended on the window it was seen through. It is a property
 * of the world, so it is stated once here and every window sees the same one.
 */
const WORLD_TOP = 180;
const WORLD_BOTTOM = 700;

/** Stable pseudo-random in [0, 1), so the world does not reshuffle on render. */
function noise(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * What each environment looks like outside, per
 * `STAR_LIFE_ENVIRONMENT_COLORS.md`. Drawn in world coordinates: x runs 0 to
 * 5760 across the whole home, y matches the design space so one horizon serves
 * every window.
 */
function WorldView({ horizon, top, bottom, env }: { horizon: number; top: number; bottom: number; env: EnvironmentTokens }) {
  const detail = env.detailDay;
  const land = env.landDay;
  const height = bottom - top;

  switch (env.id) {
    // A run of conifers along the whole home, with mist between the trunks.
    case "caves": {
      const trees = Array.from({ length: 26 }, (_, i) => {
        const cx = (i + 0.5) * (WORLD_WIDTH / 26) + noise(i) * 90 - 45;
        const tall = 0.3 + noise(i + 7) * 0.28;
        const half = 60 + noise(i + 3) * 46;
        return { cx, topY: horizon - height * tall, half, i };
      });
      return (
        <g>
          {trees.map(({ cx, topY, half, i }) => (
            <path
              key={i}
              d={`M${cx} ${topY} L${cx + half} ${horizon + 26} L${cx - half} ${horizon + 26} Z`}
              fill={i % 3 === 0 ? detail : land}
              opacity={0.72 + (i % 3) * 0.12}
            />
          ))}
          <rect x={0} y={horizon - height * 0.05} width={WORLD_WIDTH} height={height * 0.08} fill="#F2EDE4" opacity="0.16" />
        </g>
      );
    }

    // A street of buildings with market awnings under them.
    case "markets": {
      const shops = Array.from({ length: 20 }, (_, i) => {
        const bx = i * (WORLD_WIDTH / 20) + 14;
        const bw = WORLD_WIDTH / 20 - 34;
        const bh = height * (0.3 + noise(i + 11) * 0.32);
        return { bx, bw, bh, i };
      });
      return (
        <g>
          {shops.map(({ bx, bw, bh, i }) => (
            <g key={i}>
              <rect x={bx} y={horizon - bh} width={bw} height={bh} fill={land} opacity={0.7 + (i % 3) * 0.12} />
              <rect x={bx + bw * 0.2} y={horizon - bh * 0.72} width={bw * 0.24} height={bh * 0.22} fill={detail} opacity="0.5" />
              <path
                d={`M${bx - 8} ${horizon - height * 0.1} l ${bw + 16} 0 l ${-14} ${height * 0.08} l ${bw - 12} 0 Z`}
                fill={i % 2 ? detail : env.pop}
              />
            </g>
          ))}
        </g>
      );
    }

    // Continuous planting: layered clumps with the odd flower.
    case "kitchens": {
      const clumps = Array.from({ length: 30 }, (_, i) => ({
        cx: i * (WORLD_WIDTH / 30) + noise(i) * 120,
        ry: height * (0.16 + noise(i + 5) * 0.2),
        rx: 150 + noise(i + 2) * 130,
        i,
      }));
      return (
        <g>
          {clumps.map(({ cx, rx, ry, i }) => (
            <ellipse
              key={i}
              cx={cx}
              cy={horizon - ry * 0.35}
              rx={rx}
              ry={ry}
              fill={i % 4 === 0 ? detail : land}
              opacity={i % 2 ? 0.9 : 0.72}
            />
          ))}
          {[3, 9, 16, 24].map((i) => (
            <circle key={i} cx={i * (WORLD_WIDTH / 30) + 60} cy={horizon - height * 0.3} r={26} fill={env.pop} />
          ))}
        </g>
      );
    }

    // A range: far peaks behind, nearer ones in front.
    case "mountains": {
      const peak = (cx: number, topY: number, half: number, fill: string, opacity: number, key: string) => (
        <g key={key} opacity={opacity}>
          <path d={`M${cx} ${topY} L${cx + half} ${horizon} L${cx - half} ${horizon} Z`} fill={fill} />
          <path d={`M${cx} ${topY} L${cx + half * 0.3} ${topY + height * 0.13} L${cx - half * 0.3} ${topY + height * 0.13} Z`} fill={detail} />
        </g>
      );
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) =>
            peak(i * (WORLD_WIDTH / 8) + 90, horizon - height * (0.3 + noise(i + 13) * 0.16), 380 + noise(i) * 160, land, 0.55, `far-${i}`),
          )}
          {Array.from({ length: 6 }, (_, i) =>
            peak(i * (WORLD_WIDTH / 5) - 120, horizon - height * (0.44 + noise(i + 21) * 0.2), 480 + noise(i + 4) * 180, land, 0.95, `near-${i}`),
          )}
        </g>
      );
    }

    // Rolling hills, with a river crossing at one point in the world.
    case "valleys": {
      return (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const cx = i * (WORLD_WIDTH / 7);
            const rise = height * (0.2 + noise(i + 31) * 0.16);
            return (
              <path
                key={i}
                d={`M${cx - 560} ${horizon} q 560 ${-rise} 1120 0 Z`}
                fill={land}
                opacity={i % 2 ? 0.82 : 1}
              />
            );
          })}
          <path
            d={`M2320 ${horizon - height * 0.06} q -90 ${height * 0.2} 40 ${height * 0.46}`}
            stroke={detail}
            strokeWidth={54}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    }

    // Open water, with the city clustered at one end of it.
    case "shores": {
      return (
        <g>
          <rect x={0} y={horizon} width={WORLD_WIDTH} height={bottom - horizon} fill={land} />
          {Array.from({ length: 14 }, (_, i) => {
            const bh = height * (0.16 + noise(i + 41) * 0.32);
            return (
              <rect
                key={i}
                x={3300 + i * 150}
                y={horizon - bh}
                width={96}
                height={bh}
                fill={detail}
                opacity={0.55 + (i % 3) * 0.15}
              />
            );
          })}
          {[0.14, 0.3, 0.48].map((t, i) => (
            <path
              key={i}
              d={`M0 ${horizon + height * t} q 180 ${-height * 0.03} 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0 t 360 0`}
              stroke="#F2EDE4"
              strokeWidth={7}
              fill="none"
              opacity={0.45 - i * 0.12}
            />
          ))}
        </g>
      );
    }
  }
}
export function Window({ rect, env, isNight, room }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const inset = w * 0.09;
  const ix = x + inset;
  const iy = y + inset;
  const iw = w - inset * 2;
  const ih = h - inset * 2;
  const clip = `sl-win-${env.id}-${room}-${Math.round(x)}`;

  // The horizon lives in the world, not in this aperture, so it is projected
  // the same way the room is. Clamped, because a short window (the Kitchen's
  // stops at the worktop) can sit entirely above it.
  const horizon = Math.max(iy, Math.min(iy + ih, projectY(WORLD_HORIZON, 0)));

  return (
    <g>
      {/* Sky, then ground. The ground band went missing when the view moved to
          world coordinates, which left everything below the horizon sky-coloured
          in every environment but Shores. */}
      <rect x={ix} y={iy} width={iw} height={ih} fill={env.skyDay} />
      <rect x={ix} y={horizon} width={iw} height={iy + ih - horizon} fill={env.landDay} />

      {/* Clipped to the aperture so nothing spills onto the wall. Arched, which
          is the single strongest storybook signal available for the price of a
          clip path — a square hole in a wall is a building, a round-topped one
          is a cottage. */}
      <clipPath id={clip}>
        <path d={archPath(ix, iy, iw, ih)} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {/* Drawn in world coordinates and moved into the room by one
            transform, so the landscape is continuous between windows. */}
        <g transform={worldTransform(ROOM_INDEX[room] ?? 0)}>
          <WorldView horizon={WORLD_HORIZON} top={WORLD_TOP} bottom={WORLD_BOTTOM} env={env} />
        </g>

        {/* Night is the same view, darker — not a different place.
            This carries the night now. The room's own wash used to be a heavy
            cold overlay and this had to stay light to avoid compounding with
            it into near-black; the room is warm and barely dimmed after dark,
            so the dark belongs out here, where it actually is. Still short of
            opaque: buildings and peaks should be visible at night, not gone. */}
        {isNight && (
          <>
            <rect x={ix} y={iy} width={iw} height={ih} fill={env.skyNight} opacity="0.7" />
            <circle cx={ix + iw * 0.74} cy={iy + ih * 0.16} r={iw * 0.07} fill="#F2EDE4" opacity="0.82" />
            <g fill="#F2EDE4" opacity="0.7">
              <circle cx={ix + iw * 0.3} cy={iy + ih * 0.12} r={iw * 0.016} />
              <circle cx={ix + iw * 0.52} cy={iy + ih * 0.26} r={iw * 0.013} />
              <circle cx={ix + iw * 0.18} cy={iy + ih * 0.32} r={iw * 0.011} />
            </g>
          </>
        )}
      </g>

      {/* Frame and mullions, following the arch. The cross-bar sits below the
          spring of the curve so it never cuts the round part in half. */}
      <path d={archPath(ix, iy, iw, ih)} fill="none" stroke={env.wood} strokeWidth={inset} />
      <path d={archPath(ix, iy, iw, ih)} fill="none" stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round" />
      <line x1={ix + iw / 2} y1={iy} x2={ix + iw / 2} y2={iy + ih} stroke={env.line} strokeWidth={STROKE * 0.75} />
      <line
        x1={ix}
        y1={iy + ih * 0.62}
        x2={ix + iw}
        y2={iy + ih * 0.62}
        stroke={env.line}
        strokeWidth={STROKE * 0.75}
      />

      {/* Curtain — the one thing in the room that always moves a little. */}
      <path
        className="sl-curtain"
        d={`M${x} ${y} q ${w * 0.16} ${h * 0.3} ${w * 0.05} ${h} L${x} ${y + h} Z`}
        fill={env.fabric}
      />
      <path
        className="sl-curtain sl-curtain-b"
        d={`M${x + w} ${y} q ${-w * 0.16} ${h * 0.3} ${-w * 0.05} ${h} L${x + w} ${y + h} Z`}
        fill={env.fabricShade}
      />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Desk with a lamp and an open journal
// ---------------------------------------------------------------------------

export function Desk({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.34;
  const topH = h * 0.08;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Legs */}
      <rect x={x + w * 0.08} y={topY + topH} width={w * 0.07} height={h * 0.58} fill={env.woodShade} />
      <rect x={x + w * 0.85} y={topY + topH} width={w * 0.07} height={h * 0.58} fill={env.woodShade} />
      {/* Drawer block */}
      <rect x={x + w * 0.55} y={topY + topH} width={w * 0.3} height={h * 0.44} fill={env.wood} />
      <line x1={x + w * 0.58} y1={topY + topH + h * 0.15} x2={x + w * 0.82} y2={topY + topH + h * 0.15} />
      <circle cx={x + w * 0.7} cy={topY + topH + h * 0.29} r={w * 0.02} fill={env.metal} />
      {/* Top */}
      <rect x={x + w * 0.04} y={topY} width={w * 0.92} height={topH} fill={env.wood} />

      {/* The journal, and it is the way into the journal — so it has to look
          like somewhere you write rather than a white lozenge. Two open pages
          with a spine between them, ruled lines, a ribbon, and a pen resting
          across the corner. Bigger than it was, because it is a target. */}
      <g strokeWidth={STROKE * 0.55}>
        {/* Left page, right page, and the spine they meet at. */}
        <path
          d={`M${x + w * 0.09} ${topY - h * 0.005} l ${w * 0.13} ${-h * 0.042} l 0 ${h * 0.05} l ${-w * 0.13} ${h * 0.042} Z`}
          fill="#F6F1E6"
        />
        <path
          d={`M${x + w * 0.22} ${topY - h * 0.047} l ${w * 0.13} ${h * 0.042} l 0 ${h * 0.05} l ${-w * 0.13} ${-h * 0.042} Z`}
          fill="#EDE6D6"
        />
        <line
          x1={x + w * 0.22}
          y1={topY - h * 0.047}
          x2={x + w * 0.22}
          y2={topY + h * 0.003}
          stroke={env.woodShade}
        />

        {/* Ruled lines, following the tilt of each page. */}
        <g stroke={env.line} strokeWidth={STROKE * 0.3} opacity="0.4">
          {[0.012, 0.024, 0.036].map((offset) => (
            <g key={offset}>
              <line
                x1={x + w * 0.115}
                y1={topY - h * (0.02 - offset)}
                x2={x + w * 0.205}
                y2={topY - h * (0.049 - offset)}
              />
              <line
                x1={x + w * 0.235}
                y1={topY - h * (0.049 - offset)}
                x2={x + w * 0.325}
                y2={topY - h * (0.02 - offset)}
              />
            </g>
          ))}
        </g>

        {/* Ribbon marker, hanging out of the spine. */}
        <path
          d={`M${x + w * 0.222} ${topY - h * 0.004} l ${w * 0.012} ${h * 0.004} l 0 ${h * 0.026} l ${-w * 0.012} ${-h * 0.006} Z`}
          fill={env.pop}
          stroke="none"
        />

        {/* Pen, resting across the corner. */}
        <g stroke={env.line} strokeWidth={STROKE * 0.4}>
          <line
            x1={x + w * 0.3}
            y1={topY + h * 0.016}
            x2={x + w * 0.375}
            y2={topY - h * 0.008}
            stroke={env.metal}
            strokeWidth={STROKE * 0.9}
            strokeLinecap="round"
          />
          <circle cx={x + w * 0.3} cy={topY + h * 0.016} r={w * 0.006} fill={env.line} stroke="none" />
        </g>
      </g>

      {/* Lamp. The fixture and a lit shade, so the object reads as switched
          on; the brightness of the room is the room's business. */}
      <g>
        <rect x={x + w * 0.42} y={topY - h * 0.06} width={w * 0.03} height={h * 0.06} fill={env.metal} />
        <path
          d={`M${x + w * 0.36} ${topY - h * 0.06} l ${w * 0.135} 0 l ${-w * 0.03} ${-h * 0.09} l ${-w * 0.075} 0 Z`}
          fill={isNight ? "#FFE7B8" : env.pop}
        />
      </g>

      {/* The computer, and the way into Star Check. Sitting on the clear half
          of the desktop, past the lamp and above the drawers — the journal has
          the other half, and two things you can open should not share a corner.
          Its screen carries a chart wheel rather than a generic glow, so what
          it opens is legible before you touch it. */}
      <g>
        {/* Stand and foot. */}
        <rect x={x + w * 0.685} y={topY - h * 0.045} width={w * 0.025} height={h * 0.045} fill={env.metal} />
        <rect x={x + w * 0.645} y={topY - h * 0.012} width={w * 0.105} height={h * 0.014} rx={h * 0.006} fill={env.metal} />
        {/* Case, then the screen inside it. */}
        <rect
          x={x + w * 0.585}
          y={topY - h * 0.205}
          width={w * 0.225}
          height={h * 0.162}
          rx={h * 0.012}
          fill={env.woodShade}
        />
        <rect
          x={x + w * 0.601}
          y={topY - h * 0.192}
          width={w * 0.193}
          height={h * 0.124}
          rx={h * 0.006}
          fill={isNight ? "#2E3B44" : "#3A4A54"}
        />
        {/* A wheel with its spokes: the one thing on a screen that says
            "astrology" at ten pixels across. */}
        <g stroke={env.pop} strokeWidth={STROKE * 0.5} fill="none" opacity="0.92">
          <circle cx={x + w * 0.6975} cy={topY - h * 0.13} r={h * 0.042} />
          <circle cx={x + w * 0.6975} cy={topY - h * 0.13} r={h * 0.019} />
          {[0, 45, 90, 135].map((angle) => {
            const rad = (angle * Math.PI) / 180;
            const cx = x + w * 0.6975;
            const cy = topY - h * 0.13;
            return (
              <line
                key={angle}
                x1={cx - Math.cos(rad) * h * 0.042}
                y1={cy - Math.sin(rad) * h * 0.042}
                x2={cx + Math.cos(rad) * h * 0.042}
                y2={cy + Math.sin(rad) * h * 0.042}
              />
            );
          })}
        </g>
        {/* Keyboard, flat on the desk in front of it. */}
        <rect
          x={x + w * 0.6}
          y={topY + h * 0.004}
          width={w * 0.195}
          height={h * 0.022}
          rx={h * 0.006}
          fill={env.metal}
        />
      </g>

      {/* The chair the layout has always named and nobody ever drew — the
          station is "Desk and Desk chair". Tucked into the open half, under
          the journal end rather than the drawers.

          The back has to be most of its height. The first attempt put the top
          rail a fifth of a head above the seat, which is not a chair, it is a
          bench with a lip — and against a desk apron of the same wood it read
          as a shelf. */}
      <g>
        {/* Back: two posts and a top rail, ending just under the desktop. */}
        <rect x={x + w * 0.2} y={y + h * 0.44} width={w * 0.04} height={h * 0.24} fill={env.woodShade} />
        <rect x={x + w * 0.44} y={y + h * 0.44} width={w * 0.04} height={h * 0.24} fill={env.woodShade} />
        <rect
          x={x + w * 0.18}
          y={y + h * 0.435}
          width={w * 0.32}
          height={h * 0.04}
          rx={h * 0.014}
          fill={env.wood}
        />
        {/* Seat. */}
        <rect
          x={x + w * 0.16}
          y={y + h * 0.66}
          width={w * 0.34}
          height={h * 0.052}
          rx={h * 0.012}
          fill={env.fabric}
        />
        {/* Front legs, down to the floor the desk stands on. */}
        <rect x={x + w * 0.19} y={y + h * 0.71} width={w * 0.045} height={h * 0.29} fill={env.woodShade} />
        <rect x={x + w * 0.44} y={y + h * 0.71} width={w * 0.045} height={h * 0.29} fill={env.woodShade} />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Shelves, with a plant that sways
// ---------------------------------------------------------------------------

export function Shelf({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const shelves = [0.28, 0.62, 0.96];

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.1} y={y} width={w * 0.8} height={h} fill={env.woodShade} />
      {shelves.map((t, index) => (
        <rect key={index} x={x + w * 0.06} y={y + h * t} width={w * 0.88} height={h * 0.05} fill={env.wood} />
      ))}

      {/* Books, leaning */}
      <g strokeWidth={STROKE * 0.6}>
        <rect x={x + w * 0.16} y={y + h * 0.13} width={w * 0.07} height={h * 0.15} fill={env.pop} />
        <rect x={x + w * 0.24} y={y + h * 0.15} width={w * 0.06} height={h * 0.13} fill={env.fabric} />
        <rect x={x + w * 0.31} y={y + h * 0.12} width={w * 0.07} height={h * 0.16} fill={env.metal} />
      </g>

      {/* Plant */}
      <g className="sl-sway" style={{ transformOrigin: `${x + w * 0.68}px ${y + h * 0.62}px` }}>
        <path d={`M${x + w * 0.68} ${y + h * 0.62} q ${-w * 0.14} ${-h * 0.1} ${-w * 0.08} ${-h * 0.2}`} fill="none" stroke={env.fabric} strokeWidth={STROKE * 1.4} />
        <path d={`M${x + w * 0.68} ${y + h * 0.62} q ${w * 0.13} ${-h * 0.09} ${w * 0.07} ${-h * 0.19}`} fill="none" stroke={env.fabric} strokeWidth={STROKE * 1.4} />
      </g>
      <path d={`M${x + w * 0.6} ${y + h * 0.56} l ${w * 0.16} 0 l ${-w * 0.02} ${h * 0.07} l ${-w * 0.12} 0 Z`} fill={env.pop} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Armchair
// ---------------------------------------------------------------------------

export function Chair({ rect, env, room }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const seatY = y + h * 0.52;

  // A dining or bedroom chair is upright and wooden; only the Hobby room gets
  // the armchair you would actually sit in to think.
  if (room !== "hobby") {
    const backY = y + h * 0.24;
    return (
      <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
        <rect x={x + w * 0.28} y={backY} width={w * 0.44} height={h * 0.34} rx={w * 0.04} fill={env.wood} />
        <rect x={x + w * 0.33} y={backY + h * 0.06} width={w * 0.34} height={h * 0.06} fill={env.woodShade} />
        <rect x={x + w * 0.22} y={seatY + h * 0.06} width={w * 0.56} height={h * 0.07} rx={w * 0.03} fill={env.wood} />
        <rect x={x + w * 0.26} y={seatY + h * 0.13} width={w * 0.05} height={h * 0.26} fill={env.woodShade} />
        <rect x={x + w * 0.69} y={seatY + h * 0.13} width={w * 0.05} height={h * 0.26} fill={env.woodShade} />
      </g>
    );
  }

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.18} y={y + h * 0.18} width={w * 0.64} height={h * 0.44} rx={w * 0.08} fill={env.fabric} />
      <rect x={x + w * 0.1} y={seatY} width={w * 0.8} height={h * 0.22} rx={w * 0.06} fill={env.fabricShade} />
      <rect x={x + w * 0.06} y={seatY - h * 0.02} width={w * 0.12} height={h * 0.2} rx={w * 0.05} fill={env.fabric} />
      <rect x={x + w * 0.82} y={seatY - h * 0.02} width={w * 0.12} height={h * 0.2} rx={w * 0.05} fill={env.fabric} />
      <rect x={x + w * 0.2} y={seatY + h * 0.22} width={w * 0.08} height={h * 0.16} fill={env.woodShade} />
      <rect x={x + w * 0.72} y={seatY + h * 0.22} width={w * 0.08} height={h * 0.16} fill={env.woodShade} />
      {/* Cushion, in the environment's own colour */}
      <rect x={x + w * 0.3} y={y + h * 0.26} width={w * 0.3} height={h * 0.24} rx={w * 0.05} fill={env.pop} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Mirror
// ---------------------------------------------------------------------------

export function Mirror({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.18} y={y + h * 0.06} width={w * 0.64} height={h * 0.82} rx={w * 0.3} fill={env.metal} />
      <rect
        x={x + w * 0.24}
        y={y + h * 0.1}
        width={w * 0.52}
        height={h * 0.74}
        rx={w * 0.26}
        fill={isNight ? env.wallLower : env.wall}
      />
      {/* A single highlight, so it reads as glass rather than a hole */}
      <path
        d={`M${x + w * 0.32} ${y + h * 0.7} l ${w * 0.16} ${-h * 0.34}`}
        stroke="#F2EDE4"
        strokeWidth={STROKE * 1.6}
        opacity="0.4"
        strokeLinecap="round"
      />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Coffee table, with a cup that steams
// ---------------------------------------------------------------------------

export function CoffeeTable({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.42;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.06} y={topY} width={w * 0.88} height={h * 0.09} rx={h * 0.03} fill={env.wood} />
      <rect x={x + w * 0.16} y={topY + h * 0.09} width={w * 0.06} height={h * 0.3} fill={env.woodShade} />
      <rect x={x + w * 0.78} y={topY + h * 0.09} width={w * 0.06} height={h * 0.3} fill={env.woodShade} />

      {/* Cup */}
      <rect x={x + w * 0.4} y={topY - h * 0.11} width={w * 0.16} height={h * 0.11} rx={w * 0.02} fill="#F2EDE4" />
      <path d={`M${x + w * 0.56} ${topY - h * 0.08} q ${w * 0.06} ${h * 0.02} 0 ${h * 0.06}`} fill="none" strokeWidth={STROKE * 0.7} />

      {/* Steam — three strands on offset delays */}
      <g className="sl-steam" stroke="#F2EDE4" strokeWidth={STROKE * 0.7} fill="none" strokeLinecap="round">
        <path style={{ animationDelay: "0s" }} d={`M${x + w * 0.44} ${topY - h * 0.13} q ${w * 0.03} ${-h * 0.06} 0 ${-h * 0.12}`} />
        <path style={{ animationDelay: "1.1s" }} d={`M${x + w * 0.48} ${topY - h * 0.13} q ${-w * 0.03} ${-h * 0.07} 0 ${-h * 0.14}`} />
        <path style={{ animationDelay: "2.2s" }} d={`M${x + w * 0.52} ${topY - h * 0.13} q ${w * 0.03} ${-h * 0.06} 0 ${-h * 0.11}`} />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Kitchen
// ---------------------------------------------------------------------------

/** Wall cupboard over a counter, with jars behind glass. */
export function Cupboard({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const upperH = h * 0.34;
  const counterY = y + h * 0.62;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Upper cabinets */}
      <rect x={x + w * 0.06} y={y + h * 0.04} width={w * 0.88} height={upperH} fill={env.wood} />
      <line x1={x + w * 0.5} y1={y + h * 0.04} x2={x + w * 0.5} y2={y + h * 0.04 + upperH} />
      <rect x={x + w * 0.14} y={y + h * 0.1} width={w * 0.28} height={upperH * 0.6} fill={env.skyDay} opacity="0.35" />
      <g strokeWidth={STROKE * 0.6}>
        <rect x={x + w * 0.18} y={y + h * 0.16} width={w * 0.07} height={upperH * 0.34} fill={env.pop} />
        <rect x={x + w * 0.28} y={y + h * 0.19} width={w * 0.07} height={upperH * 0.28} fill={env.fabric} />
      </g>
      <line x1={x + w * 0.44} y1={y + h * 0.24} x2={x + w * 0.44} y2={y + h * 0.32} stroke={env.metal} strokeWidth={STROKE * 1.2} />
      <line x1={x + w * 0.56} y1={y + h * 0.24} x2={x + w * 0.56} y2={y + h * 0.32} stroke={env.metal} strokeWidth={STROKE * 1.2} />

      {/* Counter and base units */}
      <rect x={x + w * 0.02} y={counterY} width={w * 0.96} height={h * 0.06} fill={env.woodShade} />
      <rect x={x + w * 0.06} y={counterY + h * 0.06} width={w * 0.88} height={h * 0.32} fill={env.wood} />
      <line x1={x + w * 0.5} y1={counterY + h * 0.06} x2={x + w * 0.5} y2={counterY + h * 0.38} />
    </g>
  );
}

/** Hob with a pot, which is where the steam comes from. */
export function Stove({ rect, env, isNight }: PieceProps) {
  const { x, y: top, width: w, height: depth } = rect;
  // The rectangle is the hob itself — the layout applies the worktop line
  // before the scene sees it, so nothing here has to second-guess its own box.
  const ringR = w * 0.09;
  const hoodY = top - depth * 2.7;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Extractor hood. The Kitchen had no ceiling fitting on this side of the
          room, so after dark half of it went unlit while the hob was in use.
          Hung off the worktop line, and carrying the task light for it. */}
      <rect x={x + w * 0.41} y={hoodY - depth * 2} width={w * 0.18} height={depth * 2} fill={env.metal} />
      <path
        d={`M${x + w * 0.14} ${hoodY} l ${w * 0.72} 0 l ${-w * 0.11} ${depth * 0.74} l ${-w * 0.5} 0 Z`}
        fill={env.metal}
      />
      <rect
        x={x + w * 0.29}
        y={hoodY + depth * 0.68}
        width={w * 0.42}
        height={depth * 0.14}
        fill={isNight ? "#FFE7B8" : env.woodShade}
        strokeWidth={STROKE * 0.6}
      />
      <rect x={x + w * 0.02} y={top} width={w * 0.96} height={depth} fill={env.metal} />
      <circle cx={x + w * 0.28} cy={top + depth * 0.5} r={ringR} fill={env.woodShade} />
      <circle cx={x + w * 0.72} cy={top + depth * 0.5} r={ringR} fill={env.woodShade} />

      {/* Pot, sitting on the near ring rather than hovering over it */}
      <rect x={x + w * 0.12} y={top - depth * 0.68} width={w * 0.32} height={depth * 0.68} rx={w * 0.03} fill={env.pop} />
      <rect x={x + w * 0.09} y={top - depth * 0.84} width={w * 0.38} height={depth * 0.2} rx={depth * 0.08} fill={env.metal} />

      <g className="sl-steam" stroke="#F2EDE4" strokeWidth={STROKE * 0.8} fill="none" strokeLinecap="round">
        <path style={{ animationDelay: "0s" }} d={`M${x + w * 0.18} ${top - depth * 0.94} q ${w * 0.04} ${-depth * 0.35} 0 ${-depth * 0.7}`} />
        <path style={{ animationDelay: "1.3s" }} d={`M${x + w * 0.27} ${top - depth * 0.94} q ${-w * 0.04} ${-depth * 0.39} 0 ${-depth * 0.78}`} />
        <path style={{ animationDelay: "2.4s" }} d={`M${x + w * 0.36} ${top - depth * 0.94} q ${w * 0.04} ${-depth * 0.31} 0 ${-depth * 0.62}`} />
      </g>
    </g>
  );
}

/** Oven below the hob, glowing when the room is dark. */
export function Oven({ rect, env, isNight }: PieceProps) {
  const { x, y: top, width: w, height: h } = rect;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.06} y={top} width={w * 0.88} height={h * 0.94} fill={env.metal} />
      <rect x={x + w * 0.14} y={top + h * 0.14} width={w * 0.72} height={h * 0.5} rx={w * 0.03} fill={env.line} opacity="0.8" />
      {isNight && (
        <rect
          className="sl-lamp-glow"
          x={x + w * 0.16}
          y={top + h * 0.16}
          width={w * 0.68}
          height={h * 0.46}
          rx={w * 0.03}
          fill={env.lampGlow}
          stroke="none"
        />
      )}
      <rect x={x + w * 0.14} y={top + h * 0.04} width={w * 0.72} height={h * 0.05} rx={h * 0.02} fill={env.woodShade} />
      <circle cx={x + w * 0.24} cy={top + h * 0.76} r={w * 0.05} fill={env.woodShade} />
      <circle cx={x + w * 0.42} cy={top + h * 0.76} r={w * 0.05} fill={env.woodShade} />
    </g>
  );
}

/** Sink under the window, sharing the worktop line with the hob. */
export function Sink({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  // The rectangle now starts at the worktop, so the counter is simply its top.
  const counterY = y;
  const bottom = y + h;
  const counterH = h * 0.14;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Cabinet first, so the worktop sits on top of it */}
      <rect x={x + w * 0.06} y={counterY + counterH} width={w * 0.88} height={bottom - counterY - counterH} fill={env.wood} />
      <line x1={x + w * 0.5} y1={counterY + counterH} x2={x + w * 0.5} y2={bottom} />
      <rect x={x + w * 0.02} y={counterY} width={w * 0.96} height={counterH} fill={env.woodShade} />
      {/* Basin set into the worktop */}
      <rect
        x={x + w * 0.2}
        y={counterY + counterH * 0.24}
        width={w * 0.52}
        height={counterH * 0.52}
        rx={counterH * 0.24}
        fill={env.metal}
      />
      {/* Tap rising behind it */}
      <path
        d={`M${x + w * 0.5} ${counterY} l 0 ${-counterH * 1.9} q 0 ${-counterH * 0.65} ${w * 0.13} ${-counterH * 0.65} l 0 ${counterH * 0.65}`}
        fill="none"
        stroke={env.metal}
        strokeWidth={STROKE * 1.6}
      />
    </g>
  );
}

/** Fridge, with a note stuck to the door. */
export function Fridge({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const splitY = y + h * 0.36;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.12} y={y + h * 0.04} width={w * 0.76} height={h * 0.92} rx={w * 0.05} fill={env.metal} />
      <line x1={x + w * 0.12} y1={splitY} x2={x + w * 0.88} y2={splitY} />
      <rect x={x + w * 0.74} y={splitY - h * 0.14} width={w * 0.05} height={h * 0.1} rx={w * 0.02} fill={env.woodShade} />
      <rect x={x + w * 0.74} y={splitY + h * 0.05} width={w * 0.05} height={h * 0.12} rx={w * 0.02} fill={env.woodShade} />
      {/* A note and a magnet — the small human detail on every fridge */}
      <rect x={x + w * 0.24} y={y + h * 0.12} width={w * 0.24} height={h * 0.13} fill="#F2EDE4" strokeWidth={STROKE * 0.6} />
      <circle cx={x + w * 0.36} cy={y + h * 0.11} r={w * 0.03} fill={env.pop} strokeWidth={STROKE * 0.6} />
    </g>
  );
}

/** Dining table with a bowl on it. */
export function DiningTable({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.38;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Pendant over the table. The Kitchen's only lamp was the oven, which is
          a light behind glass and rightly a weak one, so the room had nothing
          to see by after dark. */}
      <line x1={x + w * 0.5} y1={y} x2={x + w * 0.5} y2={y + h * 0.09} />
      <path
        d={`M${x + w * 0.36} ${y + h * 0.16} l ${w * 0.28} 0 l ${-w * 0.06} ${-h * 0.07} l ${-w * 0.16} 0 Z`}
        fill={isNight ? "#FFE7B8" : env.metal}
      />

      <rect x={x + w * 0.02} y={topY} width={w * 0.96} height={h * 0.08} rx={h * 0.02} fill={env.wood} />
      <rect x={x + w * 0.12} y={topY + h * 0.08} width={w * 0.07} height={h * 0.44} fill={env.woodShade} />
      <rect x={x + w * 0.81} y={topY + h * 0.08} width={w * 0.07} height={h * 0.44} fill={env.woodShade} />

      {/* Fruit bowl, standing on the surface rather than sunk through it. The
          bowl's rim sits at topY, which is where the tabletop begins. */}
      {(() => {
        const bowlH = h * 0.06;
        const rim = topY;
        return (
          <g>
            <circle cx={x + w * 0.44} cy={rim - bowlH * 0.7} r={w * 0.04} fill={env.pop} strokeWidth={STROKE * 0.6} />
            <circle cx={x + w * 0.54} cy={rim - bowlH * 0.7} r={w * 0.04} fill={env.detailDay} strokeWidth={STROKE * 0.6} />
            <circle cx={x + w * 0.49} cy={rim - bowlH * 1.1} r={w * 0.036} fill={env.fabric} strokeWidth={STROKE * 0.6} />
            <path
              d={`M${x + w * 0.37} ${rim - bowlH} l ${w * 0.26} 0 l ${-w * 0.045} ${bowlH} l ${-w * 0.17} 0 Z`}
              fill={env.metal}
            />
          </g>
        );
      })()}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Bedroom
// ---------------------------------------------------------------------------

/** Bed with a headboard, duvet and two pillows. */
export function Bed({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const mattressY = y + h * 0.34;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.06} y={y + h * 0.04} width={w * 0.88} height={h * 0.34} rx={w * 0.06} fill={env.wood} />
      <rect x={x + w * 0.02} y={mattressY} width={w * 0.96} height={h * 0.14} rx={h * 0.03} fill="#F2EDE4" />
      {/* Duvet, folded back */}
      <rect x={x + w * 0.02} y={mattressY + h * 0.14} width={w * 0.96} height={h * 0.34} rx={h * 0.03} fill={env.fabric} />
      <rect x={x + w * 0.02} y={mattressY + h * 0.14} width={w * 0.96} height={h * 0.08} rx={h * 0.02} fill={env.fabricShade} />
      {/* Pillows */}
      <rect x={x + w * 0.1} y={mattressY - h * 0.06} width={w * 0.36} height={h * 0.12} rx={h * 0.04} fill="#F2EDE4" />
      <rect x={x + w * 0.52} y={mattressY - h * 0.06} width={w * 0.36} height={h * 0.12} rx={h * 0.04} fill="#F2EDE4" />
      <rect x={x + w * 0.1} y={mattressY + h * 0.48} width={w * 0.06} height={h * 0.12} fill={env.woodShade} />
      <rect x={x + w * 0.84} y={mattressY + h * 0.48} width={w * 0.06} height={h * 0.12} fill={env.woodShade} />
    </g>
  );
}

/** Dressing table with its own mirror and bottles. */
export function DressingTable({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.52;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Mirror above the surface */}
      <ellipse cx={x + w * 0.5} cy={y + h * 0.26} rx={w * 0.3} ry={h * 0.24} fill={env.metal} />
      <ellipse cx={x + w * 0.5} cy={y + h * 0.26} rx={w * 0.25} ry={h * 0.2} fill={isNight ? env.wallLower : env.wall} />
      <path
        d={`M${x + w * 0.38} ${y + h * 0.36} l ${w * 0.12} ${-h * 0.16}`}
        stroke="#F2EDE4"
        strokeWidth={STROKE * 1.4}
        opacity="0.4"
        strokeLinecap="round"
      />
      {/* Surface and drawers */}
      <rect x={x + w * 0.04} y={topY} width={w * 0.92} height={h * 0.07} rx={h * 0.02} fill={env.wood} />
      <rect x={x + w * 0.1} y={topY + h * 0.07} width={w * 0.8} height={h * 0.26} fill={env.wood} />
      <line x1={x + w * 0.1} y1={topY + h * 0.2} x2={x + w * 0.9} y2={topY + h * 0.2} />
      <circle cx={x + w * 0.5} cy={topY + h * 0.135} r={w * 0.025} fill={env.metal} />
      <circle cx={x + w * 0.5} cy={topY + h * 0.265} r={w * 0.025} fill={env.metal} />
      {/* Bottles */}
      <g strokeWidth={STROKE * 0.6}>
        <rect x={x + w * 0.16} y={topY - h * 0.07} width={w * 0.07} height={h * 0.07} fill={env.pop} />
        <rect x={x + w * 0.26} y={topY - h * 0.05} width={w * 0.05} height={h * 0.05} fill={env.fabric} />
      </g>
      <rect x={x + w * 0.12} y={topY + h * 0.33} width={w * 0.06} height={h * 0.12} fill={env.woodShade} />
      <rect x={x + w * 0.82} y={topY + h * 0.33} width={w * 0.06} height={h * 0.12} fill={env.woodShade} />
    </g>
  );
}

/** Bedside table with a lamp — the other light in the room at night. */
export function SideTable({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.44;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.14} y={topY} width={w * 0.72} height={h * 0.08} rx={h * 0.02} fill={env.wood} />
      <rect x={x + w * 0.2} y={topY + h * 0.08} width={w * 0.6} height={h * 0.36} fill={env.wood} />
      <line x1={x + w * 0.2} y1={topY + h * 0.24} x2={x + w * 0.8} y2={topY + h * 0.24} />
      <circle cx={x + w * 0.5} cy={topY + h * 0.16} r={w * 0.04} fill={env.metal} />

      {/* Lamp. */}
      <rect x={x + w * 0.46} y={topY - h * 0.14} width={w * 0.05} height={h * 0.14} fill={env.metal} />
      <path
        d={`M${x + w * 0.34} ${topY - h * 0.14} l ${w * 0.29} 0 l ${-w * 0.06} ${-h * 0.14} l ${-w * 0.17} 0 Z`}
        fill={isNight ? "#FFE7B8" : env.pop}
      />
      {/* A book, face down */}
      <rect x={x + w * 0.2} y={topY - h * 0.04} width={w * 0.18} height={h * 0.04} fill={env.fabric} strokeWidth={STROKE * 0.6} />
    </g>
  );
}

/** Chest of drawers with a plant on top. */
export function Dresser({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.4;
  const bodyTop = topY + h * 0.07;
  const bodyH = h * 0.5;

  // The drawers used to be spaced by a formula that ran the last one past the
  // bottom of the carcass and onto the floor. Divided evenly inside the body
  // instead, so every drawer is in the furniture it belongs to.
  const count = 3;
  const gap = bodyH * 0.06;
  const drawerH = (bodyH - gap * (count + 1)) / count;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.08} y={topY} width={w * 0.84} height={h * 0.07} rx={h * 0.015} fill={env.woodShade} />
      <rect x={x + w * 0.12} y={bodyTop} width={w * 0.76} height={bodyH} fill={env.wood} />
      {Array.from({ length: count }, (_, index) => {
        const dy = bodyTop + gap + index * (drawerH + gap);
        return (
          <g key={index}>
            <rect x={x + w * 0.16} y={dy} width={w * 0.68} height={drawerH} fill={env.woodShade} />
            <circle cx={x + w * 0.5} cy={dy + drawerH / 2} r={w * 0.03} fill={env.metal} />
          </g>
        );
      })}
      {/* Plant */}
      <g className="sl-sway" style={{ transformOrigin: `${x + w * 0.7}px ${topY}px` }}>
        <path d={`M${x + w * 0.7} ${topY} q ${-w * 0.12} ${-h * 0.08} ${-w * 0.06} ${-h * 0.17}`} fill="none" stroke={env.fabric} strokeWidth={STROKE * 1.4} />
        <path d={`M${x + w * 0.7} ${topY} q ${w * 0.11} ${-h * 0.07} ${w * 0.05} ${-h * 0.15}`} fill="none" stroke={env.fabric} strokeWidth={STROKE * 1.4} />
      </g>
      <path d={`M${x + w * 0.63} ${topY - h * 0.05} l ${w * 0.14} 0 l ${-w * 0.02} ${h * 0.05} l ${-w * 0.1} 0 Z`} fill={env.pop} />
    </g>
  );
}

/** Grid label to the component that draws it. */
export const FURNITURE: Record<string, (props: PieceProps) => ReactElement> = {
  Window,
  Chair,
  Mirror,
  // Hobby
  "Desk and Desk chair": Desk,
  Shelfs: Shelf,
  "Coffee Table": CoffeeTable,
  // Kitchen
  Cupboard,
  Stove,
  Oven,
  Sink,
  Fridge,
  "Dining Table": DiningTable,
  // Bedroom
  Bed,
  "Dressing Table": DressingTable,
  "Side Table": SideTable,
  Dresser,
};
