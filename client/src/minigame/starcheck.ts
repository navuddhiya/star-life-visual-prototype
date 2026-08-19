/* Star Check — game logic.

   One persona, one question, four full Sun/Moon/Rising combinations, one tap.
   Pick the combo that matches the description, move to the next person.

   Tropical, whole sign. No UI concerns in this file: everything is a pure
   function over state, so the loop can be tested and reasoned about alone.

   ---

   Brought across from `projects/Star Check/mobile/src/game.ts` unchanged apart
   from the content import. It was already written as pure functions with no UI
   dependency, which is the only reason a port was a copy rather than a rewrite
   — and a good argument for having done it that way.

   On why a scoring game is allowed to exist inside an app whose own rules
   forbid reward loops: AGENTS.md rules out "purchases, ads, currency, XP,
   levels, fan counts, or artificial reward loops", and that is about the care
   loop. Star Life's stats must not be something you grind. Star Check is not
   the care loop — it is the teaching half of the product wearing a game, and
   its score is sealed off from Star Life entirely. Playing it costs no energy
   and moves no stat. See the note in `game/StarCheck.tsx`. */

import contentJson from './starcheck-content.json';

/* ---------------- content ---------------- */

export interface Cue {
  text: string;
  icon: string;
}

export interface Content {
  signs: string[];
  /* Six variants per sign, so a placement can't be recognised by memorising
     one sentence. Indexed [sign][variant]. */
  sunSign: Cue[][];
  moonSign: Cue[][];
  risingSign: Cue[][];
  sunHouse: Cue[];
  moonHouse: Cue[];
  texture: string[];
  names: string[];
  ages: number[];
}

export const C = contentJson as Content;

/* ---------------- rules ---------------- */

export type PlacementKey = 'sun' | 'moon' | 'rising';

export const PLACEMENTS: { key: PlacementKey; label: string; icon: string }[] = [
  { key: 'sun', label: 'Sun', icon: '☀️' },
  { key: 'moon', label: 'Moon', icon: '🌙' },
  { key: 'rising', label: 'Rising', icon: '⬆️' },
];

/* Base is the sum of the README's per-placement values (10 Sun + 20 Moon +
   15 Rising): one combo answer is worth all three at once. */
/* Decorative marks with no relationship to any sign, drawn fresh each time. */
export const ORNAMENTS = ['✿','❀','✾','❁','✽','❋','✤','✦','❖','◈','✧','✻','✺','❃','✱','✥'];

export const BASE_POINTS = 45;
export const START_LIVES = 3;

const STREAK_TIERS = [
  { at: 15, mult: 3.0 },
  { at: 10, mult: 2.5 },
  { at: 6, mult: 2.0 },
  { at: 3, mult: 1.5 },
  { at: 0, mult: 1.0 },
];

/* Difficulty is now "how close are the wrong combos to the right one".
   Distractors differing in only one placement are much harder to reject,
   and are the most instructive — they force a real read of that placement. */
type Tier = 'far' | 'modality' | 'element';

const DIFFICULTY: Record<Tier, { mult: number; label: string }> = {
  far: { mult: 1.0, label: 'mixed' },
  modality: { mult: 1.25, label: 'same modality' },
  element: { mult: 1.5, label: 'same element' },
};

/* ---------------- helpers ---------------- */

/* Star Life compiles with `noUncheckedIndexedAccess`, which Star Check does
   not, so every index below reads as possibly undefined. The assertions are
   the only change made to this file's logic, and each one is an index computed
   to be in bounds a line or two above it. */

const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(a: T[]): T => a[rand(a.length)]!;

function shuffle<T>(a: T[]): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

/* Whole sign: the rising sign is the 1st house, and everything follows.
   This is why no per-combination content has to be written — once rising is
   known, the houses of the Sun and Moon are fully determined. */
export function houseOf(signIdx: number, risingIdx: number): number {
  return ((signIdx - risingIdx + 12) % 12) + 1;
}

/* 12 = 3 x 4, so a sign is pinned by its modality and element together. */
const elementOf = (i: number) => i % 4; // fire, earth, air, water
const modalityOf = (i: number) => i % 3; // cardinal, fixed, mutable

function streakMult(streak: number): number {
  return STREAK_TIERS.find((t) => streak >= t.at)!.mult;
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]!);
}

export function pct(pair: [number, number]): string {
  return pair[1] ? Math.round((pair[0] / pair[1]) * 100) + '%' : '–';
}

/* ---------------- combos ---------------- */

export interface Combo {
  sun: number;
  moon: number;
  rising: number;
}

const comboKey = (c: Combo) => `${c.sun}-${c.moon}-${c.rising}`;

export function comboLabel(c: Combo): string {
  return `${C.signs[c.sun]} · ${C.signs[c.moon]} · ${C.signs[c.rising]}`;
}

/** Which of the three placements this combo got right, versus the answer. */
export function comparePlacements(chosen: Combo, correct: Combo): Record<PlacementKey, boolean> {
  return {
    sun: chosen.sun === correct.sun,
    moon: chosen.moon === correct.moon,
    rising: chosen.rising === correct.rising,
  };
}

function tierFor(streak: number): Tier {
  if (streak >= 6) return 'element';
  if (streak >= 3) return 'modality';
  return 'far';
}

/* Swap one sign for another. How close the replacement is *is* the difficulty:
   same element is hardest, a different element and modality is easiest. */
function substitute(current: number, tier: Tier): number {
  const pool = [...Array(12).keys()].filter((i) => i !== current);
  let narrowed: number[];
  if (tier === 'element') {
    narrowed = pool.filter((i) => elementOf(i) === elementOf(current));
  } else if (tier === 'modality') {
    narrowed = pool.filter((i) => modalityOf(i) === modalityOf(current));
  } else {
    narrowed = pool.filter(
      (i) => elementOf(i) !== elementOf(current) && modalityOf(i) !== modalityOf(current)
    );
  }
  return pick(narrowed.length ? narrowed : pool);
}

const ALL_SIGNS = [...Array(12).keys()];

/* How many distinct signs appear down a column. Fewer means knowing that
   placement eliminates less, so tighter tiers lean low. */
const SPREAD: Record<Tier, number[]> = {
  far: [2, 3, 3, 4, 4],
  modality: [2, 2, 3, 3, 4],
  element: [2, 2, 3, 3, 3],
};

/** n mutually close signs — closeness is the difficulty. */
function closeSigns(tier: Tier, n: number): number[] {
  const seed = rand(12);
  let pool: number[];
  if (tier === 'element') pool = ALL_SIGNS.filter((i) => elementOf(i) === elementOf(seed));
  else if (tier === 'modality') pool = ALL_SIGNS.filter((i) => modalityOf(i) === modalityOf(seed));
  else pool = ALL_SIGNS;
  if (pool.length < n) pool = ALL_SIGNS;
  return sample(pool, n);
}

function buildColumn(tier: Tier): number[] {
  const signs = closeSigns(tier, pick(SPREAD[tier]));
  const slots = signs.slice();
  while (slots.length < 4) slots.push(pick(signs));
  return shuffle(slots);
}

const distinctCount = (opts: Combo[]) => new Set(opts.map(comboKey)).size;

/** Build the four charts, WITHOUT reference to which will be the answer.

    Every earlier version built the wrong charts around a known answer, and
    each time the answer sat at a fixed spot in the structure:

    - Swap all three placements, and every Sun on screen differs, so knowing
      the Sun alone hands you the answer.
    - Swap exactly one, and the answer is the row holding the majority value in
      all three columns — readable with no astrology at all.
    - Swap exactly two, and the shape is identical every time, which is itself
      a pattern to learn.

    `deal` picks the answer uniformly from this set afterwards, which removes
    the problem at the root instead of patching each symptom: whatever shape a
    question has, every chart in it was equally likely to be the answer. That
    frees the shape to vary, so the grid never settles into one form. */
export function buildOptions(streak: number): { tier: Tier; options: Combo[] } {
  const tier = tierFor(streak);
  let options: Combo[] = [];
  let guard = 0;
  do {
    const sun = buildColumn(tier);
    const moon = buildColumn(tier);
    const rising = buildColumn(tier);
    options = [0, 1, 2, 3].map((i) => ({ sun: sun[i]!, moon: moon[i]!, rising: rising[i]! }));
    guard++;
  } while (distinctCount(options) !== 4 && guard < 50);

  // Guaranteed repair: four different Risings forces four different charts.
  if (distinctCount(options) !== 4) {
    const rising = sample(ALL_SIGNS, 4);
    options = options.map((o, i) => ({ sun: o.sun, moon: o.moon, rising: rising[i]! }));
  }
  return { tier, options: shuffle(options) };
}

/* ---------------- persona ---------------- */

export interface PersonaLine {
  text: string;
  icon: string;
  /** Which placement this line signals. Absent on texture lines, which
      signal nothing — that's what makes them texture. */
  from?: PlacementKey;
  texture?: boolean;
}

export interface Persona {
  combo: Combo;
  sunHouse: number;
  moonHouse: number;
  name: string;
  age: number;
  lines: PersonaLine[];
}

/* Five lines: one cue per placement (so all three are actually readable from
   the description), one house cue, one circumstantial texture line. Short
   enough to read in a few seconds, which is the whole point. */
/** Built from the chart chosen out of the option set — the person comes from
    the answer, never the other way round. */
export function buildPersona(combo: Combo): Persona {
  const sunHouse = houseOf(combo.sun, combo.rising);
  const moonHouse = houseOf(combo.moon, combo.rising);

  // A house cue belongs to whichever placement sits in that house. Every
  // signal line remembers where it came from, so a reveal can point at it.
  const houseCue: PersonaLine =
    Math.random() < 0.5
      ? { ...C.sunHouse[sunHouse - 1]!, from: 'sun' }
      : { ...C.moonHouse[moonHouse - 1]!, from: 'moon' };

  const lines: PersonaLine[] = shuffle([
    { ...pick(C.sunSign[combo.sun]!), from: 'sun' as const },
    { ...pick(C.moonSign[combo.moon]!), from: 'moon' as const },
    { ...pick(C.risingSign[combo.rising]!), from: 'rising' as const },
    houseCue,
    { text: pick(C.texture), icon: '', texture: true },
  ]);

  // Every line gets a meaningless mark, all five distinct. Ornaments rather
  // than themed icons: a themed icon is a second, easier clue than the words,
  // and the texture line having a plain dot gave away which line to ignore.
  const marks = sample(ORNAMENTS, lines.length);
  lines.forEach((l, i) => {
    l.icon = marks[i]!;
  });

  return {
    combo,
    sunHouse,
    moonHouse,
    name: pick(C.names),
    age: pick(C.ages),
    lines,
  };
}

/* ---------------- state ---------------- */

export type Phase = 'asking' | 'revealed' | 'over';

export interface Feedback {
  right: boolean;
  points: number;
  bits: string[];
  correct: Combo;
  chosen: Combo;
  got: Record<PlacementKey, boolean>;
  houseNote: string;
}

export interface GameState {
  phase: Phase;
  lives: number;
  score: number;
  streak: number;
  best: number;
  persona: Persona;
  options: Combo[];
  tier: Tier;
  stats: Record<PlacementKey, [number, number]>; // [right, asked]
  log: boolean[]; // one entry per persona: whole combo right or wrong
  feedback: Feedback | null;
}

/* Charts first, then the answer drawn uniformly from them, then the person. */
export function deal(streak: number): { persona: Persona; options: Combo[]; tier: Tier } {
  const { tier, options } = buildOptions(streak);
  const persona = buildPersona(pick(options));
  return { persona, options, tier };
}

export function newGame(): GameState {
  const { persona, options, tier } = deal(0);
  return {
    phase: 'asking',
    lives: START_LIVES,
    score: 0,
    streak: 0,
    best: 0,
    persona,
    options,
    tier,
    stats: { sun: [0, 0], moon: [0, 0], rising: [0, 0] },
    log: [],
    feedback: null,
  };
}

/** Answer with a whole combo. Returns the next state; never mutates. */
export function answer(s: GameState, chosen: Combo): GameState {
  if (s.phase !== 'asking') return s;

  const correct = s.persona.combo;
  const got = comparePlacements(chosen, correct);
  const right = got.sun && got.moon && got.rising;

  // Every question asks all three placements, so all three counters advance —
  // this is what keeps the per-placement accuracy stat meaningful with a
  // single combined answer.
  const stats: GameState['stats'] = {
    sun: [s.stats.sun[0] + (got.sun ? 1 : 0), s.stats.sun[1] + 1],
    moon: [s.stats.moon[0] + (got.moon ? 1 : 0), s.stats.moon[1] + 1],
    rising: [s.stats.rising[0] + (got.rising ? 1 : 0), s.stats.rising[1] + 1],
  };

  let { lives, score, streak, best } = s;
  const bits: string[] = [];
  let points = 0;

  if (right) {
    streak++;
    best = Math.max(best, streak);
    const sm = streakMult(streak);
    const dm = DIFFICULTY[s.tier].mult;
    points = Math.round(BASE_POINTS * dm * sm);
    score += points;

    bits.push(`${BASE_POINTS} base`);
    if (dm > 1) bits.push(`×${dm} ${DIFFICULTY[s.tier].label}`);
    if (sm > 1) bits.push(`×${sm} streak`);
  } else {
    streak = 0;
    lives--;
  }

  const p = s.persona;
  const houseNote =
    `Rising ${C.signs[correct.rising]} puts their Sun in the ${ordinal(p.sunHouse)} house ` +
    `and Moon in the ${ordinal(p.moonHouse)}.`;

  return {
    ...s,
    phase: 'revealed',
    lives,
    score,
    streak,
    best,
    stats,
    log: [...s.log, right],
    feedback: { right, points, bits, correct, chosen, got, houseNote },
  };
}

/** Move on: next persona, or end the run. */
export function advance(s: GameState): GameState {
  if (s.phase !== 'revealed') return s;
  if (s.lives <= 0) return { ...s, phase: 'over' };

  const { persona, options, tier } = deal(s.streak);
  return { ...s, phase: 'asking', persona, options, tier, feedback: null };
}

/* ---------------- end ---------------- */

export function weakest(s: GameState): string {
  const asked = (Object.entries(s.stats) as [PlacementKey, [number, number]][]).filter(
    ([, p]) => p[1] > 0
  );
  if (!asked.length) return '';
  const worst = asked.sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]!;
  const meta = PLACEMENTS.find((p) => p.key === worst[0])!;
  return `Weakest read: ${meta.icon} ${meta.label}.`;
}

/* Wordle-style, emoji only — one square per person. Costs nothing to build and
   works in every chat app, so it exists from the first build. */
export function shareString(s: GameState): string {
  const squares = s.log.map((ok) => (ok ? '🟩' : '🟥')).join('');
  return [`Star Check · ${s.score} pts`, squares, `🔥 best streak ${s.best}`].join('\n');
}
