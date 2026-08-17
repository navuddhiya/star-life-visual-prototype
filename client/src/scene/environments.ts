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
}

export const ENVIRONMENTS: Record<EnvironmentKey, EnvironmentTokens> = {
  // Jewel tones, warm metals, 2700K amber. Forest at twilight, firelight.
  caves: {
    id: "caves",
    label: "Caves",
    blurb: "Safe, protected, intimate. Jewel tones and warm metal.",
    wall: "#3E3129",
    wallLower: "#33271F",
    skirting: "#2A1F19",
    floor: "#2E231C",
    floorNear: "#261C16",
    wood: "#6B4C34",
    woodShade: "#4E3625",
    line: "#241811",
    fabric: "#1F5E52",
    fabricShade: "#164439",
    metal: "#C9A227",
    pop: "#7A3350",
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
    wall: "#F0E8DA",
    wallLower: "#E2D7C4",
    skirting: "#CFC0A9",
    floor: "#D6C4A8",
    floorNear: "#C6B192",
    wood: "#C09B72",
    woodShade: "#A07D57",
    line: "#5A4632",
    fabric: "#1F9E9E",
    fabricShade: "#167A7A",
    metal: "#B9BDC2",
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
    wall: "#E3D2B8",
    wallLower: "#D2BD9D",
    skirting: "#B8A083",
    floor: "#B08D66",
    floorNear: "#9C7A55",
    wood: "#8E6A47",
    woodShade: "#6F5134",
    line: "#3F2E1E",
    fabric: "#7E8F63",
    fabricShade: "#5F6E49",
    metal: "#A8A093",
    pop: "#C2683F",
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
    wall: "#EEF2F5",
    wallLower: "#DDE4EA",
    skirting: "#C6D0D8",
    floor: "#C9D2D9",
    floorNear: "#B6C1CA",
    wood: "#B3BCC5",
    woodShade: "#95A1AC",
    line: "#4E5A66",
    fabric: "#7FA0BC",
    fabricShade: "#5F7F9A",
    metal: "#C4CCD3",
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
    wall: "#E9DDC6",
    wallLower: "#D9C9AC",
    skirting: "#C0AC8C",
    floor: "#BCA079",
    floorNear: "#A88C67",
    wood: "#9E8259",
    woodShade: "#7E6543",
    line: "#3D3222",
    fabric: "#B08F5E",
    fabricShade: "#8D7047",
    metal: "#C7B48C",
    pop: "#C29A3F",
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
    wall: "#E5E9EB",
    wallLower: "#D3DADD",
    skirting: "#BAC4C9",
    floor: "#B7C1C6",
    floorNear: "#A5B0B6",
    wood: "#9DA9B0",
    woodShade: "#828F96",
    line: "#42505A",
    fabric: "#2E6E8E",
    fabricShade: "#22536B",
    metal: "#C98F7A",
    pop: "#C98F7A",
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
