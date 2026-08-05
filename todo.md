# Star Life web-app-first SDLC plan

## Planning (complete)

- [x] Reconcile the original Phase 1 and Phase 2 roadmap with a web-app-first delivery path; Bedroom and Sleep are locked Phase 1 scope.
- [x] Define the approved Phase 1 web MVP, explicit exclusions, and measurable acceptance criteria.
- [x] Design the Star Life game shell using custom visual assets and the approved mobile-game UI/UX reference principles.
- [x] Specify the web architecture, normalized content model, persistence, and state-machine boundaries.
- [x] Create the vertical-slice backlog, QA plan, and milestone sequence.
- [x] Obtain approval of the web MVP plan before new feature development begins. *(Approved 2026-08-05, with one amendment — see below.)*

## Git handoff (complete)

- [x] Verify the repository status, branch, remote, and GitHub destination.
- [x] Add a continuation guide for external coding agents.
- [x] Update the project entry point with the SDLC-document reading order.
- [x] Commit and push the continuation-ready project state to GitHub.

## Approved amendment

- [x] **D-03 amended:** Phase 1 ships local-first — no server, auth, or database. See [`docs/adr/0001-local-first-phase-1.md`](docs/adr/0001-local-first-phase-1.md).
- [x] **Sequencing amended:** engine and content precede infrastructure, because the content/engine fit was the unretired risk and needs no infrastructure to test.

## M1 — Content catalog and domain engine (complete)

- [x] Remove the disposable prototype scene code and the Manus build scaffolding.
- [x] Add the Vitest runner and a `pnpm test` script.
- [x] Build the CSV reader and the CSV-to-canonical-action normaliser with validation.
- [x] Import all three datasets; produce `docs/content-qa/import-report.md`.
- [x] Produce the D-04 row-level diff; see `docs/content-qa/D-04-manifestation-diff.md`.
- [x] Implement energy regeneration, stat decay, and mood as pure functions of `(state, now)`.
- [x] Implement chart-derived daily bundle generation with seeded variation choice.
- [x] Implement action execution, the Bedroom sleep/wake transition, and neatness.
- [x] 94 unit tests covering the rules above; `pnpm check` and `pnpm build` pass.

## Blocked on the product owner

- [ ] **Manifestation content gap.** The dataset supplies five of the six categories FR-04 requires; `2nd House Ruler` has no rows at all, so Hobby can only build a five-action bundle. Decide: author the missing 12 placements, or amend FR-04 to five categories.
- [ ] **D-04.** 106 field-level differences between the two manifestation CSVs. Decide which file is canonical, or reconcile row by row.

## M2 — Persistence and onboarding (next)

- [ ] Define the `PlayerRepository` interface and an IndexedDB implementation.
- [ ] Encrypt the birth profile at rest with WebCrypto (FR-01).
- [ ] Build onboarding: birth data capture, validation, environment selection.
- [ ] Derive a chart profile from birth data, or accept manual placement entry.
- [ ] Add profile export/import, mitigating the storage-loss risk in ADR-0001.

## M3 — Game shell

- [ ] Landscape shell, resource rail, room navigator, action sheet, accessibility baseline.
