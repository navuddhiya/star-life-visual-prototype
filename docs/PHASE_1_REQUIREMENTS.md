# Star Life — Phase 1 Requirements and Acceptance Criteria

**Status:** Draft for product-owner approval
**SDLC phase:** Requirements gathering and analysis
**Read with:** `SDLC_PHASE_1_BASELINE.md` and `SDLC_DECISION_REGISTER.md`

## Product outcome

The Phase 1 MVP must let a single player complete a short, personalized daily self-care ritual. The experience uses their chart-derived content to turn a small set of visible room stations into meaningful actions. The outcome is a comprehensible feedback loop—**do an aligned action, see energy and wellbeing change, understand why it was selected, return tomorrow**—rather than progression, competition, or endless play.

## Approved-for-planning boundaries

The requirements below use the original product roadmap. Bedroom/Sleep is a locked Phase 1 system, including the Bedroom room, sleep/wake state transitions, actions, neatness behavior, and tests.

| Classification | Included in the recommended Phase 1 MVP | Excluded from the recommended Phase 1 MVP |
|---|---|---|
| Player setup | Birth data capture, chart summary, avatar basics, Human Design environment | Social graph, account system, cloud profile |
| Daily activities | Manifestation in Hobby, eating in Kitchen, and sleep/wake actions in Bedroom | Outdoor activities, journal prompts, transits, birthdays |
| Game state | Energy, Mind/Body/Soul, Rahu/Ketu, daily bundles, completion state | Levels, XP, rankings, achievements, cosmetic economy |
| Presentation | Landscape mobile scenes, user-provided environment art, overlays, station hotspots, concise tooltips | Automated background-image generation, final visual asset production |
| Persistence | Encrypted local persistence and recovery on relaunch | Cross-device synchronization |
| Monetization | Not in the first vertical slice | Purchases, ad network integration, energy store |

## P0 requirements

| ID | Requirement | Measurable acceptance criteria |
|---|---|---|
| FR-01 | A player can create and revisit a local profile. | Birth date, time, and location are validated; the profile is encrypted locally; relaunching the app restores it without another onboarding flow. |
| FR-02 | The product derives a chart profile suitable for the action datasets. | The stored chart model exposes the required placements: Rising, Moon, Jupiter sign/house, Venus sign/house, 2nd/4th/6th/12th house information, Mars, Mercury, Saturn, Neptune, and Virgo indicators as applicable. Each required field has an explicit `known`, `unknown`, or `unavailable` state. |
| FR-03 | The player receives one Human Design environment. | Caves, Markets, Kitchens, Mountains, Valleys, or Shores is persisted as an environment key; Hobby, Kitchen, and Bedroom use the matching palette, lighting parameters, and asset bundle. |
| FR-04 | The Hobby room produces a daily manifestation bundle. | The engine derives one placement from each of the six manifestation categories for the player, selects exactly one of the three valid variations for each, caches the six results for the local day, and marks only their mapped stations as active. |
| FR-05 | The Kitchen produces a daily eating bundle. | The engine derives one placement from each of the six eating categories for the player, selects exactly one valid variation per category, caches the six results for the local day, and exposes exactly one eligible custom element if the selected bundle contains one. |
| FR-06 | A player can perform an active station action. | The action surface exposes the action title, energy cost, and “why”; tapping a valid hotspot triggers its mapped feedback, spends energy, applies its three stat deltas with clamping, recalculates mood, and persists the event. |
| FR-07 | Energy constrains action execution. | Energy is capped at 11; it regenerates by one unit per 2 hours based on persisted timestamps; an action requiring more energy than available cannot execute and provides a clear explanation. |
| FR-08 | Mind, Body, Soul, and Rahu/Ketu are deterministic. | Each stat remains in [0, 100]; decay is applied once per elapsed period; mood is recalculated after decay and after actions; the UI updates in under 100 ms on a supported device. |
| FR-09 | The player understands why an action is present. | Every active action has a reachable tooltip or detail panel that uses the dataset’s `Why` field and identifies the chart placement in plain language. It must be accessible by touch, not hover only. |
| FR-10 | The room experience is accessible in landscape mobile play. | Interactive targets are at least 44×44 pt, all controls have accessible labels, UI contrast meets WCAG AA, reduced motion disables non-essential animation, and only the active 1920×1080 equivalent room segment is visible at once. |
| FR-11 | State survives app restarts without duplicate daily resets or decay. | Reloading immediately changes neither daily action selection nor stats. A new local day generates the next bundle once. Decay uses a persisted calculation timestamp to avoid double application. |
| FR-12 | Visual feedback reflects state without creating a competitive loop. | Rahu shifts scene warmth, saturation, and outward particle motion; Ketu shifts toward cooler, softer, inward effects; avatar/environment changes remain subtle and not score-oriented. |
| FR-13 | Bedroom supports state-aware sleep and wake actions. | An AWAKE avatar receives five awake actions plus one sleep trigger; an ASLEEP avatar receives five sleep actions plus one wake trigger. Completing a trigger changes state, regenerates the correct bundle, updates persisted state, and exposes only valid Bedroom stations. |
| FR-14 | Bedroom neatness is visible and data-driven. | The normalized Bedroom content produces a neatness score; the selected visual state reflects organized, lived-in, or cluttered room treatment without changing station geometry or hiding required interactions. |

## Domain rules

### Energy and decay

Energy begins at or regenerates toward a natural cap of **11**. The state layer computes the number of two-hour regeneration intervals since its last energy calculation, adds that amount up to the cap, and moves the timestamp forward atomically. A completed action spends its dataset cost only after validation succeeds.

For each wellbeing stat, elapsed hours are computed from the last decay calculation. The current documented model is proportional decay: `newValue = currentValue × (1 - 0.25 × elapsedHours / 24)`, clamped to `[0, 100]`. Mood is derived from the post-decay stat average minus the documented time penalty, then normalized to the product’s `[-100, +100]` Rahu/Ketu scale. The architecture must keep these formulae isolated in a tested pure module so later product calibration does not affect rendering code.

### Daily bundles

The product must **not** randomly choose a player’s astrological sign. It must first resolve which six placement values belong to the current player, then choose a displayable action variation for each. The daily cache key is the player’s local date and room content family. One bundle is stored for `manifestation`, one for `eating`, and one state-aware bundle for `bedroom`.

### Station activation

Room furniture remains visible regardless of whether it is active. Only the stations represented by actions in the current daily bundle receive an accessible hotspot and a subtle affordance. A station may host more than one chosen action; the detail surface must let the player choose among them without creating overlapping inaccessible targets.

### Content contract

The production importer must normalize all CSV datasets to the same canonical action shape: `contentFamily`, `placementCategory`, `placementValue`, `variationId`, `title`, `stationId`, `animationId`, `energyCost`, `mindDelta`, `bodyDelta`, `soulDelta`, `why`, `customElement`, and optional `activityType`/`neatnessDelta`. Content validation rejects any action title over four words, missing station, missing animation, invalid cost, or stat deltas outside the approved range.

## Acceptance test scenarios

| Scenario | Given | When | Then |
|---|---|---|---|
| First daily load | A saved player with valid chart data | The player opens the app for the first time that day | The system applies decay once, derives Hobby, Kitchen, and Bedroom bundles, and opens in Hobby with six valid manifestation actions. |
| Action execution | An active station and sufficient energy | The player taps its hotspot and confirms an action | The animation/effect runs, energy falls by the action cost, stats and mood update, and the completion is persisted. |
| Insufficient energy | An active action costing more than current energy | The player attempts the action | No state is spent or updated; an accessible explanation is shown. |
| Relaunch | A player has already loaded today’s bundle | The player closes and reopens without crossing local midnight | The same daily actions and completed state are restored with no second decay. |
| New local day | A player’s saved daily key is earlier than today | The player opens the app | A fresh bundle is generated once for each enabled room family. |
| Mood presentation | A player crosses a mood threshold | State recalculates after an action or decay | Lighting/effects transition to the matching Rahu, balanced, or Ketu presentation without changing room geometry. |

## Phase 1 Bedroom system

Bedroom/Sleep is a Phase 1 epic. The normalized Bedroom action importer must filter by `activityType` rather than assume a fixed CSV action-column order. When the avatar is awake, it produces five `awake` actions and one `sleep` trigger. When asleep, it produces five `sleep` actions and one `wake` trigger. The state change must atomically persist the new avatar state, regenerate the eligible Bedroom bundle, apply the action outcome, and update the scene’s neatness treatment.

## Open decisions blocking architecture sign-off

Architecture may begin after the product owner approves the remaining proposed decisions: D-02 art direction, D-03 web production constraints, D-04 canonical manifestation dataset, and D-05 per-room daily bundle behavior. Bedroom scope is already locked to Phase 1.
