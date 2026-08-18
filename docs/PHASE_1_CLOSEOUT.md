# Phase 1 — close-out

Dated 18 August 2026. Written at the point of wrapping, against a working tree
that builds, tests and imports clean.

Phase 1 was: a personal, local-first web app that turns a chart into a few small
things to do each day, in three rooms, with no server and no birth data.
That exists and runs. What follows is what is true about it, including the
parts that are not finished.

---

## 1. What is built

**The room.** Three rooms as a projected box — ceiling, side walls, back wall,
a floor that recedes — rather than a flat elevation. The layout grid still says
where every piece goes; `scene/perspective.ts` says how far away it is, and
hotspots and action panels run through the same projection, so a marker cannot
drift off the thing it marks. Sixteen furniture pieces, six Human Design
environments as full material palettes, one continuous 5760-wide landscape
shared across all three windows.

**Someone in it.** A character who reflects your state without you reading a
number: posture from Body and energy, eyelids from Mind, mouth from Soul,
breathing speed from what is left to spend. She walks to whatever you open and
reacts when an action lands.

**Who she is.** Appearance derived from the rising sign, its traditional ruler,
and the sign that ruler sits in — three layers rather than 144 combinations,
from Ptolemy, Lilly and Al-Biruni. Venus picks the cut of the outfit. The
mirror is where you disagree with any of it.

**The day.** Energy at 22, one back every two hours. Stats decay a quarter every
24 hours. A daily bundle per room, seeded so it survives a reload. Night follows
your own clock rather than a switch.

**The journal.** Real transits from a real ephemeris, read against your houses,
with the last few times each one ran and room to say what was happening then.
This is the part that makes "learning what works for you" something the app does
rather than something it claims.

**Yours.** Wall art you can replace, a self-check once a day, an environment you
can change from any window, export and import of the whole record.

---

## 2. Verification, at close

| | |
|---|---|
| Tests | **244 passing**, 19 files |
| Types | `tsc --noEmit` clean |
| Build | clean; 635 KB JS, 132 KB CSS |
| Content import | 756 actions, **0 errors** |
| Projection | every piece and hotspot on stage in all three rooms |

Installable and offline: `vite-plugin-pwa` precaches 16 entries (829 KiB). There
is nothing to be offline *from* — ADR-0001 put the whole of Phase 1 in the
browser — so the service worker is telling the browser what was already true.

---

## 3. What is not finished

Ranked by how much it costs the player.

### 3.1 Two rooms of content are still the old shape — **product owner**

The Hobby room's 180 actions were rewritten against their own stations. The
Kitchen's and Bedroom's 576 were not.

```
titles whose object is an abstraction
  manifestation (Hobby)      0
  bedroom                   82
  eating                     6
```

"Balance elegant flavors", "Devour vibrant power", "Drift into dreams". Same
fault the Hobby room had, now measurable: `pnpm content:audit-quality`. The
method and the worked examples are in `docs/ACTION_WRITING.md`.

### 3.2 The Hobby room gives five actions, not six — **product owner**

```
manifestation   5 categories
eating          6
bedroom        10  (picks 5 + 1)
```

`SDLC_PHASE_1_BASELINE.md` D-05 says six in Hobby. The sixth category was never
authored. This has been open since the content import and needs a decision about
which placement it should be, not a guess.

### 3.3 Content flags that remain

| | |
|---|---|
| Duplicate action titles | 44 |
| Same title twice in one daily bundle | 4 (all Bedroom and Kitchen) |
| Repeated opening phrases | 8 |
| Why lines too long, restating, or stating a trait | 3 |

The same-bundle collisions are the only gameplay fault in that list: two
stations light up with identical text and the player cannot tell them apart.

### 3.4 D-04 is still undecided — **product owner**

`STAR_LIFE_MANIFESTATION_ACTIONS.csv` and `STAR_LIFE_MANIFESTATION_COMPLETE.csv`
disagree on 250 rows. The `ACTIONS` file has been used provisionally since the
first import and is now the one that has been rewritten, which makes the
decision easier but does not make it. See `docs/content-qa/D-04-manifestation-diff.md`.

### 3.5 The bundle carries a UI kit the app never uses

Measured, not assumed:

```
212 className uses in the game, every one sl- prefixed
  0 Tailwind classes
 53 files in components/ui, imported by nothing
```

Stripping the template's app shell — a router with two routes for a one-screen
app, a toast host nothing called, a light theme the game overrides on its own
first line — took 86 KB off the JS. The remaining ~90 KB of CSS is Tailwind
emitting classes for those 53 unused files.

Deliberately not fixed at the wrap. Removing a styling system is a five-minute
change with a long tail of silent visual regressions, and doing it in the same
breath as declaring a phase done is how a wrap becomes a bug report. It is the
first thing to do in Phase 2, with a screenshot pass after it.

### 3.6 Not yet done at all

- **No accessibility audit.** Focus states, labels and roles were written as the
  work went and never checked with a screen reader or a keyboard-only pass.
- **No performance pass on a real phone.** The ephemeris search runs in about
  20ms on this machine; nobody has watched it on a five-year-old Android.
- **Character animation on action.** She bobs; the actions do not have their own
  gestures, which was on the list before the journal took priority.

---

## 4. Decisions carried into Phase 2

| ID | Standing |
|---|---|
| D-03 | Locked, amended — local-first, no backend ([ADR-0001](./adr/0001-local-first-phase-1.md)) |
| D-04 | **Still pending the product owner** |
| D-05 | Locked, amended — energy cap raised 11 → 22; regeneration untouched, so a full refill is 44 hours rather than 22. Halving the interval is an open question. |

Two decisions made during this phase that are worth stating plainly because they
are the kind that get quietly reversed:

**Colouring is never derived from the chart.** Traditional astrology does
describe complexion, and those authors were describing the people in front of
them in second-century Alexandria and seventeenth-century London. Structure
survives that translation; colour does not. Skin, hair and eyes are the
player's, and a test holds the line.

**Presentation is asked, not derived.** A birth chart does not know anyone's
gender and any rule claiming to would be inventing one.

---

## 5. Where Phase 2 starts

In order:

1. **Cut the dead weight** (3.5), with a visual check after.
2. **Rewrite the Kitchen and Bedroom content** (3.1), which is the largest
   remaining gap between what the app claims and what it delivers.
3. **Answer D-04 and the sixth Hobby category** (3.2, 3.4).
4. **Accessibility and a real device** (3.6).

The thing worth protecting: every rule in this app lives in `client/src/domain`,
takes `now` as an argument, and is tested. `useGame` is the only place that
reads a clock. That is what made the last three weeks of changes cheap, and it
is the property to keep.
