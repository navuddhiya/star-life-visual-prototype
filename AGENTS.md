# Star Life — Mandatory Instructions for Coding Agents

This repository is a **continuation handoff**. Do not begin by redesigning the interface or generating new assets. First recover the locked product intent.

## Required reading order

Before touching code, read these files in order:

1. `docs/LLM_HANDOFF.md`
2. `docs/SDLC_PHASE_1_BASELINE.md`
3. `docs/PHASE_1_REQUIREMENTS.md`
4. `docs/GAME_SHELL_UX_SPEC.md`
5. `docs/WEB_MVP_ARCHITECTURE.md`
6. `docs/PHASE_1_WEB_BACKLOG.md`
7. `docs/SDLC_DECISION_REGISTER.md`
8. Every relevant original source in `docs/source/` before changing content, gameplay, visuals, room geometry, or datasets.

If two documents conflict, use this precedence:

1. Latest explicit product-owner instruction recorded in `docs/LLM_HANDOFF.md`.
2. `docs/SDLC_PHASE_1_BASELINE.md` and `docs/PHASE_1_REQUIREMENTS.md`.
3. `docs/SDLC_DECISION_REGISTER.md`.
4. Original source specifications in `docs/source/`.
5. Existing prototype code.

If a conflict remains unresolved, stop and ask the product owner. Do not silently reinterpret it.

## Locked product decisions

- **Phase 1 includes all three rooms:** Hobby/Manifestation, Kitchen/Eating, and Bedroom/Sleep–Wake with neatness.
- Build a **full-stack responsive web app first**. The existing static Vite app is only a disposable visual prototype.
- The visual direction is **minimal game art** with clean lines, flat colors, fixed room geometry, and user-supplied room/background assets.
- Use a **custom** Star Life game shell inspired only by the reference game’s interaction hierarchy. Never copy branded graphics, characters, textual copy, or proprietary assets.
- Do **not** initiate image generation for backgrounds. The player/user will supply background artwork.
- Every active room fills one full landscape game viewport. A 5760×1080 backdrop represents three 1920×1080 room segments; never show all three compressed in one screen.
- Hotspots are solid-color circular rings with a white inner disc. Place them directly on canonical furniture stations; do not use text buttons floating in the scene.
- Ketu **☋** is the left/negative end of the alignment rail; Rahu **☊** is the right/positive end.
- Energy cap is **22** (raised from 11 by the product owner, 2026-08-14); regeneration is **+1 every 2 hours**. Do not add purchases, ads, currency, XP, levels, fan counts, or artificial reward loops.
- Action titles remain concise: **three to four words**.
- A Bedroom player who is awake receives five awake actions plus one sleep transition; an asleep player receives five sleep actions plus one wake transition. Regenerate the Bedroom bundle on transition.
- Implement all gameplay formulae in isolated, tested domain modules. The UI is never the source of truth for player state.

## Room geometry contract

Use the supplied layout grid in `docs/source/STAR_LIFE_COMPLETE-LayoutGrid.csv`. Treat Hobby, Kitchen, and Bedroom as **independent local room grids**. Map each grid to a 1920×1080 design coordinate system and scale it responsively without changing furniture proportions or cell spans.

Do not model the room system as a global 5760px SVG coordinate plane inside a 1920px viewport. Use a selected room component or a correctly cropped segment instead.

## Game-shell contract

- The room scene is full-bleed under the HUD.
- The top rail includes Star Life branding, energy/recharge, and dynamic Mind/Body/Soul doughnuts.
- The bottom rail includes Ketu–Rahu alignment and compact room context.
- Day/night affects window/exterior darkness and interior lighting; the app is inside a house.
- Environment tokens change with the selected Human Design environment but preserve chrome geometry and station coordinates.
- Keep avatars mostly static; use small, appropriate action feedback such as hair/clothing movement, lamp glow, particles, or brief action illustrations.
- Support landscape touch, keyboard, screen-reader labels, reduced motion, contrast, and 44px minimum targets.

## Implementation process

1. Work only on the approved milestone in `docs/PHASE_1_WEB_BACKLOG.md`.
2. Update `todo.md` before starting a material scope change.
3. Keep domain rules, persistence, content normalization, and rendering separate.
4. Run `pnpm check` after TypeScript changes and `pnpm build` before proposing a release.
5. Add or update tests alongside every game-rule change.
6. Update the relevant SDLC document and `docs/LLM_HANDOFF.md` after a milestone materially changes project state.
7. Create a concise commit that explains the milestone, verification, and remaining risks.

## First task for the next agent

Do **not** rebuild scenes. Start **M0 — Web foundation**: upgrade this project to the required full-stack capability, establish the initial schema/migration/test baseline, and add a protected empty game route. Follow `docs/WEB_MVP_ARCHITECTURE.md` exactly.
