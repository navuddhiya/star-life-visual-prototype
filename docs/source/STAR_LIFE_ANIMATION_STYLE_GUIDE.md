# STAR LIFE: ANIMATION STYLE GUIDE
## Visual Direction & Technical Specifications

**Last Updated:** July 28, 2026
**Version:** 1.0

---

## TABLE OF CONTENTS

1. [Animation Philosophy](#animation-philosophy)
2. [Core Animation Principles](#core-animation-principles)
3. [Avatar Animation Approach](#avatar-animation-approach)
4. [Environmental Effects](#environmental-effects)
5. [Hobby Room Animations](#hobby-room-animations)
6. [Kitchen Animations](#kitchen-animations)
7. [Particle Systems](#particle-systems)
8. [Lighting & Glows](#lighting--glows)
9. [Custom Elements](#custom-elements)
10. [Technical Specifications](#technical-specifications)

---

## ANIMATION PHILOSOPHY

Star Life uses a **minimalist, elegant animation approach** that prioritizes environmental and particle effects over complex character rigging.

### Core Vision

- **Avatar:** Static or minimal movement (simple poses)
- **Dynamic Elements:** Hair flowing, clothes moving, lights glowing and shifting
- **Environmental Focus:** The space around the avatar is more animated than the avatar itself
- **Artistic Style:** Elegant and contemplative, not heavily game-like
- **Mood Reflection:** Animations shift based on Rahu/Ketu mood state

### Why This Approach?

1. **Performance:** Minimizes computational load
2. **Artistic Control:** Allows for beautiful particle and lighting effects
3. **Accessibility:** Simple animations are easier to understand at a glance
4. **Mood Alignment:** Environmental effects better convey emotional state than facial expressions
5. **Scalability:** Easy to adapt across different Human Design environments

---

## CORE ANIMATION PRINCIPLES

### Principle 1: Avatar as Anchor

The avatar serves as an **anchor point** in the scene, not the primary focus of animation.

- Avatar remains in a **static or near-static pose**
- Avatar's position is **fixed** during the animation
- Avatar's **expression is subtle** (if visible at all)
- Avatar's **silhouette is clear** and recognizable

### Principle 2: Environmental Animation

The **environment around the avatar** is where the visual interest lies.

- **Lights glow and shift** (warm to cool, bright to dim)
- **Particles float and swirl** (sparkles, dust, energy)
- **Objects subtly move** (items on countertop shift, flowers sway)
- **Backgrounds have subtle motion** (curtains flutter, water ripples)

### Principle 3: Hair & Clothing Movement

The **only avatar elements that move significantly** are hair and clothing.

- **Hair flows** with invisible wind or energy
- **Clothes flutter or sway** gently
- **Fabrics respond** to the mood state (Rahu = expansive, Ketu = still)
- **Movement is graceful** and not jarring

### Principle 4: Mood-Driven Aesthetics

Animations **shift based on the Rahu/Ketu mood state**.

**Rahu (Positive) Animations:**
- Lights are warm and bright
- Particles move upward and outward
- Movement is expansive and energetic
- Colors are vibrant and saturated

**Ketu (Negative) Animations:**
- Lights are cool and soft
- Particles move slowly or downward
- Movement is inward and introspective
- Colors are muted and desaturated

### Principle 5: Loop Duration

All animations are **1-2 second loops** that repeat seamlessly.

- **1-second loops:** Quick, snappy actions (grabbing, reaching)
- **2-second loops:** Longer, more contemplative actions (cooking, meditating)
- **Seamless transitions:** Loop back to start without visual pop

---

## AVATAR ANIMATION APPROACH

### Avatar Pose Types

The avatar uses **preset poses** rather than continuous animation.

| Pose | Description | Use Cases |
|:---|:---|:---|
| **Standing Neutral** | Avatar stands with arms at sides, facing forward | Default state, transitions |
| **Standing Active** | Avatar stands with slight forward lean, engaged posture | Action preparation |
| **Sitting** | Avatar sits on chair or floor, upright or relaxed | Meditation, eating, reading |
| **Reaching** | Avatar reaches toward an object, arm extended | Grabbing, selecting |
| **Cooking** | Avatar stands at stove, one hand stirring or gesturing | Stovetop actions |
| **Washing** | Avatar stands at sink, hands in washing motion | Sink actions |
| **Eating** | Avatar sits with food/drink, hand to mouth | Dining table actions |
| **Reflecting** | Avatar stands or sits with hand on chest or head | Thinking, planning |

### Avatar Movement Guidelines

- **No complex rigging:** Use simple 2D or low-poly 3D models
- **Clear silhouette:** Avatar should be recognizable at any size
- **Minimal joint movement:** Only essential joints move (hands, arms, head)
- **Smooth transitions:** Poses blend smoothly into each other
- **Consistent proportions:** Avatar maintains same proportions across all poses

---

## ENVIRONMENTAL EFFECTS

### Background Elements

Each environment has **subtle, continuous background animation**.

**Hobby Room:**
- Curtains gently flutter (if present)
- Shadows shift with light changes
- Background objects have very subtle parallax movement
- Ambient particles (dust motes, light rays) float slowly

**Kitchen:**
- Steam rises from stovetop or hot items
- Water ripples in sink or glass
- Light reflects off surfaces
- Ambient particles (dust, cooking steam) drift

### Interactive Object Animation

When player hovers over or clicks an interactive station:

1. **Hover State:** Object subtly glows or highlights
2. **Click State:** Object briefly animates (door opens, jar lid lifts, etc.)
3. **Active State:** Object remains highlighted during action
4. **Completion:** Object returns to neutral state

### Custom Element Animation

Custom elements have **unique, subtle animations** when active.

- **Protein Shake Bar:** Blender spins gently, liquid swirls
- **Herbal Tea Station:** Steam rises, cups glow warmly
- **Meal Prep Containers:** Containers organize themselves, glow with purpose
- **Wine & Cheese Station:** Glasses clink softly, items arrange

---

## HOBBY ROOM ANIMATIONS

### 1. Avatar Sits Meditating

**Description:** Avatar sits cross-legged, eyes closed, breathing gently

**Visual Elements:**
- Avatar: Seated pose, peaceful expression
- Hair: Flows gently, as if touched by a breeze
- Clothes: Fabric sways softly
- Lights: Warm glow around avatar, pulsing gently with breath
- Particles: Soft sparkles or light orbs float upward slowly
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright, warm glow; particles rise upward; energetic
- **Ketu:** Soft, cool glow; particles drift slowly; peaceful

---

### 2. Avatar Writes in Journal

**Description:** Avatar sits at desk, pen in hand, writing

**Visual Elements:**
- Avatar: Seated at desk, hand moving across paper
- Hair: Cascades over shoulder, moves with head tilt
- Clothes: Fabric drapes naturally
- Lights: Warm desk lamp glows, creating shadows
- Particles: Subtle ink particles or light sparkles near paper
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright lamp, energetic pen movement, vibrant ink
- **Ketu:** Dim lamp, slow pen movement, muted ink

---

### 3. Avatar Arranges Flowers

**Description:** Avatar stands, arranging flowers in a vase

**Visual Elements:**
- Avatar: Standing, arms positioned to arrange
- Hair: Flows with gentle movement
- Clothes: Fabric sways with arm movement
- Lights: Soft, natural light
- Particles: Flower petals drift gently, light sparkles
- Objects: Flowers sway, vase glows subtly
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Vibrant flower colors, bright light, upward petal drift
- **Ketu:** Muted flower colors, soft light, downward petal drift

---

### 4. Avatar Performs a Dance

**Description:** Avatar dances with joy and celebration

**Visual Elements:**
- Avatar: Standing, subtle body sway or arm movement
- Hair: Flows dramatically with movement
- Clothes: Flutter and sway with energy
- Lights: Bright, warm, pulsing with rhythm
- Particles: Sparkles burst outward, confetti-like effects
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Energetic movement, bright colors, rapid particle burst
- **Ketu:** Gentle sway, muted colors, slow particle drift

---

### 5. Avatar Talks on Phone

**Description:** Avatar holds phone to ear, conversing

**Visual Elements:**
- Avatar: Standing or sitting, phone held to ear
- Hair: Frames face naturally
- Clothes: Fabric moves subtly
- Lights: Soft glow from phone screen
- Particles: Light sparkles around avatar (connection energy)
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright phone glow, energetic particles, warm lighting
- **Ketu:** Dim phone glow, slow particles, cool lighting

---

### 6. Avatar in Mirror

**Description:** Avatar looks at mirror, affirming self-love

**Visual Elements:**
- Avatar: Standing before mirror, hand to heart or face
- Hair: Visible in mirror, frames face beautifully
- Clothes: Fabric drapes elegantly
- Lights: Soft, flattering light from mirror
- Particles: Sparkles or hearts float from mirror
- Mirror: Glows with affirmation energy
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright mirror glow, vibrant sparkles, warm light
- **Ketu:** Soft mirror glow, subtle sparkles, cool light

---

### 7. Avatar Reads a Book

**Description:** Avatar sits, reading intently

**Visual Elements:**
- Avatar: Seated, book held in hands
- Hair: Frames face, moves gently
- Clothes: Fabric drapes comfortably
- Lights: Warm reading light
- Particles: Subtle page-turn effects, light sparkles
- Book: Pages glow with knowledge energy
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright light, energetic page movement, vibrant glow
- **Ketu:** Soft light, slow page movement, muted glow

---

### 8. Avatar at Hobby Station

**Description:** Avatar engages in creative activity (art, music, etc.)

**Visual Elements:**
- Avatar: Standing or sitting, hands engaged in activity
- Hair: Moves with creative energy
- Clothes: Fabric sways gently
- Lights: Focused light on work area
- Particles: Creative sparkles, paint drops, or musical notes float
- Objects: Art supplies or instruments glow with creative energy
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright, vibrant colors, energetic movement, upward particles
- **Ketu:** Muted colors, gentle movement, downward particles

---

## KITCHEN ANIMATIONS

### 1. Avatar at Stovetop

**Description:** Avatar stands at stove, cooking

**Visual Elements:**
- Avatar: Standing, hand stirring or gesturing
- Hair: Flows gently, responds to heat
- Clothes: Fabric sways with movement
- Lights: Warm glow from stove/heat
- Particles: Steam rises, sparks from cooking
- Stovetop: Glows with heat, flames visible
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright flames, energetic steam, warm glow
- **Ketu:** Dim flames, slow steam, cool glow

---

### 2. Avatar at Snack Cupboard

**Description:** Avatar opens cupboard, selects snack

**Visual Elements:**
- Avatar: Standing, reaching toward cupboard
- Hair: Frames face, moves with reach
- Clothes: Fabric sways gently
- Lights: Warm cupboard interior light
- Particles: Subtle sparkles from snack selection
- Cupboard: Door opens, contents glow
- Duration: 1 second

**Mood Variation:**
- **Rahu:** Bright interior, energetic selection, vibrant snacks
- **Ketu:** Dim interior, slow selection, muted snacks

---

### 3. Avatar at Dining Table

**Description:** Avatar sits at table, eating mindfully

**Visual Elements:**
- Avatar: Seated, eating or holding food
- Hair: Frames face, moves gently
- Clothes: Fabric drapes naturally
- Lights: Soft ambient light, warm glow
- Particles: Subtle sparkles of nourishment
- Table: Glows with warmth, place setting visible
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright light, energetic eating, vibrant food
- **Ketu:** Soft light, slow eating, muted food

---

### 4. Avatar at Fridge

**Description:** Avatar opens fridge, reaches in

**Visual Elements:**
- Avatar: Standing, reaching into fridge
- Hair: Flows gently
- Clothes: Fabric sways
- Lights: Cool blue glow from fridge interior
- Particles: Cool mist or sparkles from cold air
- Fridge: Door opens, interior glows
- Duration: 1 second

**Mood Variation:**
- **Rahu:** Bright blue glow, energetic reach, vibrant items
- **Ketu:** Dim blue glow, slow reach, muted items

---

### 5. Avatar at Sink

**Description:** Avatar washes dishes or hands

**Visual Elements:**
- Avatar: Standing at sink, hands in water
- Hair: Frames face, moves gently
- Clothes: Fabric sways, water droplets visible
- Lights: Soft, natural light
- Particles: Water sparkles, bubbles float
- Sink: Water flows, glows with cleansing energy
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright water sparkles, energetic movement, warm glow
- **Ketu:** Soft water sparkles, slow movement, cool glow

---

### 6. Avatar with Snack Jars

**Description:** Avatar reaches for jar, opens, takes snack

**Visual Elements:**
- Avatar: Standing, reaching toward jar
- Hair: Moves with reach
- Clothes: Fabric sways
- Lights: Warm ambient light
- Particles: Sparkles from jar opening
- Jar: Glows, lid opens, contents visible
- Duration: 1 second

**Mood Variation:**
- **Rahu:** Bright jar glow, energetic reach, vibrant contents
- **Ketu:** Soft jar glow, slow reach, muted contents

---

### 7. Avatar with Fruit Bowl

**Description:** Avatar reaches for fruit, takes bite

**Visual Elements:**
- Avatar: Standing, reaching toward bowl
- Hair: Moves with reach
- Clothes: Fabric sways
- Lights: Warm, natural light
- Particles: Sparkles from fruit, pollen-like effects
- Bowl: Glows with fresh energy, fruits visible
- Duration: 1 second

**Mood Variation:**
- **Rahu:** Bright fruit colors, energetic reach, vibrant glow
- **Ketu:** Muted fruit colors, slow reach, soft glow

---

### 8. Avatar at Microwave

**Description:** Avatar opens microwave, places food, waits, retrieves

**Visual Elements:**
- Avatar: Standing, interacting with microwave
- Hair: Moves gently
- Clothes: Fabric sways
- Lights: Warm glow from microwave interior
- Particles: Heat waves or steam from microwave
- Microwave: Door opens, interior glows, timer visible
- Duration: 2 seconds

**Mood Variation:**
- **Rahu:** Bright interior glow, energetic heat waves, warm light
- **Ketu:** Dim interior glow, slow heat waves, cool light

---

## PARTICLE SYSTEMS

### Particle Types

**Sparkles/Glows:**
- Used for: Affirmations, gratitude, joy, positive energy
- Behavior: Float upward slowly, fade out
- Color: Gold, silver, or environment-specific colors
- Density: 5-15 particles per second

**Steam/Mist:**
- Used for: Cooking, hot drinks, warmth
- Behavior: Rise upward, dissipate
- Color: White or translucent
- Density: 3-8 particles per second

**Bubbles:**
- Used for: Washing, cleaning, lightness
- Behavior: Float upward, pop on contact
- Color: Translucent with iridescent shimmer
- Density: 2-5 particles per second

**Sparkles/Confetti:**
- Used for: Celebration, joy, dance
- Behavior: Burst outward, fade out
- Color: Rainbow or environment-specific
- Density: 20-50 particles on burst

**Light Rays:**
- Used for: Meditation, spirituality, peace
- Behavior: Fade in/out, shift with mood
- Color: Gold (Rahu) or silver (Ketu)
- Density: 1-3 rays per animation

---

## LIGHTING & GLOWS

### Lighting Approach

**Key Principle:** Lighting is the primary mood indicator, not facial expressions.

### Rahu (Positive) Lighting

- **Color Temperature:** Warm (2700K-3500K)
- **Intensity:** Bright, energetic
- **Direction:** Directional, creating visible shadows
- **Effects:** Glows, halos, lens flares
- **Mood:** Energetic, expansive, forward-moving

### Ketu (Negative) Lighting

- **Color Temperature:** Cool (5000K-6500K)
- **Intensity:** Soft, gentle
- **Direction:** Diffuse, minimal shadows
- **Effects:** Subtle glows, soft halos
- **Mood:** Introspective, quiet, inward-focused

### Balanced Lighting

- **Color Temperature:** Neutral (4000K)
- **Intensity:** Moderate
- **Direction:** Balanced
- **Effects:** Minimal special effects
- **Mood:** Calm, centered, stable

---

## CUSTOM ELEMENTS

### Custom Element Design Principles

1. **Unique Visual Identity:** Each custom element is instantly recognizable
2. **Environment Matching:** Fits the aesthetic of the 6 Human Design environments
3. **Interactive Feedback:** Clear visual response to hover/click
4. **Subtle Animation:** 1-2 second loop when active
5. **Thematic Alignment:** Reflects the astrological placement

### Custom Element Examples

**Protein Shake Bar:**
- Visual: Blender with colorful liquid, cups nearby
- Animation: Blender spins gently, liquid swirls
- Glow: Energetic, vibrant
- Mood Response: Brighter when Rahu, dimmer when Ketu

**Herbal Tea Station:**
- Visual: Teapot, cups, herbs, steaming water
- Animation: Steam rises, cups fill
- Glow: Warm and soothing
- Mood Response: Brighter when Rahu, softer when Ketu

**Meal Prep Containers:**
- Visual: Stacked containers with organized meals
- Animation: Containers organize themselves, glow
- Glow: Purposeful and structured
- Mood Response: Energetic when Rahu, calm when Ketu

---

## TECHNICAL SPECIFICATIONS

### Animation Format

- **Format:** MP4 or WebM (for web), or sprite sheets (for mobile)
- **Resolution:** 1080p minimum for desktop, 720p for mobile
- **Frame Rate:** 30 FPS (smooth and efficient)
- **Codec:** H.264 (MP4) or VP9 (WebM)
- **Bitrate:** 2-5 Mbps for smooth playback

### Animation Loop Requirements

- **Duration:** 1-2 seconds
- **Seamless Loop:** No visible pop or transition
- **Start/End Frames:** Identical or very similar
- **Fade In/Out:** Optional, 0.1-0.2 second fade

### Performance Optimization

- **Particle Density:** Adjust based on device performance
- **Animation Resolution:** Scale down for lower-end devices
- **Caching:** Pre-load animations on app startup
- **Memory:** Keep total animation assets under 50MB

### Accessibility

- **Reduced Motion:** Provide static alternatives for players with motion sensitivity
- **Color Contrast:** Ensure all glows and particles have sufficient contrast
- **Audio:** Optional sound effects (separate from animation)

---

## MOOD STATE ANIMATION TRANSITIONS

### Transition from Rahu to Ketu

When mood shifts from positive to negative:

1. **Lighting:** Gradually shift from warm to cool
2. **Particles:** Slow down and change direction
3. **Colors:** Desaturate gradually
4. **Avatar:** Posture subtly shifts (more inward)
5. **Duration:** 1-2 second transition

### Transition from Ketu to Rahu

When mood shifts from negative to positive:

1. **Lighting:** Gradually shift from cool to warm
2. **Particles:** Speed up and change direction
3. **Colors:** Saturate gradually
4. **Avatar:** Posture subtly shifts (more outward)
5. **Duration:** 1-2 second transition

---

**Document Version Control:**
- v1.0 (July 28, 2026) - Initial animation style guide

