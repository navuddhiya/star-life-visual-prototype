# Star Life — Web MVP Architecture and Vertical-Slice Plan

**Status:** Draft for approval before implementation
**Scope:** Phase 1 web MVP, including Hobby, Kitchen, Bedroom, all core wellbeing systems, six environment skins, and the custom game shell.

## 1. Architecture choice

Star Life will be a **full-stack responsive web app**. The client renders the landscape game shell; the server validates player state transitions and persists the game. This avoids trusting browser-only timers or action outcomes, protects sensitive profile data, and gives the product a clean path to a later mobile wrapper.

| Layer | Responsibility | Proposed implementation |
|---|---|---|
| Client | Landscape game shell, onboarding, scene rendering, accessibility, local optimistic feedback | React 19, TypeScript, Tailwind, Wouter, shadcn primitives |
| API | Authenticated contracts, profile setup, bootstrap state, action execution, content delivery | tRPC procedures over Express |
| Domain engine | Deterministic energy, decay, daily bundle, mood, and sleep/wake rules | Pure TypeScript modules with Vitest coverage |
| Persistence | Accounts, player data, content records, state snapshots, event log, asset manifest | Drizzle schema with managed database |
| Asset delivery | User-supplied room/background art and future environment bundles | Managed object storage references; never blob data in database rows |

## 2. Primary data model

The game writes state through auditable events. The persisted current state is a fast read model; the event log explains how it changed.

| Model | Key fields | Purpose |
|---|---|---|
| `player_profiles` | user ID, display name, IANA timezone, setup completion | Keeps player-level settings separate from authentication. |
| `birth_profiles` | player ID, birth date/time/location, consent version | Stores sensitive source data only when needed for chart calculation. |
| `chart_profiles` | player ID, normalized placements JSON, calculation version, calculated time | Supplies deterministic placement values to content selection. |
| `avatar_profiles` | player ID, skin/hair/clothing selections, avatar pose | Stores player expression without coupling it to game state. |
| `environment_profiles` | player ID, environment key, visual preferences | Selects one of six Human Design scenes and associated assets. |
| `game_states` | player ID, mind, body, soul, energy, mood, sleep state, neatness, last decay/energy timestamps | Current validated gameplay state. |
| `daily_bundles` | player ID, local date, room family, sleep state snapshot, seed, generation version | Ensures daily actions stay stable after reload. |
| `daily_bundle_items` | bundle ID, content action variation ID, station, order, completion time | Snapshots the exact actions shown that day. |
| `action_events` | player ID, bundle item ID, event type, before/after state, occurred time | Auditable completion history and future insights source. |
| `content_actions` | family, placement category/value, title, station, animation, energy, deltas, why, activity type | Normalized imported manifestation, eating, and bedroom action data. |
| `content_custom_elements` | action variation ID, element key, scene behavior | Associates optional Kitchen custom elements with selected actions. |
| `scene_assets` | environment, room, asset type, storage URL, dimensions, version | Maps user-supplied art and overlays to a room scene. |

## 3. State engine contracts

All state changes run through tested domain functions before they are saved.

| Function | Inputs | Output/guard |
|---|---|---|
| `applyElapsedTime` | current state, UTC now, player timezone | Adds eligible energy, applies stat/mood decay once, and advances timestamps atomically. |
| `ensureDailyBundle` | player chart, room family, local date, state, content catalog | Returns a stable bundle or creates a seeded one after validating eligible placement content. |
| `executeAction` | player state, selected bundle item, UTC now | Rejects inactive/completed/insufficient-energy actions; otherwise applies deltas, energy cost, mood, and event. |
| `transitionSleepState` | player state, selected sleep/wake item | Validates the transition, changes AWAKE/ASLEEP, then generates the correct Bedroom bundle. |
| `deriveNeatness` | normalized Bedroom placements | Produces a clamped room presentation band without changing station geometry. |
| `deriveScenePresentation` | environment, time of day, mood, neatness | Returns overlay/tone/particle parameters for the client scene. |

`executeAction` and `transitionSleepState` run in server transactions. A client may animate optimistically but must reconcile with the returned canonical state.

## 4. Content normalization pipeline

The CSV files are authoring inputs, not runtime data formats. A one-time import command will validate and normalize them into the `content_actions` catalog. The importer must reject invalid rows and produce a readable report for content QA.

| Content family | Placement categories | Runtime bundle rule |
|---|---|---|
| Manifestation | Rising, 2nd House Ruler, Jupiter Sign, Jupiter House, Venus Sign, Venus House | Six chart-derived actions in Hobby; one chosen variation per category. |
| Eating | Moon, 6th House Ruler, Venus, 2nd House, Mars, 4th House | Six chart-derived actions in Kitchen; one eligible custom element is selected or synthesized from the bundle. |
| Bedroom | 12th House Ruler, Moon, Rising, Venus, 6th House Ruler, Mercury, Saturn, Virgo, 8th House Ruler, Neptune | State-aware bundle: five matching `awake` or `sleep` actions plus one `sleep` or `wake` transition action. |

The canonical manifestation source is `STAR_LIFE_MANIFESTATION_ACTIONS.csv` for the initial import because its action/animation/station triples are adjacent. A separate row-level QA report will compare it with `STAR_LIFE_MANIFESTATION_COMPLETE.csv` before catalog publication.

## 5. API contract map

| Procedure | Authorization | Purpose |
|---|---|---|
| `profile.get` / `profile.save` | Protected | Read and validate onboarding, timezone, avatar, and environment selections. |
| `game.bootstrap` | Protected | Apply elapsed time, ensure all three bundles, and return the canonical game-shell payload. |
| `game.executeAction` | Protected | Validate and complete a selected bundle action transactionally. |
| `game.transitionSleep` | Protected | Validate sleep/wake action and return the new Bedroom bundle/state. |
| `game.getRoom` | Protected | Return active room scene configuration, stations, asset references, and bundle items. |
| `content.getWhy` | Protected | Return educational explanation content for a selected action. |
| `settings.updateTimeMode` | Protected | Persist player-controlled day/night preference if it is enabled in Phase 1. |

## 6. Client component map

| Component | Responsibility |
|---|---|
| `GameShell` | Owns bootstrap query, app-level loading/recovery, landscape boundary, and persistent HUD. |
| `ResourceRail` | Energy capsule with countdown, three wellbeing donuts, utility affordances. |
| `RoomStage` | Renders exactly one room at a time with selected 1920×1080 scene geometry. |
| `SceneLayerStack` | Background segment, transparent window/exterior layer, day/night overlay, mood layer, avatar, stations, hotspot layer. |
| `RoomNavigator` | Hobby ↔ Kitchen ↔ Bedroom movement without resetting bootstrap state. |
| `StationHotspot` | Accessible circular hit target tied to a canonical station ID. |
| `ActionSheet` | Shows short action copy, cost, why, confirmation, completion or energy error. |
| `MoodRail` | Persistent Ketu ☋ → Rahu ☊ state and accessible numeric description. |
| `BedroomStatePanel` | Lightweight indication of AWAKE/ASLEEP state and transition context. |

## 7. Vertical slice order

The first build validates the entire architecture with the smallest credible experience. It does not wait for final art or every row of content.

| Slice step | Demonstrates | Completion test |
|---|---|---|
| **V1 — Foundation** | Auth, profile, deterministic fixture chart, environment choice, database migration | New player can sign in, set data, and reopen it. |
| **V2 — Core engine** | Energy, decay, mood, state persistence, action events | Controlled elapsed-time test applies values once and survives reload. |
| **V3 — Three-room loop** | One content action in Hobby and Kitchen, plus Bedroom sleep/wake transition | Player travels through all rooms and receives server-validated state changes. |
| **V4 — Content catalog** | Full normalized CSV imports and daily bundle generation | Every required chart fixture generates valid, mapped actions with no missing station/animation. |
| **V5 — Six environments** | Background/overlay asset manifest, palette tokens, day/night/mood visuals | Same station geometry works across all environment skins and lighting states. |
| **V6 — Beta quality** | Accessibility, recovery, responsive landscape, performance, audit checks | All Phase 1 acceptance scenarios pass before beta access. |

## 8. Test plan

| Test layer | Examples | Exit condition |
|---|---|---|
| Unit | Decay math, energy interval math, mood clamp, bundle selection, sleep state transition, neatness band | Deterministic inputs return exact expected outputs. |
| Content validation | Missing mappings, titles over four words, invalid station, invalid costs, duplicate variations | Import fails with row-specific QA output. |
| API integration | Bootstrap idempotency, action transaction, insufficient-energy rejection, midnight bundle rotation | State never double-spends, double-decays, or regenerates an invalid bundle. |
| UI integration | Hotspot focus/tap, action sheet, room changes, resource updates, reduced motion | Player can complete the main loop using touch, keyboard, or screen reader. |
| Manual visual QA | All six environments × three rooms × day/night × mood bands | Only one full room is visible; chrome remains legible; hotspot coordinates land on the correct station. |

## 9. Implementation gate

Implementation begins only after this architecture, the UX specification, and the corrected Phase 1 requirements are accepted together. At that point, the project should be upgraded from static frontend to full-stack web capability, and work should begin with V1 rather than rebuilding visual scenes in isolation.
