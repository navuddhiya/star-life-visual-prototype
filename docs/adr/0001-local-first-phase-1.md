# ADR-0001: Phase 1 ships local-first, with no backend

**Status:** Accepted
**Date:** 2026-08-05
**Deciders:** Navu de Silva (product owner), Claude (implementing agent)
**Amends:** D-03 in `docs/SDLC_DECISION_REGISTER.md`

## Context

`WEB_MVP_ARCHITECTURE.md` specifies a full-stack web app: tRPC over Express, a
Drizzle schema on a managed database, authenticated procedures, and
server-validated state transitions. D-03 records this as locked.

Reviewing that against the product's own locked scope surfaces a mismatch. The
game SDLC guide's trigger for server authority is "anything competitive or
monetised." Star Life's scope explicitly bans purchases, ads, currency, XP,
levels, and fan counts, and `SDLC_PHASE_1_BASELINE.md` §4 excludes cloud sync
from Phase 1. Both conditions that would justify a server are absent.

Meanwhile the data the server would hold — birth date, birth time, birth
location — is personal data under Thailand's PDPA and the GDPR. Operating a
server makes us its controller and creates breach, retention, and subject-access
obligations that a local-only app does not have.

This is Type 1 because the persistence boundary determines the shape of every
state module written on top of it. Moving from local-only to client/server later
means rewriting the persistence layer and adding auth; moving the other way
means deleting infrastructure. The former is the cheaper direction to travel.

## Options considered

### Option A — Full-stack now, as specified
- **For:** Matches the written architecture; server authority prevents client
  clock tampering; a single path to later cross-device sync.
- **Against:** Recurring hosting and database cost before the core loop is
  validated; an auth surface to build and secure; makes us controller of birth
  data; delays first playable build by weeks. The tampering it prevents is a
  player cheating a single-player self-care app against nobody.
- **Cost to reverse:** High — infrastructure, auth, and a data-controller
  posture are all easier to add than to remove.

### Option B — Local-first, no backend
- **For:** Zero infrastructure cost; birth data never transmitted, which is the
  strongest privacy position available; fastest route to a playable build, which
  the game guide identifies as the thing that actually retires risk; the domain
  engine stays pure and portable regardless.
- **Against:** No cross-device sync; state is lost if browser storage is
  cleared; client clock is trusted for decay and energy regeneration.
- **Cost to reverse:** Moderate — the engine is pure and persistence sits behind
  a repository interface, so adding a server means implementing that interface
  again server-side, not rewriting game rules.

### Option C — Defer the decision
Rejected. The persistence boundary must exist before the engine is written;
deferring means writing the engine against an unknown boundary and reworking it.

## Decision

Phase 1 ships local-first: browser storage for persistence, no server, no auth,
no database.

The reason that actually drove it: the product bans every mechanic that makes
server authority necessary, so a backend in Phase 1 buys a recurring bill and a
personal-data compliance burden in exchange for defending against a threat the
product design has already removed.

The domain engine is written as pure functions over an injected clock and an
injected `PlayerRepository` interface, so the eventual server implements an
existing contract rather than forcing a rewrite.

## Consequences

**Accepted:** No cross-device play in Phase 1. Clearing site data loses the
player's profile and progress — this needs an export/import affordance before
beta. The client clock is trusted, so a player can advance decay and energy by
changing their system time; acceptable, because the only person affected is the
player themself.

**Enabled:** No hosting cost. No auth surface. No breach exposure for birth data.
A playable build reachable in days rather than weeks. Deployable as static files
to any host, including free tiers.

**Follow-up work:**
- Persistence behind a `PlayerRepository` interface from the first commit.
- All time-dependent logic takes an explicit `now: Date` parameter — never reads
  the clock directly — so tests stay deterministic and a server can pass its own.
- Encrypt the birth profile at rest via WebCrypto, per FR-01.
- Add profile export/import before beta, to mitigate storage loss.
- Amend D-03 in the decision register to point at this ADR.

## What would change this decision

Any one of: cross-device sync entering scope; a monetisation or social mechanic
being added, which would restore the need for server authority; a playtest
showing storage loss is happening often enough to hurt retention; or native
mobile packaging, which changes the persistence story regardless.