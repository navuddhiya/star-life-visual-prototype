/**
 * The six Human Design environments as solid design tokens.
 *
 * `GAME_SHELL_UX_SPEC.md` §6: chrome *geometry* never changes by environment,
 * only its accents. Every value here is a flat colour — the spec rules out
 * gradients, glass and gloss.
 *
 * Semantic colour is deliberately absent from this file. Wellbeing and the
 * Ketu/Rahu poles live in `tokens.css` and stay constant across all six
 * environments, so "how am I doing" never changes meaning with the room's vibe.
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
  label: string;
  /** One line on what the environment is for, shown during onboarding. */
  blurb: string;
  /** Chrome accent — hotspot rings, selected indicators. */
  accent: string;
  /** The thin edge colour that sits against the accent. */
  accentEdge: string;
  /** Scene: back wall, its shaded band, and the floor. */
  wall: string;
  wallShade: string;
  floor: string;
  /** Scene: furniture body and its shaded face. */
  furniture: string;
  furnitureShade: string;
  /** What appears through the window aperture. */
  exteriorDay: string;
  exteriorNight: string;
  /** Colour-temperature wash over the whole scene. */
  dayLight: string;
  nightLight: string;
}

export const ENVIRONMENTS: Record<EnvironmentKey, EnvironmentTokens> = {
  caves: {
    label: "Caves",
    blurb: "Safe, protected, intimate. Jewel tones and warm metal.",
    accent: "#2E9E7B",
    accentEdge: "#C9A227",
    wall: "#3A2E28",
    wallShade: "#2C221D",
    floor: "#241B17",
    furniture: "#5A4436",
    furnitureShade: "#42322A",
    exteriorDay: "#6E7A5E",
    exteriorNight: "#1B2230",
    dayLight: "rgba(255, 183, 92, 0.10)",
    nightLight: "rgba(28, 32, 58, 0.42)",
  },
  markets: {
    label: "Markets",
    blurb: "Stimulating and alive. Bright neutrals with vivid accents.",
    accent: "#1F9E9E",
    accentEdge: "#E36B5C",
    wall: "#EFE7DA",
    wallShade: "#DED3C2",
    floor: "#C9B79E",
    furniture: "#B9A184",
    furnitureShade: "#9C8468",
    exteriorDay: "#9FB8C4",
    exteriorNight: "#2B3340",
    dayLight: "rgba(255, 252, 245, 0.10)",
    nightLight: "rgba(30, 36, 56, 0.40)",
  },
  kitchens: {
    label: "Kitchens",
    blurb: "Productive and transformative. Earth tones and green.",
    accent: "#C2683F",
    accentEdge: "#8AA07A",
    wall: "#E0CDB6",
    wallShade: "#CDB79C",
    floor: "#A98C6B",
    furniture: "#8C6A4A",
    furnitureShade: "#71543A",
    exteriorDay: "#7E9B63",
    exteriorNight: "#232E27",
    dayLight: "rgba(255, 226, 176, 0.10)",
    nightLight: "rgba(32, 34, 44, 0.40)",
  },
  mountains: {
    label: "Mountains",
    blurb: "Spacious and clear. Cool neutrals, open air.",
    accent: "#4E7FA8",
    accentEdge: "#B8C2CC",
    wall: "#EDF1F4",
    wallShade: "#D8E0E7",
    floor: "#BFC9D2",
    furniture: "#A9B5C0",
    furnitureShade: "#8D9BA8",
    exteriorDay: "#C6DCEA",
    exteriorNight: "#1E2836",
    dayLight: "rgba(240, 250, 255, 0.10)",
    nightLight: "rgba(24, 32, 50, 0.42)",
  },
  valleys: {
    label: "Valleys",
    blurb: "Connected and grounded. Soft neutrals and warm gold.",
    accent: "#C29A3F",
    accentEdge: "#9E8E7A",
    wall: "#E8DCC8",
    wallShade: "#D5C6AD",
    floor: "#B49A76",
    furniture: "#9C825F",
    furnitureShade: "#7F684A",
    exteriorDay: "#93A86B",
    exteriorNight: "#252A24",
    dayLight: "rgba(255, 236, 190, 0.10)",
    nightLight: "rgba(30, 32, 44, 0.40)",
  },
  shores: {
    label: "Shores",
    blurb: "Balanced and transitional. Cool grey, ocean, rose gold.",
    accent: "#2E6E8E",
    accentEdge: "#C98F7A",
    wall: "#E2E6E8",
    wallShade: "#CBD3D7",
    floor: "#AFB9BE",
    furniture: "#98A5AC",
    furnitureShade: "#7C8A92",
    exteriorDay: "#A8C6D4",
    exteriorNight: "#1C2733",
    dayLight: "rgba(246, 252, 255, 0.10)",
    nightLight: "rgba(22, 30, 46, 0.42)",
  },
};
