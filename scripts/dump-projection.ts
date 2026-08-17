/**
 * Prints where every piece and hotspot lands once the room is projected.
 *
 * The scene is geometry, and geometry is checkable without looking at it. This
 * is how a piece poking through the ceiling or a hotspot sitting off its own
 * furniture gets caught before it reaches a screen.
 */

import layoutJson from "../client/src/content/generated/layout.json";
import { BACK, DESIGN_HEIGHT, DESIGN_WIDTH, depthOf, project } from "../client/src/scene/perspective";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface RoomLayout {
  scenery: Array<{ label: string; rect: Rect }>;
  stations: Record<string, Rect>;
  stationLabels: Record<string, string>;
}

const layout = layoutJson as unknown as Record<string, RoomLayout>;
const r = (n: number) => Math.round(n);

console.log(`back wall  x ${BACK.x0}..${BACK.x1}   y ${BACK.ceilY}..${BACK.floorY}`);
console.log(`stage      ${DESIGN_WIDTH} x ${DESIGN_HEIGHT}\n`);

let problems = 0;

for (const [room, data] of Object.entries(layout)) {
  console.log(`=== ${room} ===`);

  for (const { label, rect } of [...data.scenery].sort((a, b) => depthOf(a.label) - depthOf(b.label))) {
    const t = depthOf(label);
    const box = project(rect, t);
    const flags: string[] = [];
    if (box.y < -10) flags.push("ABOVE CEILING");
    if (box.y + box.height > DESIGN_HEIGHT + 10) flags.push("BELOW STAGE");
    if (box.x < -10 || box.x + box.width > DESIGN_WIDTH + 10) flags.push("OFF SIDE");
    if (flags.length) problems += 1;
    console.log(
      `  ${label.padEnd(20)} t=${t.toFixed(2)}  x ${r(box.x)}..${r(box.x + box.width)}  y ${r(box.y)}..${r(box.y + box.height)}  ${flags.join(" ")}`,
    );
  }

  console.log("  -- hotspots --");
  for (const [station, rect] of Object.entries(data.stations)) {
    const label = data.stationLabels[station];
    const box = project(rect, depthOf(label));
    const cx = r(box.x + box.width / 2);
    const cy = r(box.y + box.height / 2);
    const off = cx < 40 || cx > DESIGN_WIDTH - 40 || cy < 40 || cy > DESIGN_HEIGHT - 40;
    if (off) problems += 1;
    console.log(
      `  ${station.padEnd(20)} on ${(label ?? "-").padEnd(20)} centre ${cx},${cy}  ${off ? "OFF STAGE" : ""}`,
    );
  }
  console.log("");
}

console.log(problems ? `${problems} problem(s)` : "no problems");
