# Star Life — Web-App-First Delivery Plan

**Status:** SDLC planning draft
**Product scope:** Original Phase 1, including Hobby, Kitchen, and Bedroom.
**Target:** A responsive, account-based web application that is designed as a landscape mobile game first and can later inform native packaging.

## 1. Delivery approach

The web app will be built as a real product rather than a sequence of visual mockups. It will use authenticated persistence, a normalized action-content catalog, deterministic state calculation, and a game-shell interface. The current static prototype becomes a reference for interaction experiments only; it is not the production foundation.

| Delivery stage | Outcome | Not yet included |
|---|---|---|
| **A. Product foundation** | Authenticated account, profile, local time settings, persistent game state, content-import model | Final scene art and monetization |
| **B. Rules engine** | Energy, stat decay, Rahu/Ketu calculation, daily bundle caching, action completion log | Scene polish and animation assets |
| **C. First vertical slice** | One environment, all three rooms, a fixture chart, one action per room family, sleep/wake transition | Full action catalog and all six environments |
| **D. Phase 1 content completion** | All manifestation, eating, and bedroom action datasets; six environment presentations; neatness variations | Phase 2 systems |
| **E. Quality and release readiness** | Acceptance tests, data migration, accessibility, performance, error recovery, beta feedback | Native mobile packaging |

## 2. Web architecture decision

The production web app should be upgraded from the current static prototype to a **full-stack web application** before feature work begins. The server layer will own authenticated persistence, content validation, state transitions, and event logging. The client will render the responsive landscape game shell and use optimistic feedback only where server validation can safely reconcile it.

The production architecture will separate gameplay rules from presentation. This allows the same deterministic engine to be tested independently of the room art, makes future mobile packaging viable, and prevents the UI from becoming the source of truth for player state.

## 3. Original Phase 1 functional scope

| Room | Content family | Required systems | Required scene stations |
|---|---|---|---|
| **Hobby** | Manifestation | Six chart-derived actions, mapped feedback, action explanation, stat/energy update | Window, mirror, sofa chair, desk, hobby shelf |
| **Kitchen** | Eating | Six chart-derived actions, one daily custom element, mapped feedback, stat/energy update | Fridge, microwave, stovetop, snack cupboard, snack jars, fruit bowl, dining table, sink |
| **Bedroom** | Sleep/Wake | Awake/asleep state machine, 5 matching actions plus one state transition, neatness presentation | Bed, mirror, closet, dressing table, nightstand, sink, floor, window |

All three rooms use the same persisted wellbeing state: energy, Mind, Body, Soul, Rahu/Ketu, environment, timestamps, avatar state, action bundles, and event history.

## 4. Custom game-shell UX direction

The interface will borrow the **interaction grammar** of the provided mobile-game reference, not its branded assets, characters, copy, or proprietary graphics. The result remains recognizably Star Life.

| Shell area | Star Life implementation |
|---|---|
| **Top resource rail** | A compact fixed rail with a Star Life mark, an 11-point energy capsule with recharge countdown, optional current-day indicator, and three small dynamic wellbeing donuts. It does not show levels, fans, or currency because those contradict Star Life’s self-care philosophy. |
| **Playable scene** | Full-bleed 16:9 landscape room art with avatar and user-supplied background layers. Active stations receive solid-color circular hotspot rings with a high-contrast white core and a subtle directional affordance; no text or generic icon is embedded in the circle. |
| **Action interaction** | Selecting a hotspot opens a contextual action card/bottom sheet with concise action copy, energy cost, an explicit “Why this today?” explanation, and a clear perform/cancel outcome. |
| **Bottom dock** | A persistent but compact dock provides room navigation, Rahu/Ketu balance, and contextual active-action count. It never overlaps the scene’s tap targets. |
| **State feedback** | Day/night changes exterior and room lighting. Rahu/Ketu shifts temperature, saturation, and particle direction. Changes are functional and calm rather than reward spectacle. |
| **Environment skinning** | Caves, Markets, Kitchens, Mountains, Valleys, and Shores each supply their palette, contrast tokens, lighting temperature, and hotspot accent while retaining the same interaction geometry. |

All chromed controls use solid colors, sharp readable outlines, and controlled depth. The game shell avoids ombré color fades, copied visual assets, fake currency systems, and juvenile reward cues.

## 5. Phase 1 user journey

The player creates an account, enters or confirms birth data, completes a minimal avatar and environment setup, then lands in Hobby. The app applies elapsed-time decay once, loads today’s room bundles, and shows six active activities across the room stations. The player moves between Hobby, Kitchen, and Bedroom through an explicit room navigator. Completing an activity updates the visible resource rail and scene feedback immediately; the app saves the validated event and recalculated state. The Bedroom transitions the avatar between AWAKE and ASLEEP with the state-specific action mix.

## 6. Gate before implementation

The next SDLC artifact is the system architecture and data-model specification. It will include the exact database tables, normalized CSV import rules, state transition functions, event contracts, test matrix, and page/component map. The web project will then be upgraded to full-stack capability before the first functional vertical slice is built.
