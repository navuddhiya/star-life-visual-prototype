/**
 * The room as a box, seen down its axis.
 *
 * `STAR_LIFE_COMPLETE-LayoutGrid.csv` is a flat elevation: furniture rectangles
 * on a 1920×1080 canvas with the floor as a band across the bottom. Drawn
 * literally — which is what the scene did until now — it reads as a diagram.
 * Pieces are pasted on a wall, nothing stands in a space, and no amount of
 * shading fixes that, because the geometry itself carries no depth.
 *
 * So the grid keeps saying *where* a piece is and this file says *how far away*
 * it is. The room's frame is interpolated between the back wall and the viewer;
 * each piece is drawn into the frame at its own depth. Nearer pieces come out
 * larger and lower on screen, which is the whole of one-point perspective.
 *
 * Hotspots and action bubbles run through the same projection as the furniture.
 * A hotspot cannot drift off the thing it belongs to, because there is only one
 * function that decides where anything ends up.
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1080;

/**
 * Where furniture stands in the grid.
 *
 * Not the same as the line the old flat scene shaded as "floor", which was at
 * 734 — that was a background choice, not a statement about geometry. The grid
 * is eleven rows and its pieces bottom out at the tenth, so 982 is the ground
 * and the strip below it is foreground floor. Measuring height from 734 made
 * every floor-standing piece taller than the room it stands in.
 */
export const FLAT_GROUND_Y = 982;

/** The back wall, in screen coordinates. Everything else derives from it. */
export const BACK = { x0: 196, x1: 1724, ceilY: 128, floorY: 636 } as const;

/**
 * Vertical foreshortening, relative to horizontal.
 *
 * The grid is not drawn to a single scale — it gives the room 982 units of
 * height and 1920 of width, which is a squarer room than a 16:9 screen. This
 * reconciles the two so a piece keeps its proportions as it comes forward.
 * Derived rather than guessed: it is the back wall's height over the grid's
 * height, at the back wall's own horizontal scale.
 */
const VERTICAL_SCALE = (BACK.floorY - BACK.ceilY) / (FLAT_GROUND_Y * ((BACK.x1 - BACK.x0) / DESIGN_WIDTH));

export interface Frame {
  /** Left and right of the room at this depth. */
  x0: number;
  x1: number;
  /** Ceiling and floor lines at this depth. */
  ceilY: number;
  floorY: number;
  /** How much a grid unit is worth here, horizontally. */
  scale: number;
}

/** `t` runs 0 at the back wall to 1 at the viewer. */
export function frameAt(t: number): Frame {
  const x0 = BACK.x0 * (1 - t);
  const x1 = BACK.x1 + (DESIGN_WIDTH - BACK.x1) * t;
  return {
    x0,
    x1,
    ceilY: BACK.ceilY * (1 - t),
    floorY: BACK.floorY + (DESIGN_HEIGHT - BACK.floorY) * t,
    scale: (x1 - x0) / DESIGN_WIDTH,
  };
}

/**
 * A grid rectangle, placed in the room at depth `t`.
 *
 * A piece stands on the floor at its own depth unless the grid lifts it: the
 * hob sits on a worktop and a window is up the wall, and both are expressed in
 * the grid as a rectangle that stops short of the floor line. That gap is
 * carried through the projection so a raised thing stays raised.
 */
export function project(rect: Rect, t: number): Rect {
  const frame = frameAt(t);
  const vertical = frame.scale * VERTICAL_SCALE;
  const lift = Math.max(0, FLAT_GROUND_Y - (rect.y + rect.height));
  const height = rect.height * vertical;

  return {
    x: frame.x0 + rect.x * frame.scale,
    y: frame.floorY - lift * vertical - height,
    width: rect.width * frame.scale,
    height,
  };
}

/** What a grid unit is worth vertically at this depth. */
export function verticalAt(t: number): number {
  return frameAt(t).scale * VERTICAL_SCALE;
}

/** A single grid y, projected. Used for the horizon behind the windows. */
export function projectY(flatY: number, t: number): number {
  const frame = frameAt(t);
  return frame.floorY - (FLAT_GROUND_Y - flatY) * frame.scale * VERTICAL_SCALE;
}

/**
 * Places the 5760-wide exterior behind a window in the back wall.
 *
 * The three rooms are slices of one landscape, and the windows are viewports
 * onto it. With the room projected, that world has to be projected with it or
 * the horizon would sit at a different height in each aperture — so the whole
 * thing is drawn in grid coordinates and moved into place by one transform,
 * offset by the room you are standing in.
 */
export function worldTransform(roomIndex: number): string {
  const frame = frameAt(0);
  const vertical = frame.scale * VERTICAL_SCALE;
  const x = frame.x0 - roomIndex * DESIGN_WIDTH * frame.scale;
  const y = frame.floorY - FLAT_GROUND_Y * vertical;
  return `translate(${x} ${y}) scale(${frame.scale} ${vertical})`;
}

/**
 * How far into the room each piece stands.
 *
 * The grid cannot say this — it is an elevation, so a wardrobe against the wall
 * and an armchair in the middle of the floor occupy the same plane in it. These
 * are the one thing in the scene that is a judgement rather than a derivation,
 * which is why they live in a single table instead of being scattered through
 * sixteen drawings.
 */
export const DEPTH: Record<string, number> = {
  // Fixed to the back wall.
  Window: 0,
  Mirror: 0,
  Shelfs: 0.02,

  // Standing against it.
  Cupboard: 0.05,
  Fridge: 0.05,
  Oven: 0.05,
  Stove: 0.05,
  Sink: 0.05,
  Dresser: 0.06,
  "Dressing Table": 0.09,

  // Out in the room.
  "Desk and Desk chair": 0.22,
  "Side Table": 0.3,
  Bed: 0.36,
  "Dining Table": 0.42,
  Chair: 0.47,
  "Coffee Table": 0.52,
};

/** Depth for anything the table does not name — mid-room, and visible. */
export const DEFAULT_DEPTH = 0.2;

export function depthOf(label: string | undefined): number {
  return (label === undefined ? undefined : DEPTH[label]) ?? DEFAULT_DEPTH;
}

/** The room's own surfaces, as SVG path data. */
export function roomPaths() {
  const { x0, x1, ceilY, floorY } = BACK;
  return {
    backWall: `M${x0} ${ceilY} H${x1} V${floorY} H${x0} Z`,
    floor: `M${x0} ${floorY} H${x1} L${DESIGN_WIDTH} ${DESIGN_HEIGHT} H0 Z`,
    ceiling: `M${x0} ${ceilY} H${x1} L${DESIGN_WIDTH} 0 H0 Z`,
    leftWall: `M0 0 L${x0} ${ceilY} V${floorY} L0 ${DESIGN_HEIGHT} Z`,
    rightWall: `M${DESIGN_WIDTH} 0 L${x1} ${ceilY} V${floorY} L${DESIGN_WIDTH} ${DESIGN_HEIGHT} Z`,
  };
}

/**
 * A quad on the floor, between two depths and two fractions of the room's
 * width. Used for the rug, and for anything else that lies flat.
 */
export function floorQuad(tNear: number, tFar: number, from: number, to: number): string {
  const near = frameAt(tNear);
  const far = frameAt(tFar);
  const px = (frame: Frame, f: number) => frame.x0 + (frame.x1 - frame.x0) * f;
  return [
    `M${px(far, from)} ${far.floorY}`,
    `L${px(far, to)} ${far.floorY}`,
    `L${px(near, to)} ${near.floorY}`,
    `L${px(near, from)} ${near.floorY}`,
    "Z",
  ].join(" ");
}
