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
}

/** Outline weight in design pixels — anime line work reads at this scale. */
const STROKE = 4;

// ---------------------------------------------------------------------------
// Window: an aperture, with the exterior behind it and a curtain that breathes
// ---------------------------------------------------------------------------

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
      {/* Sky, then land, then one detail — enough to read as a view. */}
      <rect x={ix} y={iy} width={iw} height={ih} fill={isNight ? env.skyNight : env.skyDay} />
      <rect x={ix} y={horizon} width={iw} height={iy + ih - horizon} fill={isNight ? env.landNight : env.landDay} />

      {!isNight && (
        <g fill={env.detailDay} opacity="0.9">
          <circle cx={ix + iw * 0.72} cy={iy + ih * 0.22} r={iw * 0.07} />
          <path d={`M${ix} ${horizon} L${ix + iw * 0.3} ${horizon - ih * 0.2} L${ix + iw * 0.58} ${horizon} Z`} />
        </g>
      )}
      {isNight && (
        <g fill="#F2EDE4" opacity="0.75">
          <circle cx={ix + iw * 0.74} cy={iy + ih * 0.18} r={iw * 0.035} />
          <circle cx={ix + iw * 0.32} cy={iy + ih * 0.12} r={iw * 0.015} />
          <circle cx={ix + iw * 0.52} cy={iy + ih * 0.3} r={iw * 0.012} />
        </g>
      )}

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

export function Chair({ rect, env }: PieceProps) {
  const { x, y, width: w, height: h } = rect;
  const seatY = y + h * 0.52;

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

/** Grid label to the component that draws it. */
export const FURNITURE: Record<string, (props: PieceProps) => ReactElement> = {
  Window,
  "Desk and Desk chair": Desk,
  Shelfs: Shelf,
  Chair,
  Mirror,
  "Coffee Table": CoffeeTable,
};
