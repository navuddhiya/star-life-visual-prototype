# Star Life — Phase 1 SDLC Baseline

**Status:** Draft for product-owner approval
**Purpose:** Replace ad hoc prototype work with a controlled, testable delivery plan.
**Implementation status:** No new product implementation begins from this baseline until its explicit decisions are approved.

## 1. Product definition

Star Life is a **personalized self-care experience presented through a lightweight mobile-game loop**. A player maintains an avatar by completing chart-informed daily actions, observing changes to Mind, Body, Soul, energy, and a Rahu-to-Ketu alignment state. The product is not a competitive or progression-driven game; its intended outcome is personal reflection and a sustainable daily check-in ritual.

## 2. Planning source hierarchy

Where documents disagree, the following hierarchy applies until a product-owner decision changes it.

| Priority | Source | Use in planning |
|---:|---|---|
| 1 | Latest explicit product-owner direction | Controls current scope and visual/interaction decisions. |
| 2 | `STAR_LIFE_SCOPE_AND_PHILOSOPHY.md` | Controls product purpose, Phase 1 boundaries, and anti-gamification principles. |
| 3 | `STAR_LIFE_PHASE_1_PRODUCT_BACKLOG.md` | Controls user stories and measurable acceptance criteria once reconciled with scope. |
| 4 | `STAR_LIFE_GAME_MECHANICS.md` | Controls formulas, state transitions, content-selection rules, and animation mapping. |
| 5 | Design, graphics, color, and layout documents | Control visual production constraints after product scope is approved. |
| 6 | Existing prototype code | Disposable reference only; it is not a product requirement. |

## 3. Proposed Phase 1 scope

The recommended MVP is deliberately narrow: an offline-first daily ritual with onboarding, three actionable rooms, dynamic environment presentation, persistent wellbeing state, and explainable personalized actions.

| Area | Phase 1 candidate | Acceptance outcome |
|---|---|---|
| Onboarding | Birth data, chart summary, avatar basics, Human Design environment | A player can complete setup and reopen the same profile locally. |
| Daily ritual | Six manifestation actions in Hobby, six eating actions in Kitchen, and a state-aware Bedroom bundle | Each displayed action maps to the player’s actual placement, a station, a cost, stat impacts, animation, and a concise explanation. |
| Core state | Mind, Body, Soul, energy, Rahu/Ketu mood, timestamps, sleep state, and Bedroom neatness | State persists and is recalculated correctly on app open. |
| Environment | One selected Human Design vibe across the home | User-supplied base backgrounds and room overlays maintain the chosen vibe consistently. |
| Feedback | Station hotspot, action detail, short animation/effect, stat and energy update | Performing a valid action yields immediate, legible feedback. |
| Accessibility | Landscape mobile play, touch targets, reduced motion, readable contrast | Essential actions are operable without hover and remain legible in every vibe. |

## 4. Explicit Phase 1 exclusions

The following are excluded from the recommended MVP unless separately approved: multiplayer, social features, progression or achievement systems, cloud sync, outdoor activities, transit mechanics, birthdays, journaling, advanced chart education, cosmetic sales, and production monetization integrations.

The Bedroom/Sleep system is **locked Phase 1 scope**, including its room, state-aware action generation, sleep/wake transitions, neatness behavior, and navigation.

## 5. Core player loop

1. The player opens the app and the system loads persisted state.
2. Decay is applied once using the elapsed time since the last calculation.
3. The app derives today’s eligible actions from the player’s chart and chooses a variation for each required placement category.
4. The player enters Hobby, Kitchen, or Bedroom, identifies active stations, and selects an action.
5. The app validates energy, plays mapped feedback, applies stat deltas, spends energy, recalculates mood, and persists the event and state.
6. The player can see why the action was selected without leaving the room.

## 6. Product rules retained for architecture

| Rule | Baseline behavior |
|---|---|
| Energy | Natural maximum is **11**; one point regenerates every **2 hours**; actions cost 4, 6, or 8 except when future content explicitly allows another cost. |
| Stats | Mind, Body, and Soul range from 0–100 and decay by 25% of their current value per 24 elapsed hours. |
| Mood | Mood is derived from the stat average with an additional time penalty, clamped to the Rahu/Ketu range. |
| Daily action selection | Select the action *variation* randomly; derive the placement itself from the player’s chart rather than choosing an unrelated sign at random. |
| Custom element | Kitchen selection must expose exactly one active custom element when eligible content provides one. |
| Action copy | Actions must use a concrete verb, retain a playful descriptor where appropriate, and fit within 3–4 words. |
| Visual feedback | Mood affects lighting, weather, particle direction, saturation, and subtle avatar/environment state—not competitive rewards. |

## 7. Visual-production baseline

The production visual system will consume **user-supplied environment backgrounds** rather than wait on automatic image generation. Each interactive screen renders one room only, even when the supplied art originates as a 5760×1080 panorama. The room renderer maps the selected 1920×1080 segment to the active room and never exposes the full panorama as a cramped viewport. Room layers preserve the supplied room-grid geometry and expose transparent window apertures so the supplied environment image can sit behind them. Day/night and Rahu/Ketu changes are composited as in-app overlays, not replacement room layouts.

Room art follows the locked **minimal game-art** direction: clean lines, flat colors, readable silhouettes, and environment-specific lighting. The custom game shell follows the approved mobile-game reference’s interaction hierarchy without copying its branded assets, characters, copy, or proprietary graphics.

## 8. Definition of done for a Phase 1 vertical slice

A vertical slice is complete only when a new player can onboard, receive a deterministic chart fixture, enter their environment, complete one valid Hobby action, one valid Kitchen action, and a Bedroom sleep or wake transition, see immediate state changes, reopen the app with state retained, and observe correct decay after a simulated elapsed period. It must pass unit tests for state logic, integration tests for persistence and daily selection, and manual landscape-device acceptance checks.

## 9. Required product-owner decisions

| ID | Decision | Recommended baseline | Why it must be explicit |
|---|---|---|---|
| D-01 | Bedroom/Sleep scope | **Phase 1, locked.** | The room, state machine, neatness behavior, content, and tests are required in the web MVP. |
| D-02 | Visual direction | **Minimal game room art** plus user-supplied backgrounds; custom Star Life chrome follows the approved mobile-game interaction hierarchy. | Locked product-owner direction. |
| D-03 | Production target | **Full-stack responsive web app first**; use the web MVP to validate the experience before any native packaging. | Locked product-owner direction. |
| D-04 | Which manifestation CSV is canonical? | `STAR_LIFE_MANIFESTATION_ACTIONS.csv`, pending a content QA diff. | The two files disagree on action/station mappings. |
| D-05 | Daily bundle structure | Six chart-derived actions in Hobby, six in Kitchen, and a state-aware six-action Bedroom bundle, each cached for the player’s local day/state. | Locked for Phase 1 planning. |

## 10. Next SDLC deliverable

After the five decisions above are approved, the next artifact is a **system architecture document** defining domain models, normalization of the action datasets, state transitions, offline persistence, screen flows, test strategy, and the first sprint backlog. No visual rebuild or asset generation is part of that step.
