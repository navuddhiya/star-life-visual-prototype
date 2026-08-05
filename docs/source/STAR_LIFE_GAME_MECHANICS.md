# STAR LIFE: GAME MECHANICS & EQUATIONS DOCUMENT
## Complete Technical Specification

**Last Updated:** [Current Date]
**Version:** 2.0 - Phase 1 Complete with Doughnut Pie Chart Stats and User-Refined Actions

---

## TABLE OF CONTENTS

1. [Core Stats System](#core-stats-system)
2. [Decay Mechanics](#decay-mechanics)
3. [Manifestation Actions](#manifestation-actions)
4. [Eating Actions](#eating-actions)
5. [Energy System](#energy-system)
6. [Daily Generation](#daily-generation)
7. [Mood State System](#mood-state-system)
8. [Animation System](#animation-system)
9. [Custom Elements](#custom-elements)

---

## CORE STATS SYSTEM

### Three Primary Stats

Star Life tracks three core stats that represent the avatar's well-being:

#### **MIND** (0-100%, displayed as doughnut pie chart icon)
- Represents mental clarity, intellectual growth, focus, and cognitive well-being
- Affected by actions related to learning, planning, communication, and reflection
- Decays at 25% per 24 hours of inactivity
- Visual: Thin doughnut ring with center brain icon, grey when empty, green when full

#### **BODY** (0-100%, displayed as doughnut pie chart icon)
- Represents physical health, energy, vitality, and physical well-being
- Affected by actions related to movement, health, routines, and physical care
- Decays at 25% per 24 hours of inactivity
- Visual: Thin doughnut ring with center heart icon, grey when empty, green when full

#### **SOUL** (0-100%, displayed as doughnut pie chart icon)
- Represents spiritual growth, emotional depth, purpose, and inner peace
- Affected by actions related to connection, creativity, intuition, and transformation
- Decays at 25% per 24 hours of inactivity
- Visual: Thin doughnut ring with center star icon, grey when empty, green when full

**Doughnut Pie Chart Visualization:**
- Each stat is displayed as a circular doughnut (thin ring)
- Center contains icon (brain, heart, or star)
- Green fill indicates fullness (0-100%)
- Grey background indicates empty space
- All three stats displayed horizontally at top of screen
- Smooth animation as stats update in real-time

#### **MOOD STATE** (Rahu to Ketu spectrum bar)
- Ranges from **+100 Rahu** (growth, expansion, forward momentum) to **-100 Ketu** (release, contraction, past patterns)
- Influenced by the average of Mind/Body/Soul stats and time since last interaction
- Visual feedback: Rahu side (bright, expansive) when positive; Ketu side (soft, introspective) when negative
- Avatar expression: Energized/engaged (Rahu) → Balanced → Withdrawn/reflective (Ketu)

---

## DECAY MECHANICS

### Stat Decay Formula

```
Hours Since Last Interaction = current_time - last_interaction_time

Stat Decay Percentage = (Hours Since Interaction / 24) × 25%

New Stat Value = Current Stat Value - (Current Stat Value × Stat Decay Percentage)

Mood State = ((Mind + Body + Soul) / 3) - ((Hours Since Interaction / 24) × 10%)
```

### Decay Examples

**Scenario 1: 24 hours since last interaction**
- Each stat drops 25%
- Mood drops an additional 10% on top of average stat decay
- Example: Mind 80 → 60; Body 70 → 52.5; Soul 90 → 67.5
- Average: (60 + 52.5 + 67.5) / 3 = 60
- Mood: 60 - 10 = 50 (still in Rahu territory but declining)

**Scenario 2: 48 hours since last interaction**
- Each stat drops 50%
- Mood drops an additional 20%
- Example: Mind 80 → 40; Body 70 → 35; Soul 90 → 45
- Average: (40 + 35 + 45) / 3 = 40
- Mood: 40 - 20 = 20 (approaching balance)

**Scenario 3: 72 hours since last interaction**
- Each stat drops 75%
- Mood drops an additional 30%
- Example: Mind 80 → 20; Body 70 → 17.5; Soul 90 → 22.5
- Average: (20 + 17.5 + 22.5) / 3 = 20
- Mood: 20 - 30 = -10 (moving into Ketu territory)

### Decay Triggers

- Decay begins immediately after player leaves the app
- Decay is calculated when player returns to the app
- Decay is applied to all three stats simultaneously
- Mood state is recalculated based on new stat averages

---

## MANIFESTATION ACTIONS

### Overview

**Placements:** 60 total (6 categories × 12 signs)
**Categories:**
1. Rising Signs (12)
2. 2nd House Rulers (12)
3. Jupiter Signs (12)
4. Jupiter Houses (12)
5. Venus Signs (12)
6. Venus Houses (12)

**Daily Generation:** 6 random actions (one from each category)

### Action Structure

Each manifestation action includes:
- **Placement:** Specific astrological placement
- **3 Action Variations:** Concrete, game-like action options
- **Hobby Room Station:** Which interactive object is used
- **Energy Cost:** 4, 6, or 8 energy points
- **Mind/Body/Soul Impacts:** Stat changes (-25 to +25 per stat)
- **Animation Type:** One of 10 core animations

### Energy Cost Distribution

| Energy | Effort Level | Examples |
|:---:|:---|:---|
| 4 | Light | Gratitude, reflection, cozy rituals |
| 6 | Moderate | Organizing, listening, planning |
| 8 | Heavy | Planning, networking, deep work |

### Mind/Body/Soul Impact Philosophy

**Manifestation actions prioritize Mind and Soul over Body** because manifestation is about growth and spiritual alignment, not physical nourishment.

**Example impacts:**
- Rising Sign Aries: +15 Mind, +20 Body, +10 Soul (action-oriented)
- Rising Sign Pisces: +0 Mind, +0 Body, +25 Soul (spiritual)
- Jupiter in 12th House: +10 Mind, +5 Body, +25 Soul (spiritual connection)

---

## EATING ACTIONS

### Overview

**Placements:** 72 total (6 categories × 12 signs)
**Categories:**
1. Moon Signs (12)
2. 6th House Rulers (12)
3. Venus Signs (12)
4. 2nd House Signs (12)
5. Mars Signs (12)
6. 4th House Signs (12)

**Daily Generation:** 6 random actions (one from each category)

### Action Structure

Each eating action includes:
- **Placement:** Specific astrological placement
- **3 Action Variations:** Concrete, game-like action options
- **Kitchen Station:** Which interactive object is used
- **Energy Cost:** 4, 6, or 8 energy points
- **Mind/Body/Soul Impacts:** Stat changes (-25 to +25 per stat)
- **Animation Type:** One of 8 core kitchen animations
- **Custom Element:** Optional unique interactive item (1 per day guaranteed)

### Kitchen Stations (8 total)

1. **Fridge** - Access cold foods, drinks, leftovers
2. **Microwave** - Quick heat-up, warming foods
3. **Stovetop** - Cooking, simmering, preparing meals
4. **Snack Cupboard** - Grabbing packaged snacks, treats
5. **Snack Jars** - Choosing from pre-made snack options
6. **Fruit Bowl** - Grabbing fresh fruit
7. **Dining Table** - Sitting and eating mindfully
8. **Sink** - Washing dishes, cleaning up

### Energy Cost Distribution

| Energy | Effort Level | Examples |
|:---:|:---|:---|
| 4 | Light | Grabbing snack, quick bite, light meal |
| 6 | Moderate | Preparing meal, organizing, heating |
| 8 | Heavy | Cooking from scratch, cleaning, planning |

### Mind/Body/Soul Impact Philosophy

**Eating actions prioritize Body and Soul over Mind** because eating is about physical nourishment and emotional comfort, not intellectual growth.

**Example impacts:**
- Moon in Cancer: +5 Mind, +15 Body, +15 Soul (comfort, nourishment)
- Moon in Gemini: +10 Mind, +8 Body, +5 Soul (mental stimulation, light eating)
- 6th House in Virgo: +10 Mind, +15 Body, +5 Soul (health-conscious)
- Venus in Taurus: +5 Mind, +15 Body, +10 Soul (sensual pleasure)

### Custom Elements

**Definition:** Unique, interactive kitchen items that appear on the countertop, changing daily based on which action is randomly selected.

**Distribution:** 
- 72/72 placements have at least 1 custom element
- Only 1 custom element appears per day (from the 6 randomly selected actions)
- Guaranteed daily appearance: Since each of 6 categories is represented, at least 1 custom element will always be present

**Examples:**
- Moon in Taurus: "Gourmet Chocolate Display"
- 6th House in Virgo: "Precision Scale"
- Venus in Taurus: "Wine & Cheese Station"
- Mars in Aries: "Protein Shake Bar"
- 4th House in Cancer: "Family Recipe Box"

### Custom Element Design Requirements

- **Size:** Small to medium (fits on countertop)
- **Aesthetic:** Matches the 6 Human Design environment designs
- **Interactivity:** Clearly clickable, visual feedback on hover
- **Animation:** Simple 1-2 second animation when clicked
- **Uniqueness:** Distinct from standard kitchen stations

### Custom Element Placement

- **Location:** Countertop (specific location varies by environment)
- **Visibility:** Always visible when active (daily)
- **Interaction:** Player clicks to perform associated action
- **Animation Layer:** Appears on top of standard kitchen background

---

## ENERGY SYSTEM

### Energy Mechanics

- **Energy Pool:** Player starts with a maximum energy capacity (TBD)
- **Energy Consumption:** Each action consumes 4, 6, or 8 energy
- **Energy Regeneration:** Regenerates over time (rate TBD)
- **Energy Limit:** Player cannot perform actions if energy is insufficient

### Energy Cost Calculation

Energy costs are based on **actual human effort** in three dimensions:

1. **Cognitive Load:** Mental effort required (planning, decision-making)
2. **Emotional Load:** Emotional vulnerability or intensity required
3. **Physical Load:** Physical exertion or time investment required

**Formula (conceptual):**
```
Energy Cost = Base Cost + Cognitive Modifier + Emotional Modifier + Physical Modifier
```

### Energy Cost Justification

**4 Energy Actions:**
- Minimal cognitive, emotional, or physical effort
- Quick, simple, reflexive actions
- Examples: Grab snack, quick reflection, light meditation

**6 Energy Actions:**
- Moderate effort in one or more dimensions
- Requires some focus or engagement
- Examples: Organize space, prepare meal, plan ahead

**8 Energy Actions:**
- High effort in one or more dimensions
- Requires sustained focus, emotional vulnerability, or physical exertion
- Examples: Deep planning, networking, cooking from scratch, intensive cleaning

---

## DAILY GENERATION

### Daily Action Generation Algorithm

**Trigger:** Player opens app (daily reset)

**Process:**
1. System generates 6 random actions (one from each category)
2. Each action is randomly selected from the 3 variations available for that placement
3. System checks for custom elements in the 6 selected actions
4. At least 1 custom element is guaranteed (due to distribution)
5. Only 1 custom element appears (the first one encountered in the 6 actions)

**Pseudocode:**
```
FOR each of 6 categories:
  - Randomly select a placement (sign) from that category
  - Randomly select an action variation (1-3) from that placement
  - Store action, station, energy cost, stat impacts, animation

SCAN for custom elements in the 6 actions:
  - Identify first custom element found
  - Flag it as "active" for the day
  - All other custom elements are hidden

DISPLAY 6 interactive zones:
  - Only the 6 selected actions' stations become clickable
  - Custom element appears on countertop (if present)
  - Other stations remain visible but inactive
```

### Daily Reset

- Occurs once per 24-hour period (midnight in player's timezone)
- All 6 actions refresh with new random selections
- Custom element changes (if different action is selected)
- Stat decay is applied when player returns to app

---

## MOOD STATE SYSTEM

### Rahu/Ketu Mood Bar

The mood state is represented as a spectrum from **Rahu (North Node)** to **Ketu (South Node)**, reflecting the player's alignment with growth versus release.

### Mood Calculation

```
Base Mood = (Mind + Body + Soul) / 3

Time Penalty = (Hours Since Interaction / 24) × 10%

Final Mood = Base Mood - Time Penalty

Range: -100 (Ketu) to +100 (Rahu)
```

### Mood Ranges & Effects

| Mood Range | State | Symbol | Exterior | Avatar | Effects |
|:---:|:---|:---:|:---|:---|:---|
| +50 to +100 | Rahu (Growth) | ☊ | Bright, expansive, energetic | Energized, engaged, glowing | Bonus engagement |
| +25 to +50 | Rahu Aligned | ☊ | Clear, bright, forward-moving | Content, purposeful | Normal gameplay |
| -25 to +25 | Balanced | ⚖️ | Neutral, calm, balanced | Calm, centered | Normal gameplay |
| -50 to -25 | Ketu Aligned | ☋ | Soft, introspective, quiet | Withdrawn, reflective | Reduced engagement |
| -100 to -50 | Ketu (Release) | ☋ | Dim, introspective, still | Very withdrawn, lethargic | Minimal engagement |

### Mood Thresholds

- **Rahu Threshold:** +25 (avatar becomes more energized, exterior brightens)
- **Balance Point:** 0 (perfectly centered state)
- **Ketu Threshold:** -25 (avatar becomes more introspective, exterior dims)

### Mood Consequences

- **Rahu Territory (+25+):** Encourages continued play, positive feedback, growth energy
- **Balanced State (-25 to +25):** Stable, neutral, no special effects
- **Ketu Territory (-25-):** Visual and audio feedback encourages check-in, introspective mood
- **Deep Ketu (-50-):** Urgent visual cues to encourage player return, release/rest energy

### Astrological Significance

**Rahu (North Node):** Represents growth, expansion, future direction, what we're meant to develop
- Associated with ambition, desire, forward momentum
- In Star Life: Positive mood, active engagement, growth-oriented actions

**Ketu (South Node):** Represents release, contraction, past patterns, what we're meant to let go of
- Associated with wisdom, detachment, introspection
- In Star Life: Negative mood, rest, reflection, integration

---

## ANIMATION SYSTEM

### Animation Philosophy

Star Life uses a **minimalist animation approach** focused on environmental and particle effects rather than complex character animation.

**Key Principles:**
- **Avatar:** Static or minimal movement (simple poses)
- **Dynamic Elements:** Hair flowing, clothes moving, lights glowing and shifting
- **Focus:** Environmental effects and particle systems
- **Style:** Elegant and artistic, not heavily game-like
- **Duration:** 1-2 second loops

### Hobby Room Animations (10 core)

1. **Avatar sits meditating** - Meditation, affirmations, gratitude
2. **Avatar writes in journal** - Journaling, planning, reflection
3. **Avatar arranges flowers** - Organizing, grounding, arranging
4. **Avatar performs a dance** - Movement, celebration, expression
5. **Avatar talks on phone** - Communication, connection
6. **Avatar in mirror** - Self-affirmations, self-love, appearance focus
7. **Avatar reads a book** - Learning, studying, research
8. **Avatar at hobby station** - Art, music, creative activities

### Kitchen Animations (8 core)

1. **Avatar at stovetop** - Cooking, simmering, preparing meals (31.9% usage)
2. **Avatar at snack cupboard** - Selecting snacks, grabbing treats (20.4% usage)
3. **Avatar at dining table** - Sitting and eating mindfully (19.9% usage)
4. **Avatar at fridge** - Opening, reaching, selecting foods (14.8% usage)
5. **Avatar at sink** - Washing, drying, cleaning (7.4% usage)
6. **Avatar with snack jars** - Reaching, selecting, enjoying (2.3% usage)
7. **Avatar with fruit bowl** - Reaching, selecting, eating (1.9% usage)
8. **Avatar at microwave** - Opening, placing, waiting, retrieving (1.4% usage)

### Animation Mapping

Each action maps to exactly ONE animation type. Multiple actions can share the same animation (e.g., "Avatar sits meditating" can be used for meditation, affirmations, gratitude).

---

## CUSTOM ELEMENTS

### Definition

Custom elements are unique, interactive kitchen items that appear on the countertop. They are:
- **Unique per placement** - Each astrological placement has its own custom element
- **Visually distinct** - Designed to match the Human Design environment aesthetic
- **Interactive** - Player can click on them to perform the associated action
- **Daily variable** - Changes based on which action is randomly selected

### Examples

**Moon Signs:**
- Aries: Protein Shake Bar
- Taurus: Gourmet Chocolate Display
- Gemini: Flavor Experiment Kit
- Cancer: Nostalgia Recipe Box
- Leo: Dessert Plating Station
- Virgo: Fresh Herb Garden
- Libra: Elegant Pastry Stand
- Scorpio: Fermentation Jar
- Sagittarius: Global Spice Rack
- Capricorn: Meal Prep Containers
- Aquarius: Unconventional Ingredient Dispenser
- Pisces: Herbal Tea Station

### Custom Element Design Requirements

- **Size:** Small to medium (fits on countertop)
- **Aesthetic:** Matches the 6 Human Design environment designs
- **Interactivity:** Clearly clickable, visual feedback on hover
- **Animation:** Simple 1-2 second animation when clicked
- **Uniqueness:** Distinct from standard kitchen stations

### Custom Element Placement

- **Location:** Countertop (specific location varies by environment)
- **Visibility:** Always visible when active (daily)
- **Interaction:** Player clicks to perform associated action
- **Animation Layer:** Appears on top of standard kitchen background

---

## TAMAGOTCHI MECHANIC

### Core Loop

1. **Player opens app** - Avatar is in hobby room or kitchen
2. **Stats are displayed** - Mind, Body, Soul circles; Rahu/Ketu mood bar
3. **Decay is applied** - If time has passed since last interaction
4. **6 random actions appear** - One from each category
5. **Player selects action** - Clicks on interactive station
6. **Animation plays** - Avatar performs action (1-2 seconds)
7. **Stats update** - Mind/Body/Soul increase based on action
8. **Mood recalculates** - Based on new stat averages and Rahu/Ketu alignment
9. **Energy consumed** - Deducted from energy pool
10. **Player can continue** - Select another action or leave app

### Engagement Loop

- **Frequent check-ins required** - Stats decay at 25% per 24 hours
- **Positive reinforcement** - Mood moves toward Rahu with consistent play
- **Negative consequence** - Mood moves toward Ketu if neglected
- **Habit formation** - Daily ritual of caring for avatar

---

## ACTION GENERATION PRINCIPLE

### Critical Rule: Concrete Verbs + Whimsical Descriptors

**ALL actions across ALL rooms must follow this pattern:**

**Structure:** [Concrete Verb] + [Whimsical Descriptor]

**Examples:**
- ✅ "Grab spicy power snack" (verb: grab, descriptor: spicy power)
- ✅ "Blitz a fiery ginger shot" (verb: blitz, descriptor: fiery)
- ✅ "Chat with your bestie" (verb: chat, descriptor: bestie)
- ✅ "Slip into silky pajamas" (verb: slip, descriptor: silky)
- ✅ "Arrange your pillows perfectly" (verb: arrange, descriptor: perfectly)
- ❌ "Comfort Cocoon Snuggle" (abstract, no concrete verb)
- ❌ "Dream Journaling Ritual" (vague, not a real action)

**Why This Matters:**
- Players need to understand WHAT they're doing (concrete verb)
- The whimsy makes it fun and game-like (descriptor)
- Actions must be performable in real life
- Clarity + personality = engaging gameplay

**This principle applies to:**
- Manifestation actions
- Eating actions
- Sleeping actions
- Any future action categories

---

## ACTION WORD COUNT CONSTRAINT

### Critical Rule: Maximum 3-4 Words Per Action

**ALL actions must be 3-4 words maximum.**

Use the English language to its maximum efficiency. 3-4 words are more than enough to convey the vibe and meaning of an action.

**Structure:** [Verb] + [Descriptor] (3-4 words total)

**Examples:**
- ✅ "Grab spicy snack" (3 words)
- ✅ "Slip into pajamas" (3 words)
- ✅ "Organize closet vibes" (3 words)
- ✅ "Chat with bestie" (3 words)
- ✅ "Blitz fiery ginger shot" (4 words)
- ✅ "Arrange pillows perfectly" (3 words)
- ❌ "Arrange silken pillows for a nest of pure indulgence" (9 words - TOO LONG)
- ❌ "Organize the chaos with a burst of fiery focus" (9 words - TOO LONG)

**Why This Matters:**
- Mobile UI constraints - text must fit on small screens
- Clarity - shorter = easier to understand at a glance
- Efficiency - conveys action and vibe without verbosity
- Consistency - maintains professional, polished feel

**This constraint applies to:**
- Manifestation actions (already compliant)
- Eating actions (needs regeneration)
- Sleeping actions (needs regeneration)
- Any future action categories

---

## STATE-BASED ACTION GENERATION (BEDROOM SPECIFIC)

### Awake/Asleep Cycling Mechanics

The bedroom operates on a **state-based action generation system** where actions are generated based on the avatar's current state (AWAKE or ASLEEP).

**When Avatar is AWAKE:**
- Generate 6 random actions from AWAKE pool
- Generate 1 random action from SLEEP pool (trigger to fall asleep)
- Total: 5 AWAKE actions + 1 SLEEP action
- Randomize order so trigger action is not always in same position

**When Avatar is ASLEEP:**
- Generate 5 random actions from SLEEP pool (dream/rest actions)
- Generate 1 random action from WAKE pool (trigger to wake up)
- Total: 5 SLEEP actions + 1 WAKE action
- Randomize order so trigger action is not always in same position

**Action Filtering Logic:**
```
If avatar_state == AWAKE:
  awake_actions = filter(all_bedroom_actions, activity_type == "awake")
  sleep_trigger = random_select(filter(all_bedroom_actions, activity_type == "sleep"), count=1)
  daily_actions = shuffle(awake_actions[5] + sleep_trigger)

If avatar_state == ASLEEP:
  sleep_actions = filter(all_bedroom_actions, activity_type == "sleep")
  wake_trigger = random_select(filter(all_bedroom_actions, activity_type == "wake"), count=1)
  daily_actions = shuffle(sleep_actions[5] + wake_trigger)
```

**State Transitions:**
- Completing a SLEEP action → Avatar state changes to ASLEEP
- Completing a WAKE action → Avatar state changes to AWAKE
- Next time bedroom loads, actions regenerate based on new state

**Animation Considerations:**
- SLEEP actions are primarily bed-based (lying_down animations)
- AWAKE actions are more varied (standing, arranging, sitting, washing, etc.)
- This naturally creates visual variety between states

---

## FUTURE MECHANICS (To Be Defined)

- [ ] Energy regeneration rate and maximum capacity
- [ ] Additional action categories (outdoor activities)
- [ ] Progression systems and unlockables
- [ ] Social features and multiplayer elements
- [ ] Seasonal events and limited-time actions
- [ ] Customization and avatar progression
- [ ] Monetization mechanics (if any)

---

**Document Version Control:**
- v1.0 (July 28, 2026) - Initial foundation with Manifestation & Eating systems
- v1.1 (July 28, 2026) - Added Rahu/Ketu mood bar, updated animation philosophy

