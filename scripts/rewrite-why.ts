/**
 * The `Why` column — the line under the placement on the action card.
 *
 * Three passes on this now, and the reason for the third is worth recording.
 *
 * Manus wrote traits: "Aries Rising manifests through bold action." BRAND.md
 * rules that out — describe behaviour, never traits.
 *
 * The second pass fixed that but wrote third-person observations: "Moon in
 * Aries eats when the mood takes it." Correct, and too literary for a game.
 * Kim Kardashian: Hollywood — the stated reference — used short, physical,
 * second-person prompts, and the mechanics document's own examples ("Grab
 * spicy snack", "Chat with bestie") agree with it.
 *
 * So these are second person, present tense, and short. They also no longer
 * repeat the planet and sign, because the card header already displays them as
 * notation; saying "Venus in Taurus" above a line beginning "Venus in Taurus"
 * wasted the only line the player reads.
 *
 * Run with: pnpm content:rewrite-why
 */

import path from "node:path";

import { columnIndex, readCsv, writeCsv } from "./lib/csv-rw";

const SOURCE_DIR = path.join(path.resolve(import.meta.dirname, ".."), "docs", "source");

type WhyMap = Record<string, string>;

/** Hobby: how you arrive, where things come easily, what you reach for. */
const MANIFESTATION: WhyMap = {
  "Aries Rising": "You start before the plan's finished and find it on the way.",
  "Taurus Rising": "You take your time answering, then rarely change the answer.",
  "Gemini Rising": "You talk your way in, then talk your way through it.",
  "Cancer Rising": "You read the room before deciding how much to show.",
  "Leo Rising": "You walk in like you were expected.",
  "Virgo Rising": "You spot the one thing out of place and say so.",
  "Libra Rising": "You ask what they'd prefer before saying what you want.",
  "Scorpio Rising": "You give people very little and watch what they do with it.",
  "Sagittarius Rising": "You say the true thing first and soften it later, if at all.",
  "Capricorn Rising": "You wait until you're sure you can deliver, then go all in.",
  "Aquarius Rising": "You stand just outside the group and describe it accurately.",
  "Pisces Rising": "You take on the room's mood, then need somewhere quiet.",

  "Jupiter in Aries": "You grow by starting things. You start more than you finish.",
  "Jupiter in Taurus": "You grow by keeping what works, and keep more than you need.",
  "Jupiter in Gemini": "You grow by asking, and collect more questions than answers.",
  "Jupiter in Cancer": "You grow by feeding people, and take on more than you planned.",
  "Jupiter in Leo": "You grow with an audience, and find one where there isn't.",
  "Jupiter in Virgo": "You grow by improving the method, then improve it again.",
  "Jupiter in Libra": "You grow through other people, and agree more than you mean to.",
  "Jupiter in Scorpio": "You grow by going further in than is comfortable.",
  "Jupiter in Sagittarius": "You grow by going further out, and book before you check.",
  "Jupiter in Capricorn": "You grow slowly and on purpose, and distrust anything faster.",
  "Jupiter in Aquarius": "You grow by doing it differently, sometimes just because.",
  "Jupiter in Pisces": "You grow by giving things away and losing track.",

  "Jupiter in 1st House": "Things come to you by being seen. Turning up is most of it.",
  "Jupiter in 2nd House": "Money and things pile up. So does the clutter.",
  "Jupiter in 3rd House": "Your openings arrive in conversation, often a stray one.",
  "Jupiter in 4th House": "Home expands — more people, more rooms, more to look after.",
  "Jupiter in 5th House": "Playing pays off, which sounds unlikely until it does.",
  "Jupiter in 6th House": "The growth hides in your routine, unglamorously.",
  "Jupiter in 7th House": "Other people bring the openings, so the calendar matters.",
  "Jupiter in 8th House": "You grow through what's shared, and through what ends.",
  "Jupiter in 9th House": "The further from home you get, the clearer it looks.",
  "Jupiter in 10th House": "The work goes public whether or not it's ready.",
  "Jupiter in 11th House": "The group carries you further than the plan does.",
  "Jupiter in 12th House": "The growing happens out of sight and shows up later.",

  "Venus in Aries": "You want it now, and want to have picked it first.",
  "Venus in Taurus": "You'd rather wait for the good one than take near-enough.",
  "Venus in Gemini": "You want variety, then go off the thing you asked for.",
  "Venus in Cancer": "You keep things for who gave them, not what they're worth.",
  "Venus in Leo": "You pick what's worth showing, then show it.",
  "Venus in Virgo": "You want it well made, and can name what's wrong with the rest.",
  "Venus in Libra": "You want the whole room right more than any one thing in it.",
  "Venus in Scorpio": "You want all of it or none, and rarely say which.",
  "Venus in Sagittarius": "You want what's elsewhere, and cool on it once it arrives.",
  "Venus in Capricorn": "You buy what lasts. You've paid for cheap twice already.",
  "Venus in Aquarius": "You pick the odd one, and like that nobody else did.",
  "Venus in Pisces": "You want the feeling more than the thing, and mix them up.",

  "Venus in 1st House": "You wear your taste. What you put on is the argument.",
  "Venus in 2nd House": "What you own and what you're worth get tangled up.",
  "Venus in 3rd House": "The pleasure's in the talking, and the right word matters.",
  "Venus in 4th House": "The house has to feel right before anything else can.",
  "Venus in 5th House": "You want playfully, and don't need it to go anywhere.",
  "Venus in 6th House": "Your beauty lives inside the daily work, not away from it.",
  "Venus in 7th House": "Your taste gets negotiated with whoever's closest.",
  "Venus in 8th House": "You rarely say out loud what you actually want.",
  "Venus in 9th House": "The appetite is for elsewhere — other places, other ideas.",
  "Venus in 10th House": "The work has to be beautiful, not just correct.",
  "Venus in 11th House": "You find your taste among friends and give it back.",
  "Venus in 12th House": "The wanting happens privately and stays there.",
};

/** Kitchen: what settles you, your routine, your taste, your appetite. */
const EATING: WhyMap = {
  "Moon Sign Aries": "You eat when the mood hits, fast, then wonder where it went.",
  "Moon Sign Taurus": "You settle by eating the same good thing you always eat.",
  "Moon Sign Gemini": "You graze while doing something else and call it lunch.",
  "Moon Sign Cancer": "You cook the thing someone used to make for you.",
  "Moon Sign Leo": "You'd rather feed four people than eat alone.",
  "Moon Sign Virgo": "You feel better once the plate's tidy and you know what's in it.",
  "Moon Sign Libra": "You can't decide, then eat whatever they're having.",
  "Moon Sign Scorpio": "You eat privately and don't discuss it.",
  "Moon Sign Sagittarius": "You settle by eating something from somewhere else.",
  "Moon Sign Capricorn": "You eat on schedule whether or not you're hungry.",
  "Moon Sign Aquarius": "You forget to eat, then eat something strange at midnight.",
  "Moon Sign Pisces": "You eat to soften the day rather than to fill up.",

  "6th House Ruler Aries": "You start a new regime on Monday and drop it by Thursday.",
  "6th House Ruler Taurus": "You've had the same breakfast for years and see no problem.",
  "6th House Ruler Gemini": "You change your diet as often as your mind about it.",
  "6th House Ruler Cancer": "You digest moods along with meals, and you know it.",
  "6th House Ruler Leo": "You keep a routine you enjoy and drop one you don't.",
  "6th House Ruler Virgo": "You read the label, then read the other label.",
  "6th House Ruler Libra": "You eat well when the table's pleasant and badly when it isn't.",
  "6th House Ruler Scorpio": "You go all in on a regime or ignore the subject entirely.",
  "6th House Ruler Sagittarius": "You mean well about health, in general terms.",
  "6th House Ruler Capricorn": "You stick to the plan long after it stopped being fun.",
  "6th House Ruler Aquarius": "You try the regime nobody else has heard of.",
  "6th House Ruler Pisces": "You forget you have a body until it mentions itself.",

  "Venus Sign Aries": "You order first and eat fastest.",
  // Named cheese, but this placement's other two actions are chocolate and
  // berries. The reading has to fit all three variations, not the one it was
  // written beside.
  "Venus Sign Taurus": "You go for the good version, and you take your time over it.",
  "Venus Sign Gemini": "You want a bite of everyone else's.",
  "Venus Sign Cancer": "You cook for people as the way of saying it.",
  "Venus Sign Leo": "You plate it properly even when nobody's watching.",
  "Venus Sign Virgo": "You enjoy it more when you know exactly what's in it.",
  "Venus Sign Libra": "You mind how the table looks nearly as much as what's on it.",
  "Venus Sign Scorpio": "You like the strong stuff — bitter, dark, fermented.",
  "Venus Sign Sagittarius": "You order the thing you can't pronounce.",
  "Venus Sign Capricorn": "One good thing beats three adequate ones.",
  "Venus Sign Aquarius": "You're curious about food nobody at the table has tried.",
  "Venus Sign Pisces": "You eat by mood and can't always explain the choice.",

  "2nd House Sign Aries": "You buy the snack on impulse and finish it standing up.",
  "2nd House Sign Taurus": "You keep a full cupboard and quietly mind when you don't.",
  "2nd House Sign Gemini": "You stock six things you'll use once each.",
  "2nd House Sign Cancer": "You keep food in for other people's sake.",
  "2nd House Sign Leo": "You buy the nicer version and don't regret it.",
  "2nd House Sign Virgo": "You keep the cupboard sorted and know what's running out.",
  "2nd House Sign Libra": "You buy what looks good on the shelf.",
  "2nd House Sign Scorpio": "You hoard a little and would rather not be asked.",
  "2nd House Sign Sagittarius": "You bring back ingredients you have no plan for.",
  "2nd House Sign Capricorn": "You buy for the month, not the meal.",
  "2nd House Sign Aquarius": "You stock whatever the usual shop doesn't sell.",
  "2nd House Sign Pisces": "You lose track of what's in the cupboard.",

  "Mars Sign Aries": "You eat once you're already too hungry to be reasonable.",
  "Mars Sign Taurus": "You eat steadily and don't like being hurried.",
  "Mars Sign Gemini": "You snack through the afternoon instead of stopping.",
  "Mars Sign Cancer": "Your appetite goes when something's unresolved.",
  "Mars Sign Leo": "You want the meal to be an occasion, even a small one.",
  "Mars Sign Virgo": "You get particular about food when you're under pressure.",
  "Mars Sign Libra": "You put off deciding until someone else decides.",
  "Mars Sign Scorpio": "You go without for a while, then eat with real intent.",
  "Mars Sign Sagittarius": "You eat on the move and call it fine.",
  "Mars Sign Capricorn": "You work through lunch and eat late.",
  "Mars Sign Aquarius": "You eat at hours that suit nobody else.",
  "Mars Sign Pisces": "You drift past mealtimes without noticing.",

  "4th House Sign Aries": "You cook fast, hot, and slightly too much of it.",
  "4th House Sign Taurus": "You make the same few dishes very well.",
  "4th House Sign Gemini": "You talk all the way through cooking and dinner.",
  "4th House Sign Cancer": "You cook the family recipes without looking them up.",
  "4th House Sign Leo": "You feed a full table and enjoy the doing of it.",
  "4th House Sign Virgo": "You clean as you go and can't relax otherwise.",
  "4th House Sign Libra": "You lay the table before you start the food.",
  "4th House Sign Scorpio": "You keep a recipe you won't share.",
  "4th House Sign Sagittarius": "You cook whatever you ate on holiday.",
  "4th House Sign Capricorn": "You cook on Sunday for the week ahead.",
  "4th House Sign Aquarius": "You ignore how it was done at home.",
  "4th House Sign Pisces": "You cook by feel and rarely measure.",
};

/** Bedroom: how you dream, rest, wake, and what you hold on to. */
const BEDROOM: WhyMap = {
  "12th House Ruler Aries": "You dream in motion and wake up tired from it.",
  "12th House Ruler Taurus": "The room has to be comfortable before you can let the day go.",
  "12th House Ruler Gemini": "You lie there running conversations you already had.",
  "12th House Ruler Cancer": "You dream about people you haven't thought of in years.",
  "12th House Ruler Leo": "You dream vividly and remember the good parts.",
  "12th House Ruler Virgo": "You can't sleep while a list is unfinished.",
  "12th House Ruler Libra": "You sleep better once things are settled with someone.",
  "12th House Ruler Scorpio": "You keep your dreams to yourself.",
  "12th House Ruler Sagittarius": "You dream about places you haven't been.",
  "12th House Ruler Capricorn": "You work in your sleep and call it rest.",
  "12th House Ruler Aquarius": "You sleep at odd hours and dream in diagrams.",
  "12th House Ruler Pisces": "You slip under easily and come back slowly.",

  "Moon Sign Aries": "You fall asleep fast once you stop. Stopping is the hard part.",
  "Moon Sign Taurus": "Same pillow, same side, same order.",
  "Moon Sign Gemini": "You talk yourself to sleep, out loud or otherwise.",
  "Moon Sign Cancer": "You sleep badly when something between people is unresolved.",
  "Moon Sign Leo": "You want the bedroom to feel like somewhere worth being.",
  "Moon Sign Virgo": "You can't settle in a room that needs tidying.",
  "Moon Sign Libra": "You sleep better when the day ended kindly.",
  "Moon Sign Scorpio": "You lie awake with the thing you didn't say.",
  "Moon Sign Sagittarius": "You sleep fine anywhere, which is occasionally the problem.",
  "Moon Sign Capricorn": "You treat sleep as a task and grade yourself on it.",
  "Moon Sign Aquarius": "You need a while alone before you can rest.",
  "Moon Sign Pisces": "You sleep deeply and surface reluctantly.",

  "Rising Sign Aries": "You're upright before you're awake.",
  "Rising Sign Taurus": "You need a slow start and don't apologise for it.",
  "Rising Sign Gemini": "You wake up mid-sentence.",
  "Rising Sign Cancer": "You take a while to come out from under the duvet.",
  "Rising Sign Leo": "You're not seen until you're ready to be seen.",
  "Rising Sign Virgo": "You check the day's list before your feet hit the floor.",
  "Rising Sign Libra": "You won't leave the room until the room looks right.",
  "Rising Sign Scorpio": "You say nothing for the first hour.",
  "Rising Sign Sagittarius": "You're talking about the plan before breakfast.",
  "Rising Sign Capricorn": "You're up before the alarm and slightly annoyed about it.",
  "Rising Sign Aquarius": "You keep a morning that suits nobody else.",
  "Rising Sign Pisces": "You're not entirely present until later.",

  "Venus Sign Aries": "You want the bedroom simple and don't fuss over it.",
  // Named sheets, but the other two actions are morning light and stretching.
  "Venus Sign Taurus": "You linger, and you want whatever touches you to feel good.",
  "Venus Sign Gemini": "You keep books on both sides of the bed.",
  "Venus Sign Cancer": "You keep things in here for who they came from.",
  "Venus Sign Leo": "You want the bedroom to look like somewhere on purpose.",
  "Venus Sign Virgo": "You like it plain, clean, and free of extra.",
  "Venus Sign Libra": "You arrange things in pairs and notice when one's missing.",
  "Venus Sign Scorpio": "You want the room dark and the door shut.",
  "Venus Sign Sagittarius": "You keep things from elsewhere where you can see them.",
  "Venus Sign Capricorn": "You buy the good bed once and keep it.",
  "Venus Sign Aquarius": "You arrange the room in a way visitors comment on.",
  "Venus Sign Pisces": "You want soft light and no hard edges.",

  "6th House Ruler Aries": "You tidy in bursts and then not at all.",
  "6th House Ruler Taurus": "You've kept the same evening routine for years.",
  "6th House Ruler Gemini": "You change the routine before it becomes one.",
  "6th House Ruler Cancer": "You tidy when you're upset about something else.",
  "6th House Ruler Leo": "You keep the visible parts immaculate.",
  "6th House Ruler Virgo": "You have a routine and mind when it slips.",
  "6th House Ruler Libra": "You tidy for the look of it rather than the order.",
  "6th House Ruler Scorpio": "You clean thoroughly, occasionally.",
  "6th House Ruler Sagittarius": "You mean to tidy and get distracted.",
  "6th House Ruler Capricorn": "You keep the routine whether or not it's helping.",
  "6th House Ruler Aquarius": "You invent your own system and defend it.",
  "6th House Ruler Pisces": "You let things pile up and then feel it.",

  "Mercury Sign Aries": "You get the idea at eleven at night and want to start it.",
  "Mercury Sign Taurus": "You turn one thought over slowly until you sleep.",
  "Mercury Sign Gemini": "Several conversations going, none of them finished.",
  "Mercury Sign Cancer": "You replay what someone meant by that.",
  "Mercury Sign Leo": "You rehearse tomorrow out loud.",
  "Mercury Sign Virgo": "You find the error just as the light goes off.",
  "Mercury Sign Libra": "You weigh both sides of it again.",
  "Mercury Sign Scorpio": "You go back over the thing you're not letting go.",
  "Mercury Sign Sagittarius": "You plan something large and unlikely.",
  "Mercury Sign Capricorn": "You schedule tomorrow before you'll let go.",
  "Mercury Sign Aquarius": "You solve an unrelated problem instead.",
  "Mercury Sign Pisces": "You stop making sense and drift, which is the point.",

  "Saturn Placement Aries": "You make yourself wait before acting, and it costs you.",
  "Saturn Placement Taurus": "You hold a line about comfort and money.",
  "Saturn Placement Gemini": "You're careful with what you say and slow to say it.",
  "Saturn Placement Cancer": "You keep your feelings behind a door.",
  "Saturn Placement Leo": "You wait to be sure before taking up space.",
  "Saturn Placement Virgo": "You set a standard and then work to it, tiredly.",
  "Saturn Placement Libra": "You take commitments seriously, sometimes too seriously.",
  "Saturn Placement Scorpio": "You don't let go of much.",
  "Saturn Placement Sagittarius": "You doubt the thing you want to believe.",
  "Saturn Placement Capricorn": "You keep going past the point you should have stopped.",
  "Saturn Placement Aquarius": "You keep a distance you've decided on.",
  "Saturn Placement Pisces": "You have trouble telling rest from avoidance.",

  "Mars Placement Aries": "You've energy left at bedtime and have to spend it somewhere.",
  "Mars Placement Taurus": "Slow to start, slow to stop, at both ends of the day.",
  "Mars Placement Gemini": "You keep moving after your mind stops, or the other way round.",
  "Mars Placement Cancer": "Your energy rises and falls with the mood.",
  "Mars Placement Leo": "You want the day to end well and the morning to start properly.",
  "Mars Placement Virgo": "You turn restlessness into tidying.",
  "Mars Placement Libra": "You put off acting until you have to.",
  "Mars Placement Scorpio": "You hold energy back, then spend all of it at once.",
  "Mars Placement Sagittarius": "You need the body moved before the night will hold still.",
  "Mars Placement Capricorn": "You keep working past the point of usefulness.",
  "Mars Placement Aquarius": "You keep hours that suit nobody, including you.",
  "Mars Placement Pisces": "You run low and tire earlier than you expect.",

  "8th House Ruler Aries": "You let go suddenly or not at all.",
  "8th House Ruler Taurus": "You hold on to what you have longer than you need to.",
  "8th House Ruler Gemini": "You talk around what you're not ready to say.",
  "8th House Ruler Cancer": "You keep hold of what you've already lost.",
  "8th House Ruler Leo": "You don't like being the one who needs something.",
  "8th House Ruler Virgo": "You try to tidy your way through a feeling.",
  "8th House Ruler Libra": "You avoid the conversation that would settle it.",
  "8th House Ruler Scorpio": "You go all the way in and don't report back.",
  "8th House Ruler Sagittarius": "You make light of the heavy thing.",
  "8th House Ruler Capricorn": "You manage grief like a project.",
  "8th House Ruler Aquarius": "You step back and analyse it instead.",
  "8th House Ruler Pisces": "You feel all of it and can't always name it.",

  "Neptune Placement Aries": "You blur what you wanted in the first place.",
  "Neptune Placement Taurus": "You lose track of what you have and what you spent.",
  "Neptune Placement Gemini": "You half-remember what was said.",
  "Neptune Placement Cancer": "You romanticise where you came from.",
  "Neptune Placement Leo": "You imagine the version of yourself you'd rather be.",
  "Neptune Placement Virgo": "You can't tell tired from unwell.",
  "Neptune Placement Libra": "You imagine the other person rather than meeting them.",
  "Neptune Placement Scorpio": "You suspect more than you can prove.",
  "Neptune Placement Sagittarius": "You believe the large idea before checking it.",
  "Neptune Placement Capricorn": "You're vague about what you're actually building.",
  "Neptune Placement Aquarius": "You imagine a future in some detail.",
  "Neptune Placement Pisces": "You dissolve the day rather than ending it.",
};

const REWRITES: Array<{ file: string; map: WhyMap }> = [
  { file: "STAR_LIFE_MANIFESTATION_ACTIONS.csv", map: MANIFESTATION },
  { file: "STAR_LIFE_EATING_ACTIONS.csv", map: EATING },
  { file: "STAR_LIFE_BEDROOM_ACTIONS.csv", map: BEDROOM },
];

// --- Apply -------------------------------------------------------------------

/** Long enough to say something, short enough to read on a phone in one go. */
const MAX_WORDS = 14;

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const problems: string[] = [];
let applied = 0;

for (const { file, map } of REWRITES) {
  const csv = readCsv(path.join(SOURCE_DIR, file));
  const placementCol = columnIndex(csv, "Placement");
  const whyCol = columnIndex(csv, "Why");
  const unused = new Set(Object.keys(map));

  for (const row of csv.rows) {
    const placement = row[placementCol]!.value;
    const replacement = map[placement];
    if (!replacement) continue;
    unused.delete(placement);

    const words = wordCount(replacement);
    if (words > MAX_WORDS) {
      problems.push(`${placement}: ${words} words, limit is ${MAX_WORDS} — "${replacement}"`);
      continue;
    }
    // The card header shows the notation, so repeating it here is wasted space.
    if (/^(Venus|Jupiter|Moon|Mars|Mercury|Saturn|Neptune|An? \w+ \d)/.test(replacement)) {
      problems.push(`${placement}: Why restates the placement — "${replacement}"`);
      continue;
    }

    const cell = row[whyCol]!;
    cell.value = replacement;
    cell.quoted = true;
    applied += 1;
  }

  for (const key of unused) problems.push(`${file}: no row matched "${key}"`);
  if (problems.length === 0) writeCsv(csv);
}

if (problems.length > 0) {
  console.log("NOT WRITTEN - problems found:");
  for (const p of problems) console.log(`  ${p}`);
  process.exitCode = 1;
} else {
  console.log(`rewrote ${applied} Why lines`);
}
