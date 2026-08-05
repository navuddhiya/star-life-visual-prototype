# Star Life — Phase 1 Web Backlog and QA Milestones

**Status:** Planning draft; no implementation work is authorized by this document alone.

## Delivery sequencing

The backlog follows dependency order. Each milestone is demonstrable on its own and must meet its exit criteria before the next begins.

| Milestone | Product result | Primary dependencies | Exit criteria |
|---|---|---|---|
| **M0 — Web foundation** | Full-stack web scaffold with auth, database, test runner, and environment configuration | Approval of architecture | A signed-in user can load a protected empty game route; migrations and tests run in CI. |
| **M1 — Profile and catalog** | Onboarding data model, fixture chart, normalized content catalog, import QA report | M0 | At least one valid fixture player resolves all required placement categories with no invalid catalog rows. |
| **M2 — State engine** | Energy, decay, mood, daily bundles, action events, sleep/wake transitions | M1 | Unit and API tests prove no double decay, double spend, invalid bundle, or invalid sleep transition. |
| **M3 — Game shell** | Custom landscape shell, resource rail, room navigator, action sheet, accessibility baseline | M2 | Player can navigate the three empty room stages with persistent HUD and keyboard/touch support. |
| **M4 — Three-room vertical slice** | One functional action family path in each room and Bedroom state transition | M3 | One player can complete Hobby, Kitchen, and Bedroom interactions through the server-validated flow. |
| **M5 — Complete content and environments** | All action content, six environments, day/night/mood layers, neatness variants | M4 + supplied art assets | Every catalog fixture produces valid visible stations; every environment/room state passes visual QA. |
| **M6 — Release readiness** | Error recovery, responsive QA, accessibility QA, analytics decision, beta checklist | M5 | All critical acceptance criteria pass and a beta release candidate is approved. |

## Sprint-level backlog

| Sprint | Stories | Definition of done |
|---|---|---|
| **Sprint 0** | Upgrade to full-stack web capability; define schema/migrations; configure test tooling; create a fixture-data policy. | Schema migration succeeds, protected route works, CI runs typecheck and tests. |
| **Sprint 1** | Build profile, chart input contract, environment selection, avatar preference persistence, and content importer. | Profile survives reload; import report catches invalid CSV rows; fixture chart resolves the required placement values. |
| **Sprint 2** | Implement state engine and APIs for bootstrap, action execution, bundle generation, energy, decay, mood, and Bedroom transitions. | All pure engine functions and server transactions have unit/integration coverage. |
| **Sprint 3** | Implement GameShell, resource rail, action card, room navigation, hotspots, and scene-layer contract. | One room at a time fills the landscape game viewport; no panorama is shown as a compressed scene. |
| **Sprint 4** | Connect Hobby, Kitchen, and Bedroom content to stations; add complete state behavior and feedback. | Valid player flow completes an action in each room and persists every result. |
| **Sprint 5** | Apply six environment skins; add supplied scene assets, day/night, Rahu/Ketu, neatness, and visual accessibility QA. | All visual combinations use fixed station geometry and remain legible. |
| **Sprint 6** | Performance, fault recovery, content QA, automated regression, and beta readiness. | No P0 defects remain; acceptance suite and release checklist pass. |

## Quality gates

| Gate | Required evidence |
|---|---|
| **Content gate** | Catalog import report with zero missing station, animation, cost, placement category, or explanation fields. |
| **Rules gate** | Tests for max energy, two-hour regeneration, 24-hour stat decay, mood clamp, local-day behavior, state transitions, and action idempotency. |
| **Visual gate** | Desktop and landscape phone screenshots for all three rooms in six environment skins, day/night state, and Rahu/balanced/Ketu states. |
| **Accessibility gate** | Keyboard-only room completion path, labeled controls, 44px targets, contrast review, and reduced-motion check. |
| **Data safety gate** | Authorization checks for all player state endpoints; no birth profile or state visible to another authenticated user. |
| **Release gate** | Error boundary, loading and empty states, migration rollback plan, beta script, and production monitoring decision. |

## Deferred work

Phase 1 completion does not include outdoor activities, transit logic, birthdays, journal prompts, social features, progression systems, or native iOS/Android packaging. Those items remain future roadmap work and cannot interrupt a Phase 1 milestone unless the product owner reprioritizes them.
