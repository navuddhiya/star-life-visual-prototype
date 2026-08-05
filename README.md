# Star Life — Web App MVP

Star Life is a personalized self-care game presented through a landscape mobile-game interface. Players complete chart-informed actions in three rooms—**Hobby**, **Kitchen**, and **Bedroom**—while managing energy, Mind, Body, Soul, and a Rahu–Ketu alignment state.

> **Current status:** The repository is intentionally handed off at the **approved SDLC planning boundary**. The existing Vite scene prototype is disposable reference material, not the production architecture. The next build milestone is **M0: a full-stack web foundation**.

## Start here

Any human developer or coding agent must read the following before editing code:

1. [`AGENTS.md`](./AGENTS.md) — mandatory constraints and operating rules.
2. [`docs/LLM_HANDOFF.md`](./docs/LLM_HANDOFF.md) — current state, locked decisions, and next task.
3. [`docs/SDLC_PHASE_1_BASELINE.md`](./docs/SDLC_PHASE_1_BASELINE.md) — authoritative Phase 1 scope.
4. [`docs/PHASE_1_REQUIREMENTS.md`](./docs/PHASE_1_REQUIREMENTS.md) — requirements and acceptance criteria.
5. [`docs/GAME_SHELL_UX_SPEC.md`](./docs/GAME_SHELL_UX_SPEC.md) — visual/interaction contract.
6. [`docs/WEB_MVP_ARCHITECTURE.md`](./docs/WEB_MVP_ARCHITECTURE.md) — target architecture and vertical slice.
7. [`docs/PHASE_1_WEB_BACKLOG.md`](./docs/PHASE_1_WEB_BACKLOG.md) — milestone and QA sequence.
8. Relevant source files in [`docs/source/`](./docs/source/) — original specs, datasets, and the layout grid.

## Locked Phase 1 scope

| Included | Explicitly excluded |
|---|---|
| Onboarding and local player profile | Multiplayer, social, ranking, XP, fans, currency, cosmetic economy |
| Chart-informed daily actions | Outdoor activity, transits, birthdays, journal, advanced astrology education |
| Hobby / Manifestation | Native iOS/Android packaging before web MVP validation |
| Kitchen / Eating | Automatic background-image generation |
| Bedroom / Sleep–Wake / Neatness | Copying branded UI assets, graphics, copy, or characters from any reference game |
| Energy, Mind/Body/Soul, Rahu–Ketu, state decay, local-day bundles | |
| Six Human Design environments | |

## Development commands

```bash
pnpm install
pnpm dev
pnpm check
pnpm build
```

The current codebase is a **static React/Vite prototype**. The planned product requires a full-stack web foundation as described in [`docs/WEB_MVP_ARCHITECTURE.md`](./docs/WEB_MVP_ARCHITECTURE.md). Do not mistake the current UI prototype for the approved production implementation.

## Visual contract in one sentence

Build a **custom Star Life landscape game shell** that borrows the reference game’s interaction hierarchy—resource rail, circular scene hotspots, contextual action card, and bottom dock—while using original Star Life assets and self-care mechanics.

## Repository layout

```text
client/                 Current React/Vite prototype
docs/                   SDLC, requirements, UX, architecture, and backlog
docs/source/            Copied original specifications, CSV action data, and layout grid
server/                 Current static-template compatibility server
AGENTS.md               Mandatory agent instructions
CLAUDE.md               Claude-compatible entry point
todo.md                 Active delivery checklist
```

## Project rules that must not drift

Each room is a full landscape scene. If a supplied background is a 5760×1080 panorama, the app renders exactly **one 1920×1080 room segment at a time**; it never shrinks all three rooms into one viewport. Furniture geometry comes from the supplied layout grid and is fixed across environment skins. Windows are transparent apertures that reveal the background layer. No new generated background art is part of this build path.

For the complete continuation brief, read [`docs/LLM_HANDOFF.md`](./docs/LLM_HANDOFF.md).
