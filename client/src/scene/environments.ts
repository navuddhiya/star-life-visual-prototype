import { lift, mix, shade } from "./palette";

/**
 * The six Human Design environments as material definitions.
 *
 * Sourced from `docs/source/STAR_LIFE_ENVIRONMENT_COLORS.md`, which gives each
 * environment a palette, a lighting temperature, wall and floor materials, an
 * exterior view and a feeling. Those are design instructions, so this file
 * carries all of them rather than the two accent colours it started with.
 *
 * `GAME_SHELL_UX_SPEC.md` §6: chrome *geometry* never changes by environment.
 * Since BRAND.md also caps the palette at three colours, the chrome accent is
 * constant too — everything here dresses the room, never the HUD.
 *
 * Every value is a flat colour. The spec rules out gradients, and so does the
 * brand guide; depth comes from separate shade tones, not from fades.
 */

export const ENVIRONMENT_KEYS = [
  "caves",
  "markets",
  "kitchens",
  "mountains",
  "valleys",
  "shores",
] as const;

export type EnvironmentKey = (typeof ENVIRONMENT_KEYS)[number];

export interface EnvironmentTokens {
  /** Which environment this is, so the window can draw its own view. */
  id: EnvironmentKey;
  label: string;
  /** One line on what the environment is for, shown during onboarding. */
  blurb: string;

  /** Back wall, its lower band, and the skirting line between wall and floor. */
  wall: string;
  wallLower: string;
  skirting: string;

  /** Floor plane and the band nearest the viewer. */
  floor: string;
  floorNear: string;

  /** Furniture: the lit face, the shaded face, and the line work. */
  wood: string;
  woodShade: string;
  line: string;

  /** Soft goods — upholstery, bedding, curtains. */
  fabric: string;
  fabricShade: string;

  /** Metal and glass fittings: handles, frames, lamp bodies. */
  metal: string;

  /** The environment's own colour, used on cushions, rugs, small objects. */
  pop: string;

  /** Seen through the window: sky band, land band, and a detail colour. */
  skyDay: string;
  landDay: string;
  detailDay: string;
  skyNight: string;
  landNight: string;

  /** Colour-temperature wash over the whole scene. */
  dayLight: string;
  /**
   * The room after dark — warm, not dark.
   *
   * This used to be a cold blue at heavy alpha, on the reasoning that night is
   * dark. Night outdoors is. A room with its lights on is the opposite: warmer
   * than daylight, barely dimmer, and it reads as night because the window is
   * black, not because the room is. Each of these is that environment's own
   * bulb temperature — 2700K in Caves is amber, 5500K in Mountains is nearly
   * white — which is the same source the daylight wash comes from.
   */
  nightLight: string;
  /** Interior glow behind glass: the oven door, and nothing else. */
  lampGlow: string;

  /**
   * The wall's own quiet pattern, and the specks of light in the air.
   *
   * Derived rather than authored — see the note at the foot of this file. A
   * storybook room is never a plain box, but a second authored colour per
   * environment is a second thing to keep in step with the first.
   */
  motif: string;
  mote: string;
}

const BASE: Record<EnvironmentKey, Omit<EnvironmentTokens, "motif" | "mote">> = {
  // Jewel tones, warm metals, 2700K amber. Forest at twilight, firelight.
  caves: {
    id: "caves",
    label: "Caves",
    blurb: "Safe, protected, intimate. Jewel tones and warm metal.",
    wall: "#4A3340",
    wallLower: "#3D2A35",
    skirting: "#2E1F28",
    floor: "#5A4032",
    floorNear: "#4A3428",
    wood: "#9A6A42",
    woodShade: "#754C2C",
    line: "#241722",
    fabric: "#1F6E5E",
    fabricShade: "#17544A",
    metal: "#E0B75A",
    pop: "#D9736B",
    skyDay: "#5B6B52",
    landDay: "#3C4A38",
    detailDay: "#8C9A6E",
    skyNight: "#141C2C",
    landNight: "#0D1420",
    dayLight: "rgba(255, 176, 84, 0.10)",
    // 2700K, the warmest of the six. Deeper than the rest because Caves is the
    // one dark environment: a bright amber over walls this dark ends up lighter
    // at night than the same room is by day.
    nightLight: "rgba(120, 66, 22, 0.24)",
    lampGlow: "rgba(255, 186, 96, 0.30)",
  },

  // Bright neutrals, coral/teal/yellow, 5000K. Bustling street.
  markets: {
    id: "markets",
    label: "Markets",
    blurb: "Stimulating and alive. Bright neutrals with vivid accents.",
    wall: "#F3E2CC",
    wallLower: "#E8D2B6",
    skirting: "#D4B896",
    floor: "#D9A87E",
    floorNear: "#C89268",
    wood: "#C88A55",
    woodShade: "#A66C3C",
    line: "#5A3A32",
    fabric: "#1F9E9E",
    fabricShade: "#15797A",
    metal: "#C6BCA8",
    pop: "#E36B5C",
    skyDay: "#BFD6E2",
    landDay: "#9BAEB8",
    detailDay: "#E8B84B",
    skyNight: "#232B3A",
    landNight: "#171D28",
    dayLight: "rgba(255, 253, 246, 0.10)",
    // 5000K. Bright and near-neutral, so it barely warms at all.
    nightLight: "rgba(228, 178, 108, 0.15)",
    lampGlow: "rgba(255, 226, 168, 0.26)",
  },

  // Terracotta, ochre, sage, emerald, 3500K. Botanical garden.
  kitchens: {
    id: "kitchens",
    label: "Kitchens",
    blurb: "Productive and transformative. Earth tones and growing things.",
    wall: "#F2E4C4",
    wallLower: "#E6D2A9",
    skirting: "#CDB489",
    floor: "#C69A6A",
    floorNear: "#B08556",
    wood: "#B87F4E",
    woodShade: "#92602F",
    line: "#4A3520",
    fabric: "#7E9B5E",
    fabricShade: "#5E7942",
    metal: "#B7AE9A",
    pop: "#D4713F",
    skyDay: "#C8DCC0",
    landDay: "#7E9B63",
    detailDay: "#E0A63C",
    skyNight: "#1D2822",
    landNight: "#141C18",
    dayLight: "rgba(255, 224, 168, 0.10)",
    // 3500K.
    nightLight: "rgba(217, 150, 66, 0.19)",
    lampGlow: "rgba(255, 214, 140, 0.28)",
  },

  // Cool neutrals, cool blues, 5500K. Mountain peaks, snow.
  mountains: {
    id: "mountains",
    label: "Mountains",
    blurb: "Spacious and clear. Cool neutrals and open air.",
    wall: "#E8EFF3",
    wallLower: "#D3DEE6",
    skirting: "#B4C4D0",
    floor: "#B9C7D2",
    floorNear: "#A3B4C2",
    wood: "#A9B6C0",
    woodShade: "#8695A2",
    line: "#33465A",
    fabric: "#2E6A72",
    fabricShade: "#1F4E56",
    metal: "#CBD4DA",
    pop: "#4E7FA8",
    skyDay: "#CFE4F2",
    landDay: "#A7BCCE",
    detailDay: "#FFFFFF",
    skyNight: "#182234",
    landNight: "#101828",
    dayLight: "rgba(242, 250, 255, 0.10)",
    // 5500K. The coolest bulb of the six; it dims more than it warms.
    nightLight: "rgba(198, 194, 176, 0.18)",
    lampGlow: "rgba(226, 238, 255, 0.22)",
  },

  // Beige, taupe, warm gold, 3000K. Valley, river, rolling hills.
  valleys: {
    id: "valleys",
    label: "Valleys",
    blurb: "Connected and grounded. Soft neutrals and warm gold.",
    wall: "#EFE3C2",
    wallLower: "#E0D0A6",
    skirting: "#C5B183",
    floor: "#C2A972",
    floorNear: "#AC9159",
    wood: "#A8834D",
    woodShade: "#83632F",
    line: "#3F3A1E",
    fabric: "#6E9B6A",
    fabricShade: "#4F7A4C",
    metal: "#CFC098",
    pop: "#D9A54E",
    skyDay: "#D6E2C4",
    landDay: "#93A86B",
    detailDay: "#7FA3C4",
    skyNight: "#1F2420",
    landNight: "#161A17",
    dayLight: "rgba(255, 236, 186, 0.10)",
    // 3000K, and the palette is already gold.
    nightLight: "rgba(221, 157, 68, 0.21)",
    lampGlow: "rgba(255, 208, 132, 0.28)",
  },

  // Cool greys, ocean blues, rose gold, 4000K. City meets ocean.
  shores: {
    id: "shores",
    label: "Shores",
    blurb: "Balanced and transitional. Cool grey, ocean, rose gold.",
    wall: "#E6EFEF",
    wallLower: "#D0E0E1",
    skirting: "#B0C8CA",
    floor: "#D8CDB4",
    floorNear: "#C6B99C",
    wood: "#B6A98C",
    woodShade: "#948868",
    line: "#2F5560",
    fabric: "#2E85A0",
    fabricShade: "#1F6479",
    metal: "#C4D2D4",
    pop: "#E08A6E",
    skyDay: "#BFD8E6",
    landDay: "#7FA4B8",
    detailDay: "#E4E9EC",
    skyNight: "#16202C",
    landNight: "#0E1720",
    dayLight: "rgba(246, 252, 255, 0.10)",
    // 4000K, warmed a little towards the rose gold in the palette.
    nightLight: "rgba(214, 162, 122, 0.18)",
    lampGlow: "rgba(255, 220, 198, 0.24)",
  },
};

/**
 * The line, tinted with the room's own colour.
 *
 * This is the single largest change in the whimsy pass and it costs nothing to
 * keep. Every room was outlined in near-black, and a near-black line is what
 * separates a technical drawing from an illustration: it belongs to no palette
 * and reads as absence rather than as a colour anybody chose. Pulling each
 * room's line towards its own accent makes the outline part of the picture —
 * a plum ink in Caves, a slate-blue one in Shores — which is how storybook
 * flat art has always done it.
 *
 * BRAND.md caps the palette at three colours *beyond the neutrals* and
 * requires flat fills and pastel, dyed-cloth tones. A tinted ink is a neutral
 * that has been chosen rather than defaulted, which the same document asks for
 * by name. Nothing here adds a hue: it borrows the one the room already has.
 */
const inkFor = (line: string, pop: string) => shade(mix(line, pop, 0.42), 0.12);

/**
 * The wall's pattern and the motes in the air.
 *
 * Both sit a long way towards the wall so they read as texture rather than as
 * a second object — BRAND.md's "texture over gradient", which is exactly the
 * licence a plain painted box needed.
 */
const motifFor = (pop: string, wall: string) => mix(pop, wall, 0.62);
const moteFor = (pop: string, wall: string) => lift(mix(pop, wall, 0.3), 0.24);

export const ENVIRONMENTS: Record<EnvironmentKey, EnvironmentTokens> = Object.fromEntries(
  ENVIRONMENT_KEYS.map((key) => {
    const base = BASE[key];
    return [
      key,
      {
        ...base,
        line: inkFor(base.line, base.pop),
        motif: motifFor(base.pop, base.wall),
        mote: moteFor(base.pop, base.wall),
      },
    ];
  }),
) as Record<EnvironmentKey, EnvironmentTokens>;
