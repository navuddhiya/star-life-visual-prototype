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

export const HAIR_COLOURS = [
  "#241A16",
  "#3E2A1E",
  "#6B4A2E",
  "#A0603A",
  "#C9A05A",
  "#8E8C86",
  "#2A2E48",
] as const;

const clampIndex = (index: number, length: number) => Math.max(0, Math.min(length - 1, Math.round(index)));

export const skinAt = (index: number) => SKIN_TONES[clampIndex(index, SKIN_TONES.length)]!;
export const hairAt = (index: number) => HAIR_COLOURS[clampIndex(index, HAIR_COLOURS.length)]!;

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
