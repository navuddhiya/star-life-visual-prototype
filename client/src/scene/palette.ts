/**
 * Colouring ladders for the character.
 *
 * Both of these are the player's choice and neither is derived from the chart —
 * see the note at the top of `domain/appearance.ts`. They are ordered rather
 * than named so the mirror can present them as a row of swatches without
 * labelling anybody's skin.
 */

export const SKIN_TONES = [
  "#F0D2BC",
  "#DCA87E",
  "#C08A5C",
  "#A9714B",
  "#8A5636",
  "#6B4028",
  "#4A2C1B",
] as const;

/**
 * Hair, the ones that grow and the ones that come out of a bottle.
 *
 * Naturals first so the ladder still reads as a ladder, then the dyed ones.
 * Both halves are equally real to whoever is choosing — plenty of people have
 * teal hair, and an app that offered eight browns and stopped would be making
 * a claim about who it was drawn for.
 */
export const HAIR_COLOURS = [
  // Grown.
  "#241A16",
  "#3E2A1E",
  "#6B4A2E",
  "#A0603A",
  "#B5462A",
  "#C9A05A",
  "#E3C98F",
  "#8E8C86",
  "#DCD8CE",
  // Dyed.
  "#2A2E48",
  "#8B1E3F",
  "#A8342E",
  "#C4552A",
  "#6E3F8F",
  "#C05A9E",
  "#E08AB4",
  "#2E7F86",
  "#3A5FBF",
  "#4E8F4A",
] as const;

/**
 * Eyes. Same principle, and the same order: the ones people are born with,
 * then the ones people put in.
 */
export const EYE_COLOURS = [
  // Born.
  "#3A2418",
  "#6B4423",
  "#8C6A3F",
  "#8A8B5C",
  "#5E7F52",
  "#4E7FA8",
  "#7E8F96",
  "#2C2C30",
  // Otherwise.
  "#7A4FA8",
  "#2E8F8A",
  "#C4923A",
  "#B84A6A",
  "#B0B7BE",
  "#A83030",
] as const;

/**
 * Cloth. Wider than the other two ladders because clothes are the one thing
 * here anybody actually chooses freely, and it stays off the chrome's three
 * so an outfit never competes with the interface for the same hue.
 */
export const OUTFIT_COLOURS = [
  "#B8503F",
  "#C97F3A",
  "#D9A54E",
  "#7E8F63",
  "#3F7A6E",
  "#4E6E9E",
  "#6B5A93",
  "#B0708A",
  "#E4DCCB",
  "#8A8375",
  "#3A3A3E",
] as const;

const clampIndex = (index: number, length: number) => Math.max(0, Math.min(length - 1, Math.round(index)));

export const skinAt = (index: number) => SKIN_TONES[clampIndex(index, SKIN_TONES.length)]!;
export const hairAt = (index: number) => HAIR_COLOURS[clampIndex(index, HAIR_COLOURS.length)]!;
export const outfitAt = (index: number) => OUTFIT_COLOURS[clampIndex(index, OUTFIT_COLOURS.length)]!;
export const eyeAt = (index: number) => EYE_COLOURS[clampIndex(index, EYE_COLOURS.length)]!;

/** Mix a hex colour towards another. `amount` 0 leaves it, 1 replaces it. */
export function mix(hex: string, towards: string, amount: number): string {
  const parse = (value: string) => value.slice(1).match(/../g)!.map((pair) => parseInt(pair, 16));
  const [r, g, b] = parse(hex);
  const [tr, tg, tb] = parse(towards);
  const blend = (a: number, t: number) => Math.round(a + (t - a) * amount);
  return `#${[blend(r!, tr!), blend(g!, tg!), blend(b!, tb!)]
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** The shaded side of a lit surface. Depth is a second tone, never a fade. */
export const shade = (hex: string, amount = 0.22) => mix(hex, "#1A1109", amount);
export const lift = (hex: string, amount = 0.18) => mix(hex, "#F6F1E8", amount);
