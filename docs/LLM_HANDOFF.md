# Star Life — LLM Continuation Handoff

**Repository state:** SDLC planning is complete. The project is ready to enter **M0 — Web foundation** after the product owner approves the web Phase 1 plan. No production backend, database schema, or gameplay engine has been built yet.

## What Star Life is

Star Life is a personalized self-care game that turns a player’s astrology-chart placements into short daily actions. The game is not a competitive progression product. Its intended loop is: open the app, see a small set of aligned actions, interact with room stations, understand why an action appears, observe calm wellbeing feedback, and return later.

## Product-owner decisions that are locked

| Topic | Locked decision |
|---|---|
| **Phase 1 rooms** | Hobby/Manifestation, Kitchen/Eating, and Bedroom/Sleep–Wake are all Phase 1. |
| **Platform** | Build a responsive, full-stack **web app first**. Evaluate native mobile packaging only after the web MVP validates the product. |
| **Game shell** | Use a custom Star Life landscape HUD modeled on the reference game’s *interaction hierarchy* only: top resource rail, circular scene hotspots, contextual action card, and bottom dock. |
| **Visual source** | The user will provide room/background art. Do not trigger image generation. Use original Star Life overlays and transparent window apertures. |
| **Art direction** | Minimal game art: clean lines, flat colors, readable silhouettes, and fixed furniture geometry. |
| **Room viewport** | One room is always visible at a time. A 5760×1080 background is three 1920×1080 segments; crop/select one, never compress all three into the active viewport. |
| **Data source** | Start with `STAR_LIFE_MANIFESTATION_ACTIONS.csv`, but generate a row-level QA comparison against `STAR_LIFE_MANIFESTATION_COMPLETE.csv` before importing production content. |
| **Energy** | Cap 11; regenerate one point every two hours; actions cost 4, 6, or 8. No purchases, ads, XP, currency, levels, or fan counts in Phase 1. |
| **Alignment bar** | Ketu ☋ on the left/negative end; Rahu ☊ on the right/positive end. |

## Phase 1 functional scope

| Room | Required player loop | Station geometry source |
|---|---|---|
| **Hobby** | Six chart-derived manifestation actions, mapped to stations, with energy/stat effects and an explanatory reason. | Layout grid CSV |
| **Kitchen** | Six chart-derived eating actions, including one daily custom element. | Layout grid CSV |
| **Bedroom** | AWAKE/ASLEEP state system, five valid state actions plus one sleep/wake transition action, and neatness presentation. | Layout grid CSV |

Common systems are player profile, birth/chart data, avatar preferences, one of six Human Design environments, energy, Mind/Body/Soul, Rahu–Ketu mood, daily bundle caching, persistence, and action-event history.

## Why the existing prototype must not be treated as a production base

Earlier work explored generated panoramas and a static Vite scene prototype. It repeatedly failed the required room geometry: it could render a full 5760px view inside a 1920px screen, producing tiny/cramped furniture and broken hotspot alignment. The correct design is independent full-screen rooms or properly selected 1920px segments, using each room’s local grid. The current code can be referenced for experiments only; it is not approval to ship its layout or visual style.

## Required document reading sequence

Read in this order before coding:

1. [`../AGENTS.md`](../AGENTS.md)
2. [`SDLC_PHASE_1_BASELINE.md`](./SDLC_PHASE_1_BASELINE.md)
3. [`PHASE_1_REQUIREMENTS.md`](./PHASE_1_REQUIREMENTS.md)
4. [`GAME_SHELL_UX_SPEC.md`](./GAME_SHELL_UX_SPEC.md)
5. [`WEB_MVP_ARCHITECTURE.md`](./WEB_MVP_ARCHITECTURE.md)
6. [`PHASE_1_WEB_BACKLOG.md`](./PHASE_1_WEB_BACKLOG.md)
7. [`SDLC_DECISION_REGISTER.md`](./SDLC_DECISION_REGISTER.md)
8. The source documents and CSV data in [`source/`](./source/).

## Exact geometry rule

The supplied room art/design reference uses a 5760×1080 source image with three equal room regions:

| Room | Panorama source region | Active design viewport |
|---|---:|---:|
| Hobby | x = 0–1920 | 1920×1080 |
| Kitchen | x = 1920–3840 | 1920×1080 |
| Bedroom | x = 3840–5760 | 1920×1080 |

For in-app overlays, normalize station locations using each room’s own six-column grid from the supplied CSV. Do not use a global 20-column house grid as the rendering coordinate system. Furniture and windows must remain locked to the local grid across all six environment skins. Windows are transparent cutouts through which the supplied background layer appears.

## Environment direction

| Environment | Lighting / palette intent |
|---|---|
| Caves | Jewel tones, warm metals, 2700K amber |
| Markets | Bright neutrals, coral/teal/yellow accents, 5000K clear |
| Kitchens | Terracotta, ochre, sage, emerald, 3500K warm-bright |
| Mountains | White/grey/silver/cool blue, 5500K clear |
| Valleys | Beige/taupe/warm gold, 3000K warm-soft |
| Shores | Cool grey/ocean blue/rose gold, 4000K balanced |

Day/night is an indoor state: day uses natural window light; night darkens the exterior view and shifts emphasis to environment-specific interior lighting. Rahu/Ketu is a separate mood overlay layer.

## Recommended next action

Start **M0 — Web foundation**, not another visual prototype:

1. Upgrade the project from static frontend to full-stack web capability.
2. Add the first database schema/migration, starting with users, player profile, game state, and a minimal fixture-player path.
3. Create an authenticated empty game route and tRPC bootstrap contract.
4. Add the test runner and one test proving the new game-state module can be imported.
5. Do not implement final visuals, full datasets, or image assets in M0.

## Non-negotiable coding rules

- Keep game calculations in pure, tested modules.
- Server-validate every action transition; never trust the client as the state authority.
- Cache daily bundles by local date and room family. Bedroom’s bundle also depends on AWAKE/ASLEEP state.
- Action titles must be concise—three to four words.
- Each action maps to its correct animation/feedback; use lightweight feedback, not complex avatar animation.
- Only one random custom station may be loaded at a time, and at least one eligible custom station should be loaded when the content rule applies.
- Preserve accessible touch targets, keyboard navigation, screen-reader labels, contrast, and reduced-motion support.
- When a decision is unclear, ask the product owner; do not invent a new visual/system direction.

## Known decisions to revisit later

The full formula specification and environment art assets should be reviewed with the product owner before final content calibration. The action-content import QA report must resolve all mapping differences between the two manifestation CSVs before the production catalog is considered complete.

## Handoff verification

Before starting, run:

```bash
pnpm install
pnpm check
pnpm build
```

**Verification completed for this handoff:** `pnpm check` and `pnpm build` both passed before the Git handoff was prepared. The current prototype build emits two non-blocking warnings: a CSS `@import` ordering warning in the existing prototype stylesheet and a JavaScript bundle-size advisory. Neither blocks M0, but the new implementation should correct the stylesheet import order and introduce route/component code splitting before beta.

If the commands pass in your environment, begin M0. Update `todo.md`, this handoff, and the relevant architecture/requirements document after every materially completed milestone.
