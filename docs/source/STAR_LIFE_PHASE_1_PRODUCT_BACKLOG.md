# STAR LIFE - PHASE 1 PRODUCT BACKLOG
## Requirements Gathering and Analysis

---

## Executive Summary

Star Life is a modern Tamagotchi-style life simulation game with astrology-based personalization. Players create an astrology profile and care for a personalized avatar through daily actions (manifestation, eating, sleeping). The game emphasizes self-care, personal alignment, and learning about one's astrological chart through gameplay.

**Target Release:** Phase 1 (MVP)
**Platforms:** Cross-platform (iOS/Android via React Native)
**Business Goal:** Provide a self-care tool that teaches players about their astrological chart while maintaining daily engagement

---

## Product Backlog (Prioritized)

### Epic 1: Core Game Systems (MUST HAVE - P0)

#### Story 1.1: Astrology Profile Creation
**Priority:** P0 (Critical)
**User Story:** As a new player, I want to input my birth date, time, and location so that the game can generate my personalized astrology chart.

**Acceptance Criteria:**
- [ ] Player can enter birth date (month/day/year)
- [ ] Player can enter birth time (hour/minute)
- [ ] Player can enter birth location (city/country)
- [ ] System calculates and displays: Sun Sign, Moon Sign, Rising Sign, Venus Sign, Mars Sign, Jupiter Sign, Saturn Placement, 2nd House Ruler, 4th House Ruler, 6th House Ruler, 8th House Ruler, Neptune Placement, Virgo Placements
- [ ] Player can view their full birth chart summary
- [ ] Data is saved locally on device

#### Story 1.2: Avatar Creation & Customization
**Priority:** P0 (Critical)
**User Story:** As a player with my astrology profile, I want to customize my avatar's appearance so that it represents my personal style.

**Acceptance Criteria:**
- [ ] Player can choose avatar skin tone
- [ ] Player can choose avatar hair style and color
- [ ] Player can choose avatar clothing style
- [ ] Avatar appearance persists across sessions
- [ ] Avatar reflects player's astrology chart through color/aesthetic preferences

#### Story 1.3: Human Design Environment Selection
**Priority:** P0 (Critical)
**User Story:** As a player, I want my home environment to reflect my Human Design environment type so that my space supports my natural alignment.

**Acceptance Criteria:**
- [ ] System determines player's HD environment (Caves, Markets, Kitchens, Mountains, Valleys, Shores)
- [ ] Player's hobby room displays correct aesthetic (colors, furniture, window view)
- [ ] Player's kitchen displays matching aesthetic
- [ ] Player's bedroom displays matching aesthetic
- [ ] All three rooms maintain consistent design language

#### Story 1.4: Daily Action Generation System
**Priority:** P0 (Critical)
**User Story:** As a player, I want 6 random actions to appear each day so that I have fresh activities to engage with.

**Acceptance Criteria:**
- [ ] System generates 6 random actions daily (one from each astrological placement category)
- [ ] Actions are based on player's specific chart placements
- [ ] Actions reset at midnight (or player-defined time)
- [ ] Actions are clickable only at their designated interactive stations
- [ ] Completed actions consume energy and update stats

---

### Epic 2: Manifestation System (MUST HAVE - P0)

#### Story 2.1: Manifestation Actions in Hobby Room
**Priority:** P0 (Critical)
**User Story:** As a player, I want to perform manifestation rituals in my hobby room so that I can work toward my goals according to my astrological chart.

**Acceptance Criteria:**
- [ ] Hobby room has 5 interactive stations: window, mirror, sofa chair, desk, hobby shelf
- [ ] 60 manifestation placements each have 3 unique action variations
- [ ] Each action is 4 words or less and clearly describes the action
- [ ] Each action maps to a specific station
- [ ] Each action has a corresponding simple animation
- [ ] Clicking an action plays the animation and updates stats
- [ ] Hover tooltip explains WHY this action appears (astrological reasoning)

#### Story 2.2: Manifestation Energy & Stat System
**Priority:** P0 (Critical)
**User Story:** As a player, I want manifestation actions to cost energy and affect my Mind/Body/Soul stats so that my choices have meaningful impact.

**Acceptance Criteria:**
- [ ] Each manifestation action costs 4, 6, or 8 energy
- [ ] Energy costs reflect actual effort required
- [ ] Each action affects Mind, Body, and Soul stats (+/- 5 to +25)
- [ ] Stats are visible on screen
- [ ] Stat changes are immediate and visible

---

### Epic 3: Eating System (MUST HAVE - P0)

#### Story 3.1: Kitchen & Eating Actions
**Priority:** P0 (Critical)
**User Story:** As a player, I want to eat food in my kitchen so that I can nourish my avatar according to their chart.

**Acceptance Criteria:**
- [ ] Kitchen has 8 interactive stations: fridge, microwave, stovetop, snack cupboard, snack jars, fruit bowl, dining table, sink
- [ ] 72 eating placements (Moon, 6th House Ruler, Venus, 2nd House, Mars, 4th House) each have 3 action variations
- [ ] Each action is 4 words or less
- [ ] Each action maps to a specific kitchen station
- [ ] Each action has a corresponding animation
- [ ] Kitchen aesthetic matches player's HD environment
- [ ] One unique custom element appears daily (changes based on random action)
- [ ] Eating actions primarily affect Body and Soul stats

#### Story 3.2: Eating Energy & Stat System
**Priority:** P0 (Critical)
**User Story:** As a player, I want eating actions to cost energy and affect my stats so that nutrition is meaningful.

**Acceptance Criteria:**
- [ ] Each eating action costs 4, 6, or 8 energy
- [ ] Energy costs reflect preparation/eating time
- [ ] Each action affects Body and Soul more than Mind
- [ ] Stat changes are immediate and visible
- [ ] Custom elements are visually distinct and interactive

---

### Epic 4: Sleeping System (MUST HAVE - P0)

#### Story 4.1: Bedroom & Sleep/Wake Actions
**Priority:** P0 (Critical)
**User Story:** As a player, I want to sleep and wake in my bedroom so that I can manage my avatar's rest cycle.

**Acceptance Criteria:**
- [ ] Bedroom has 8 interactive stations: bed, mirror, closet, dressing table, nightstand, sink, floor, window
- [ ] 120 sleeping placements (12th House Ruler, Moon, Rising, Venus, 6th House Ruler, Mercury, Saturn, Virgo, 8th House Ruler, Neptune) each have 3 actions
- [ ] Each placement has exactly one AWAKE, one SLEEP, and one WAKE action
- [ ] Each action is 4 words or less with no activity tags in the text
- [ ] Each action maps to a specific bedroom station
- [ ] Each action has a corresponding animation
- [ ] Bedroom aesthetic matches player's HD environment
- [ ] Neatness score affects room appearance (cluttered vs organized)

#### Story 4.2: Sleep/Wake State Management
**Priority:** P0 (Critical)
**User Story:** As a player, I want my avatar to have sleep and wake states so that the game has realistic daily cycles.

**Acceptance Criteria:**
- [ ] Avatar starts in AWAKE state
- [ ] Clicking a SLEEP action transitions avatar to ASLEEP state
- [ ] Clicking a WAKE action transitions avatar to AWAKE state
- [ ] Only appropriate actions appear based on current state (5 matching + 1 transition action)
- [ ] Actions regenerate when state changes
- [ ] State persists across sessions

#### Story 4.3: Neatness Score System
**Priority:** P0 (Critical)
**User Story:** As a player, I want my bedroom to reflect my organizational habits so that the space matches my chart.

**Acceptance Criteria:**
- [ ] Each placement has a neatness score (-25 to +25)
- [ ] Neatness score affects room visual appearance
- [ ] High neatness = organized, minimal clutter
- [ ] Low neatness = cluttered, items scattered
- [ ] Neatness score is visible to player

---

### Epic 5: Core Game Mechanics (MUST HAVE - P0)

#### Story 5.1: Energy System
**Priority:** P0 (Critical)
**User Story:** As a player, I want to manage my avatar's energy so that I must make strategic choices about actions.

**Acceptance Criteria:**
- [ ] Player starts with 11 energy per day
- [ ] Energy regenerates 1 point every 2 hours (max 11)
- [ ] Actions cost 4, 6, or 8 energy
- [ ] Energy bar is visible and updates in real-time
- [ ] Player cannot perform action if insufficient energy
- [ ] Player can purchase unlimited energy via in-app purchase
- [ ] Player can watch ads to gain 1 energy (daily limit)

#### Story 5.2: Mind/Body/Soul Stats
**Priority:** P0 (Critical)
**User Story:** As a player, I want to track my avatar's Mind, Body, and Soul so that I understand their wellbeing.

**Acceptance Criteria:**
- [ ] Each stat ranges from 0-100%
- [ ] Each stat is displayed as 5 circles (greyed out when low, green when full)
- [ ] Each stat decays 25% per 24 hours since last interaction
- [ ] Stats update immediately when actions are performed
- [ ] Stats persist across sessions
- [ ] Player can see stat history/trends (optional for P1)

#### Story 5.3: Rahu/Ketu Mood Bar
**Priority:** P0 (Critical)
**User Story:** As a player, I want a mood bar that shows my alignment so that I understand my avatar's overall state.

**Acceptance Criteria:**
- [ ] Mood bar ranges from Rahu (positive/growth) to Ketu (negative/release)
- [ ] Mood is calculated from average of Mind/Body/Soul stats
- [ ] Mood decays based on time since last interaction
- [ ] Mood > 0 = sunny exterior, happy avatar face
- [ ] Mood < 0 = rainy exterior, sad/gloomy avatar face
- [ ] Mood bar is always visible on screen
- [ ] Rahu and Ketu symbols are displayed on bar ends

#### Story 5.4: Daily Action Decay
**Priority:** P0 (Critical)
**User Story:** As a player, I want my stats to decay over time so that I'm encouraged to check in daily.

**Acceptance Criteria:**
- [ ] Each stat decays 25% per 24 hours
- [ ] Decay is calculated from last action timestamp
- [ ] Decay is applied when player opens app
- [ ] Decay formula: New Value = Current Value - (Hours Since Last Action / 24) × 25%
- [ ] Mood decays faster than individual stats
- [ ] Player is notified of decay when opening app

---

### Epic 6: UI/UX & Navigation (MUST HAVE - P0)

#### Story 6.1: Main Game Screen
**Priority:** P0 (Critical)
**User Story:** As a player, I want a clear main screen so that I can easily navigate the game.

**Acceptance Criteria:**
- [ ] Avatar is displayed prominently in center
- [ ] Mind/Body/Soul stats visible at top
- [ ] Rahu/Ketu mood bar visible at top
- [ ] Energy bar visible at top
- [ ] 6 daily actions displayed with clickable stations
- [ ] Room background matches player's HD environment
- [ ] Interactive stations are clearly marked
- [ ] Navigation to other rooms (kitchen, bedroom) is accessible

#### Story 6.2: Room Navigation
**Priority:** P0 (Critical)
**User Story:** As a player, I want to move between rooms so that I can access different activities.

**Acceptance Criteria:**
- [ ] Hobby room is default/starting room
- [ ] Arrow or button to move right enters kitchen
- [ ] Arrow or button from kitchen enters bedroom
- [ ] Arrow or button from bedroom returns to hobby room
- [ ] Transitions are smooth and intuitive
- [ ] Room backgrounds continue seamlessly (further right in scene)
- [ ] All stats and energy persist across rooms

#### Story 6.3: Hover Tooltips
**Priority:** P0 (Critical)
**User Story:** As a player, I want to understand why each action appears so that I learn about my chart.

**Acceptance Criteria:**
- [ ] Each action has a question mark icon
- [ ] Hovering over icon shows tooltip
- [ ] Tooltip explains the astrological reasoning
- [ ] Example: "This is because you're a Taurus Rising and your 2nd House is Gemini"
- [ ] Tooltips are clear and educational

---

### Epic 7: Data Persistence (MUST HAVE - P0)

#### Story 7.1: Local Data Storage
**Priority:** P0 (Critical)
**User Story:** As a player, I want my progress saved so that I don't lose data between sessions.

**Acceptance Criteria:**
- [ ] Player profile (birth data, chart) is saved locally
- [ ] Avatar customization is saved
- [ ] Current stats are saved
- [ ] Energy level is saved
- [ ] Last interaction timestamp is saved
- [ ] Data persists across app restarts
- [ ] Data is not lost on app update

---

### Epic 8: Monetization (SHOULD HAVE - P1)

#### Story 8.1: Energy Purchase
**Priority:** P1 (Important)
**User Story:** As a player, I want to purchase energy so that I can play more without waiting.

**Acceptance Criteria:**
- [ ] In-app purchase available for energy bundles
- [ ] Unlimited energy option available
- [ ] Purchase is secure and uses platform payment system
- [ ] Energy is added immediately after purchase
- [ ] Purchase history is tracked

#### Story 8.2: Ad-Supported Energy
**Priority:** P1 (Important)
**User Story:** As a player, I want to watch ads to earn free energy so that I can play without spending money.

**Acceptance Criteria:**
- [ ] "Watch Ad" button available when energy is low
- [ ] Watching ad grants 1 energy
- [ ] Daily limit on free ad energy (e.g., 5 per day)
- [ ] Ad network is integrated (AdMob or similar)

---

## Non-Functional Requirements

### Performance
- App must load in < 2 seconds
- Actions must execute with < 500ms latency
- Stats updates must be instant (< 100ms)

### Compatibility
- iOS 14+ support
- Android 10+ support
- Support for screen sizes 4.7" to 6.7"
- Support for both portrait and landscape orientations

### Accessibility
- Text must be readable (minimum 14pt)
- Color contrast must meet WCAG AA standards
- Buttons must be minimum 44x44pt touch targets
- All interactive elements must have labels

### Security
- Birth data must be encrypted locally
- No data sent to external servers (Phase 1 is offline-only)
- No user tracking or analytics (Phase 1)

---

## Scope Exclusions (Phase 2+)

The following features are explicitly OUT OF SCOPE for Phase 1:

- Outdoor activities and exploration
- Transit-based mood mechanics
- Birthday dynamics and celebrations
- Journal prompts and advanced astrological features
- Cloud save / cross-device sync
- Multiplayer or social features
- Progression systems or achievements
- Advanced customization (beyond initial setup)

---

## Success Criteria for Phase 1

Phase 1 is considered complete when:

1. ✅ All 60 manifestation actions are implemented and working
2. ✅ All 72 eating actions are implemented and working
3. ✅ All 120 sleeping actions are implemented and working
4. ✅ Energy system works correctly (11/day, 1 every 2 hours)
5. ✅ Mind/Body/Soul stats update correctly
6. ✅ Rahu/Ketu mood bar reflects player state
7. ✅ Daily decay mechanics work correctly
8. ✅ All three rooms (hobby, kitchen, bedroom) are visually complete
9. ✅ All interactive stations are clickable and functional
10. ✅ Hover tooltips explain all actions
11. ✅ Data persists across sessions
12. ✅ App runs on iOS and Android without crashes
13. ✅ All acceptance criteria for all user stories are met

---

## Estimated Effort

- **Total User Stories:** 15
- **Estimated Story Points:** 89 points
- **Estimated Timeline:** 4-6 weeks (2-3 two-week sprints)
- **Team Size:** 5-7 people (1 Lead Dev, 1 UI/UX, 1 QA, 1 DevOps, 1-3 Junior Devs)

---

## Next Steps

1. **Phase 2:** System Design and Architecture (System Architect role)
   - Select technology stack (React Native, Firebase, etc.)
   - Design system architecture and data models
   - Define API contracts
   - Create wireframes and design system

2. **Phase 3:** Sprint Planning
   - Prioritize backlog for Sprint 1
   - Estimate effort for each story
   - Create Sprint Backlog

3. **Phase 4:** Development
   - Implement features according to architecture
   - Write unit tests
   - Perform code reviews

---

**Document Version:** 1.0
**Last Updated:** [Current Date]
**Status:** Ready for Phase 2
