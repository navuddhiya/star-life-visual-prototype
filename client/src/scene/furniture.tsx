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

// ---------------------------------------------------------------------------
// Window: an aperture, with the exterior behind it and a curtain that breathes
// ---------------------------------------------------------------------------

/**
 * What each environment actually looks like out of the window.
 *
 * `STAR_LIFE_ENVIRONMENT_COLORS.md` gives every environment its own exterior —
 * forest at twilight, a market street, a botanical garden, mountain peaks, a
 * valley with a river, where the city meets the ocean. A generic circle and
 * triangle was doing none of that work.
 */
function WindowView({ ix, iy, iw, ih, env }: { ix: number; iy: number; iw: number; ih: number; env: EnvironmentTokens }) {
  const horizon = iy + ih * 0.58;
  const detail = env.detailDay;
  const land = env.landDay;

  switch (env.id) {
    // Conifers against a twilight sky, mist between the trunks.
    case "caves": {
      const trees = [0.08, 0.26, 0.44, 0.63, 0.82];
      return (
        <g>
          {trees.map((t, i) => {
            const cx = ix + iw * t;
            const top = horizon - ih * (0.34 + (i % 3) * 0.08);
            return (
              <path
                key={i}
                d={`M${cx} ${top} L${cx + iw * 0.075} ${horizon + ih * 0.06} L${cx - iw * 0.075} ${horizon + ih * 0.06} Z`}
                fill={i % 2 ? land : detail}
                opacity={0.9}
              />
            );
          })}
          <rect x={ix} y={horizon - ih * 0.06} width={iw} height={ih * 0.07} fill="#F2EDE4" opacity="0.18" />
        </g>
      );
    }

    // Stalls with awnings, and the buildings behind them.
    case "markets": {
      return (
        <g>
          <rect x={ix + iw * 0.05} y={horizon - ih * 0.4} width={iw * 0.22} height={ih * 0.4} fill={land} />
          <rect x={ix + iw * 0.32} y={horizon - ih * 0.52} width={iw * 0.26} height={ih * 0.52} fill={land} opacity="0.85" />
          <rect x={ix + iw * 0.64} y={horizon - ih * 0.34} width={iw * 0.28} height={ih * 0.34} fill={land} />
          {/* Awnings */}
          <path d={`M${ix + iw * 0.1} ${horizon - ih * 0.1} l ${iw * 0.3} 0 l ${-iw * 0.04} ${ih * 0.08} l ${-iw * 0.22} 0 Z`} fill={detail} />
          <path d={`M${ix + iw * 0.55} ${horizon - ih * 0.08} l ${iw * 0.3} 0 l ${-iw * 0.04} ${ih * 0.07} l ${-iw * 0.22} 0 Z`} fill={env.pop} />
        </g>
      );
    }

    // Layered foliage and one flower.
    case "kitchens": {
      return (
        <g>
          <ellipse cx={ix + iw * 0.24} cy={horizon - ih * 0.08} rx={iw * 0.28} ry={ih * 0.26} fill={land} />
          <ellipse cx={ix + iw * 0.68} cy={horizon - ih * 0.14} rx={iw * 0.32} ry={ih * 0.3} fill={land} opacity="0.85" />
          <ellipse cx={ix + iw * 0.46} cy={horizon + ih * 0.02} rx={iw * 0.24} ry={ih * 0.2} fill={detail} opacity="0.55" />
          <circle cx={ix + iw * 0.76} cy={horizon - ih * 0.3} r={iw * 0.05} fill={env.pop} />
        </g>
      );
    }

    // Peaks with snow caps.
    case "mountains": {
      const peak = (cx: number, top: number, half: number) => (
        <g>
          <path d={`M${cx} ${top} L${cx + half} ${horizon} L${cx - half} ${horizon} Z`} fill={land} />
          <path d={`M${cx} ${top} L${cx + half * 0.32} ${top + ih * 0.14} L${cx - half * 0.32} ${top + ih * 0.14} Z`} fill={detail} />
        </g>
      );
      return (
        <g>
          {peak(ix + iw * 0.28, horizon - ih * 0.46, iw * 0.3)}
          {peak(ix + iw * 0.7, horizon - ih * 0.34, iw * 0.26)}
        </g>
      );
    }

    // Rolling hills with a river running down through them.
    case "valleys": {
      return (
        <g>
          <path d={`M${ix} ${horizon} q ${iw * 0.26} ${-ih * 0.3} ${iw * 0.52} 0 Z`} fill={land} />
          <path d={`M${ix + iw * 0.42} ${horizon} q ${iw * 0.3} ${-ih * 0.26} ${iw * 0.58} 0 Z`} fill={land} opacity="0.82" />
          <path
            d={`M${ix + iw * 0.46} ${horizon} q ${-iw * 0.06} ${ih * 0.2} ${iw * 0.04} ${ih * 0.42}`}
            stroke={detail}
            strokeWidth={iw * 0.06}
            fill="none"
          />
        </g>
      );
    }

    // Water to the horizon, a few buildings at the edge of it.
    case "shores": {
      return (
        <g>
          <rect x={ix} y={horizon} width={iw} height={iy + ih - horizon} fill={land} />
          <rect x={ix + iw * 0.06} y={horizon - ih * 0.3} width={iw * 0.1} height={ih * 0.3} fill={detail} opacity="0.8" />
          <rect x={ix + iw * 0.2} y={horizon - ih * 0.42} width={iw * 0.09} height={ih * 0.42} fill={detail} opacity="0.65" />
          <rect x={ix + iw * 0.33} y={horizon - ih * 0.24} width={iw * 0.08} height={ih * 0.24} fill={detail} opacity="0.8" />
          {/* Two lines of swell */}
          <path d={`M${ix} ${horizon + ih * 0.14} q ${iw * 0.12} ${-ih * 0.03} ${iw * 0.24} 0 t ${iw * 0.24} 0 t ${iw * 0.24} 0`} stroke="#F2EDE4" strokeWidth={ih * 0.012} fill="none" opacity="0.5" />
          <path d={`M${ix} ${horizon + ih * 0.28} q ${iw * 0.14} ${-ih * 0.03} ${iw * 0.28} 0 t ${iw * 0.28} 0`} stroke="#F2EDE4" strokeWidth={ih * 0.012} fill="none" opacity="0.35" />
        </g>
      );
    }
  }
}

export function Window({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const inset = w * 0.09;
  const ix = x + inset;
  const iy = y + inset;
  const iw = w - inset * 2;
  const ih = h - inset * 2;
  const horizon = iy + ih * 0.58;

  return (
    <g>
      <rect x={ix} y={iy} width={iw} height={ih} fill={isNight ? env.skyNight : env.skyDay} />
      <rect x={ix} y={horizon} width={iw} height={iy + ih - horizon} fill={isNight ? env.landNight : env.landDay} />

      {/* The view is clipped to the aperture so nothing spills onto the wall. */}
      <clipPath id={`sl-win-${env.id}-${Math.round(x)}-${Math.round(y)}`}>
        <rect x={ix} y={iy} width={iw} height={ih} />
      </clipPath>
      <g clipPath={`url(#sl-win-${env.id}-${Math.round(x)}-${Math.round(y)})`}>
        {!isNight && <WindowView ix={ix} iy={iy} iw={iw} ih={ih} env={env} />}
        {isNight && (
          <g fill="#F2EDE4" opacity="0.75">
            <circle cx={ix + iw * 0.74} cy={iy + ih * 0.18} r={iw * 0.035} />
            <circle cx={ix + iw * 0.32} cy={iy + ih * 0.12} r={iw * 0.015} />
            <circle cx={ix + iw * 0.52} cy={iy + ih * 0.3} r={iw * 0.012} />
            <circle cx={ix + iw * 0.18} cy={iy + ih * 0.34} r={iw * 0.011} />
          </g>
        )}
      </g>

      {/* Frame and mullions. */}
      <rect x={ix} y={iy} width={iw} height={ih} fill="none" stroke={env.wood} strokeWidth={inset} />
      <rect x={ix} y={iy} width={iw} height={ih} fill="none" stroke={env.line} strokeWidth={STROKE} />
      <line x1={ix + iw / 2} y1={iy} x2={ix + iw / 2} y2={iy + ih} stroke={env.line} strokeWidth={STROKE * 0.75} />
      <line x1={ix} y1={iy + ih * 0.45} x2={ix + iw} y2={iy + ih * 0.45} stroke={env.line} strokeWidth={STROKE * 0.75} />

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

      {/* Journal, open */}
      <g strokeWidth={STROKE * 0.6}>
        <path d={`M${x + w * 0.14} ${topY} l ${w * 0.1} ${-h * 0.03} l ${w * 0.1} ${h * 0.03} l ${-w * 0.1} ${h * 0.025} Z`} fill="#F2EDE4" />
        <line x1={x + w * 0.24} y1={topY - h * 0.03} x2={x + w * 0.24} y2={topY + h * 0.025} />
      </g>

      {/* Lamp — the light source that carries the room at night */}
      <g>
        <rect x={x + w * 0.42} y={topY - h * 0.06} width={w * 0.03} height={h * 0.06} fill={env.metal} />
        <path
          d={`M${x + w * 0.36} ${topY - h * 0.06} l ${w * 0.135} 0 l ${-w * 0.03} ${-h * 0.09} l ${-w * 0.075} 0 Z`}
          fill={env.pop}
        />
      </g>
      {isNight && (
        <circle
          className="sl-lamp-glow"
          cx={x + w * 0.435}
          cy={topY - h * 0.04}
          r={w * 0.3}
          fill={env.lampGlow}
          stroke="none"
        />
      )}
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

/**
 * The Kitchen worktop, in design pixels.
 *
 * The grid puts the Stove on row 5 and the Sink on rows 7-9, so drawn strictly
 * inside their own rectangles the hob landed 229px above the sink counter and
 * a real kitchen does not look like that. One worktop line, taken from the top
 * of the stove row, and both pieces build down from it.
 */
const KITCHEN_COUNTER_Y = 491;

/** Hob with a pot, which is where the steam comes from. */
export function Stove({ rect, env }: PieceProps) {
  const { x, width: w } = rect;
  // Fills from the worktop down to where the oven starts, so it does not float.
  const top = KITCHEN_COUNTER_Y;
  const depth = 98;
  const ringR = w * 0.09;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.02} y={top} width={w * 0.96} height={depth} fill={env.metal} />
      <circle cx={x + w * 0.28} cy={top + depth * 0.5} r={ringR} fill={env.woodShade} />
      <circle cx={x + w * 0.72} cy={top + depth * 0.5} r={ringR} fill={env.woodShade} />

      {/* Pot, sitting on the near ring rather than hovering over it */}
      <rect x={x + w * 0.12} y={top - 66} width={w * 0.32} height={66} rx={w * 0.03} fill={env.pop} />
      <rect x={x + w * 0.09} y={top - 82} width={w * 0.38} height={20} rx={8} fill={env.metal} />

      <g className="sl-steam" stroke="#F2EDE4" strokeWidth={STROKE * 0.8} fill="none" strokeLinecap="round">
        <path style={{ animationDelay: "0s" }} d={`M${x + w * 0.18} ${top - 92} q ${w * 0.04} -34 0 -68`} />
        <path style={{ animationDelay: "1.3s" }} d={`M${x + w * 0.27} ${top - 92} q ${-w * 0.04} -38 0 -76`} />
        <path style={{ animationDelay: "2.4s" }} d={`M${x + w * 0.36} ${top - 92} q ${w * 0.04} -30 0 -60`} />
      </g>
    </g>
  );
}

/** Oven below the hob, glowing when the room is dark. */
export function Oven({ rect, env, isNight }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.06} y={y} width={w * 0.88} height={h * 0.94} fill={env.metal} />
      <rect x={x + w * 0.14} y={y + h * 0.14} width={w * 0.72} height={h * 0.5} rx={w * 0.03} fill={env.line} opacity="0.8" />
      {isNight && (
        <rect
          className="sl-lamp-glow"
          x={x + w * 0.16}
          y={y + h * 0.16}
          width={w * 0.68}
          height={h * 0.46}
          rx={w * 0.03}
          fill={env.lampGlow}
          stroke="none"
        />
      )}
      <rect x={x + w * 0.14} y={y + h * 0.04} width={w * 0.72} height={h * 0.05} rx={h * 0.02} fill={env.woodShade} />
      <circle cx={x + w * 0.24} cy={y + h * 0.76} r={w * 0.05} fill={env.woodShade} />
      <circle cx={x + w * 0.42} cy={y + h * 0.76} r={w * 0.05} fill={env.woodShade} />
    </g>
  );
}

/** Sink under the window, sharing the worktop line with the hob. */
export function Sink({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const counterY = KITCHEN_COUNTER_Y;
  const bottom = y + h;
  const counterH = 40;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      {/* Cabinet first, so the worktop sits on top of it */}
      <rect x={x + w * 0.06} y={counterY + counterH} width={w * 0.88} height={bottom - counterY - counterH} fill={env.wood} />
      <line x1={x + w * 0.5} y1={counterY + counterH} x2={x + w * 0.5} y2={bottom} />
      <rect x={x + w * 0.02} y={counterY} width={w * 0.96} height={counterH} fill={env.woodShade} />
      {/* Basin set into the worktop */}
      <rect x={x + w * 0.2} y={counterY + 8} width={w * 0.52} height={counterH - 16} rx={8} fill={env.metal} />
      {/* Tap rising behind it */}
      <path
        d={`M${x + w * 0.5} ${counterY} l 0 -76 q 0 -26 ${w * 0.13} -26 l 0 26`}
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
export function DiningTable({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const topY = y + h * 0.38;

  return (
    <g stroke={env.line} strokeWidth={STROKE} strokeLinejoin="round">
      <rect x={x + w * 0.02} y={topY} width={w * 0.96} height={h * 0.08} rx={h * 0.02} fill={env.wood} />
      <rect x={x + w * 0.12} y={topY + h * 0.08} width={w * 0.07} height={h * 0.44} fill={env.woodShade} />
      <rect x={x + w * 0.81} y={topY + h * 0.08} width={w * 0.07} height={h * 0.44} fill={env.woodShade} />
      {/* Fruit bowl */}
      <path d={`M${x + w * 0.36} ${topY - h * 0.02} l ${w * 0.28} 0 l ${-w * 0.05} ${h * 0.08} l ${-w * 0.18} 0 Z`} fill={env.fabric} />
      <circle cx={x + w * 0.44} cy={topY - h * 0.05} r={w * 0.045} fill={env.pop} strokeWidth={STROKE * 0.6} />
      <circle cx={x + w * 0.54} cy={topY - h * 0.05} r={w * 0.045} fill={env.detailDay} strokeWidth={STROKE * 0.6} />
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

      {/* Lamp */}
      <rect x={x + w * 0.46} y={topY - h * 0.14} width={w * 0.05} height={h * 0.14} fill={env.metal} />
      <path
        d={`M${x + w * 0.34} ${topY - h * 0.14} l ${w * 0.29} 0 l ${-w * 0.06} ${-h * 0.14} l ${-w * 0.17} 0 Z`}
        fill={env.pop}
      />
      {isNight && (
        <circle
          className="sl-lamp-glow"
          cx={x + w * 0.485}
          cy={topY - h * 0.12}
          r={w * 0.6}
          fill={env.lampGlow}
          stroke="none"
        />
      )}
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
