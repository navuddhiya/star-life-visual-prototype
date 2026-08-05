# Star Life — SDLC Decision Register

| ID | Topic | Conflicting inputs | Recommended disposition | Status |
|---|---|---|---|---|
| D-01 | Bedroom scope | Scope document and product-owner correction define sleeping actions as Phase 1. | **Phase 1, locked.** Include Bedroom visual, navigation, mechanics, content import, neatness behavior, and tests in the web MVP. | Locked |
| D-02 | Art direction | Graphics guide specifies painterly post-impressionist oil; latest direction asks for the Kim Kardashian: Hollywood game-shell UI/UX reference. | Use user-supplied room art as the content layer; create original Star Life UI chrome based on the reference’s interaction hierarchy, with no copied branded art or assets. | Locked |
| D-03 | Production platform | Backlog targets React Native iOS/Android; latest direction requires a web app first. | Build the Phase 1 product as a full-stack responsive web app; mobile-native packaging can follow after the web MVP is validated. | Locked |
| D-04 | Manifestation dataset | `STAR_LIFE_MANIFESTATION_ACTIONS.csv` and `STAR_LIFE_MANIFESTATION_COMPLETE.csv` contain conflicting station mappings. | Adopt the paired-column `ACTIONs` file provisionally and run a row-level content QA diff before import. | Pending approval |
| D-05 | Energy spec | Scope/backlog state max 11 and +1 every 2 hours; mechanics says capacity and rate are TBD. | Use max 11 and +1 per 2 hours as the MVP rule. | Proposed |
| D-06 | Stat display | Some documents say five circles; later mechanics and product direction use doughnut stats. | Use dynamic doughnut stats with Mind/brain, Body/muscle, and Soul/heart iconography, subject to final UI design approval. | Proposed |
| D-07 | Background rendering | Earlier asset guide uses continuous 5760×1080 panoramas; latest product direction asks for transparent windows and user-supplied backgrounds. | Architect a scene layer that accepts a user-supplied backdrop and room overlays without blocking core-game development on art delivery. | Locked |
