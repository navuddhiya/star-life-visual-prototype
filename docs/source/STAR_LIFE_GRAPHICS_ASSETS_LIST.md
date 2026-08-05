# STAR LIFE - GRAPHICS ASSETS LIST
## Complete Asset Specifications for Canva Production

---

## OVERVIEW

This document lists all graphics and background assets needed for Star Life Phase 1. All scene and room assets are designed for a landscape mobile game viewport (1920×1080px base resolution); the continuous house panorama spans 5760×1080px.

**Total Assets Needed:** 47 major assets + variations
**Format:** PNG with transparency (where applicable)
**Color Space:** RGB

---

## CONFIRMED ART DIRECTION — PAINTERLY POST-IMPRESSIONIST OIL

All Star Life visual assets must match the user-supplied Caves, Markets, Kitchens, and Mountains panoramas. Use a cohesive painterly post-impressionist oil aesthetic: visible impasto-like brushstrokes, expressive color layering, warm decorative architectural trim, and readable simplified silhouettes appropriate for a mobile game. The visual language should feel inspired by classic nineteenth-century oil painting, but must remain an original, cohesive Star Life world.

The room backgrounds must retain calm painted negative space behind interactive objects. Furniture, station props, interface icons, and effects should use the same thick brushwork, palette discipline, and warm-versus-cool lighting logic as their assigned Human Design environment. Avoid photorealism, flat vector art, glossy 3D rendering, thin black outlines, readable text baked into props, and visual styles that conflict with the supplied panoramas.

---

## SECTION 1: BACKGROUND SCENES

### 1.1 House Background (Continuous Panoramic)

The house background extends across 3 phone screens horizontally (hobby room → kitchen → bedroom). Each room takes up 1 phone width.

**Asset Name:** `HOUSE_BACKGROUND_CONTINUOUS.png`
**Dimensions:** 5760 × 1080px (3 × 1920px width for landscape)
**Description:** Continuous panoramic background showing:
- **Left 1/3 (Hobby Room):** Window view + interior wall
- **Middle 1/3 (Kitchen):** Window view (further right) + interior wall
- **Right 1/3 (Bedroom):** Window view (furthest right) + interior wall

**Variations (6 total - one per HD environment):**

**1. CAVES - Intimate Cocoon**
- Exterior: Forest at twilight
- Colors: Jewel tones (emerald, sapphire, amethyst), warm metals (gold, copper)
- Lighting: Warm amber (2700K)
- Walls: Rich, textured surfaces
- Flooring: Dark wood or deep carpet
- Feel: Safe, protected, intimate

**2. MARKETS - Dynamic Exchange**
- Exterior: Bustling city street
- Colors: Bright neutrals, vibrant accents (coral, teal, yellow)
- Lighting: Bright clear (5000K)
- Walls: Clean, varied surfaces with visual interest
- Flooring: Light wood or polished concrete
- Feel: Stimulating, alive, dynamic

**3. KITCHENS - Creative Alchemy**
- Exterior: Botanical garden
- Colors: Warm earth tones (terracotta, ochre, sage), emerald green
- Lighting: Warm-bright (3500K)
- Walls: Natural surfaces (wood, stone, plants)
- Flooring: Natural materials visible
- Feel: Productive, transformative, creative

**4. MOUNTAINS - Elevated Clarity**
- Exterior: Mountain peaks
- Colors: Cool neutrals (white, light grey, silver)
- Lighting: Bright clear (5500K)
- Walls: Clean, minimal surfaces, open space
- Flooring: Light materials, airy
- Feel: Spacious, clear, elevated

**5. VALLEYS - Grounded Connection**
- Exterior: Valley with river
- Colors: Soft neutrals (beige, taupe), warm gold accents
- Lighting: Warm-soft (3000K)
- Walls: Soft, comfortable surfaces
- Flooring: Warm wood or soft carpet
- Feel: Connected, intimate, grounded

**6. SHORES - Sophisticated Transition**
- Exterior: City meets ocean
- Colors: Cool greys, ocean blues, rose gold accents
- Lighting: Balanced (4000K)
- Walls: Blended surfaces (smooth + textured)
- Flooring: Mixed materials
- Feel: Balanced, transitional, culturally mixed

**Notes:**
- All three rooms visible in one panoramic image
- Background continues seamlessly as player moves right
- Window views progress from left to right (closer to further)
- Each environment has distinct color palette and aesthetic

**Notes:**
- Window views are built into the continuous house background
- No separate exterior view assets needed
- The same environment view extends through all 3 rooms (hobby, kitchen, bedroom)
- As player moves right, they see further into the same environment (perspective depth)

---

## SECTION 2: IN-APP GRAPHICS OVERLAYS

### 2.1 Day/Night Lighting Overlays

These overlays are applied in-app to create day/night variations from single background assets.

**Asset Name:** `OVERLAY_[TIME_OF_DAY].png`
**Dimensions:** 1920 × 1080px (landscape)
**Description:** Semi-transparent color/lighting overlay for time of day

**Variations (2 total):**
1. `OVERLAY_DAY.png` - Bright, clear, natural daylight (minimal/no overlay)
2. `OVERLAY_NIGHT.png` - Dark, cool tones, starlight/moonlight effect

**Notes:**
- Semi-transparent (30-50% opacity)
- Applied on top of day background to create night effect
- Smooth transition animation between day/night
- Can be tied to real-world time or player preference

### 2.2 Mood-Based Weather Overlays

These overlay on top of the day/night backgrounds based on mood state.

**Asset Name:** `MOOD_OVERLAY_[STATE].png`
**Dimensions:** 1920 × 1080px (landscape)
**Description:** Semi-transparent overlay affecting exterior appearance

**Variations (2 total):**
1. `MOOD_OVERLAY_RAHU.png` - Sunny, bright, clear skies (mood > 0)
2. `MOOD_OVERLAY_KETU.png` - Rainy, dim, overcast (mood < 0)

**Notes:**
- Semi-transparent (40-60% opacity)
- Blends with underlying window view and day/night overlay
- Smooth transition between states
- Stacks on top of day/night overlay

---

## SECTION 3: INTERACTIVE ROOM ELEMENTS

### 3.1 Hobby Room Furniture & Stations

**Asset Name:** `HOBBY_[ELEMENT]_[ENVIRONMENT].png`
**Dimensions:** Variable (see below)
**Description:** Interactive furniture pieces for hobby room

**Elements (5 stations × 6 environments = 30 assets):**

**Station 1: Window**
- `HOBBY_WINDOW_CAVES.png` - 600 × 400px
- `HOBBY_WINDOW_MARKETS.png` - 400 × 600px
- `HOBBY_WINDOW_KITCHENS.png` - 400 × 600px
- `HOBBY_WINDOW_MOUNTAINS.png` - 400 × 600px
- `HOBBY_WINDOW_VALLEYS.png` - 400 × 600px
- `HOBBY_WINDOW_SHORES.png` - 400 × 600px

**Station 2: Mirror**
- `HOBBY_MIRROR_CAVES.png` - 500 × 300px
- `HOBBY_MIRROR_MARKETS.png` - 300 × 500px
- `HOBBY_MIRROR_KITCHENS.png` - 300 × 500px
- `HOBBY_MIRROR_MOUNTAINS.png` - 300 × 500px
- `HOBBY_MIRROR_VALLEYS.png` - 300 × 500px
- `HOBBY_MIRROR_SHORES.png` - 300 × 500px

**Station 3: Sofa Chair**
- `HOBBY_SOFA_CAVES.png` - 400 × 350px
- `HOBBY_SOFA_MARKETS.png` - 350 × 300px
- `HOBBY_SOFA_KITCHENS.png` - 350 × 300px
- `HOBBY_SOFA_MOUNTAINS.png` - 350 × 300px
- `HOBBY_SOFA_VALLEYS.png` - 350 × 300px
- `HOBBY_SOFA_SHORES.png` - 350 × 300px

**Station 4: Desk with Table**
- `HOBBY_DESK_CAVES.png` - 450 × 350px
- `HOBBY_DESK_MARKETS.png` - 400 × 350px
- `HOBBY_DESK_KITCHENS.png` - 400 × 350px
- `HOBBY_DESK_MOUNTAINS.png` - 400 × 350px
- `HOBBY_DESK_VALLEYS.png` - 400 × 350px
- `HOBBY_DESK_SHORES.png` - 400 × 350px

**Station 5: Hobby Shelf/Desk**
- `HOBBY_SHELF_CAVES.png` - 400 × 350px
- `HOBBY_SHELF_MARKETS.png` - 350 × 400px
- `HOBBY_SHELF_KITCHENS.png` - 350 × 400px
- `HOBBY_SHELF_MOUNTAINS.png` - 350 × 400px
- `HOBBY_SHELF_VALLEYS.png` - 350 × 400px
- `HOBBY_SHELF_SHORES.png` - 350 × 400px

---

### 3.2 Kitchen Furniture & Stations

**Asset Name:** `KITCHEN_[ELEMENT]_[ENVIRONMENT].png`
**Dimensions:** Variable (see below)
**Description:** Interactive kitchen appliances and furniture

**Elements (8 stations × 6 environments = 48 assets):**

**Station 1: Fridge**
- `KITCHEN_FRIDGE_CAVES.png` - 400 × 250px
- `KITCHEN_FRIDGE_MARKETS.png` - 250 × 400px
- `KITCHEN_FRIDGE_KITCHENS.png` - 250 × 400px
- `KITCHEN_FRIDGE_MOUNTAINS.png` - 250 × 400px
- `KITCHEN_FRIDGE_VALLEYS.png` - 250 × 400px
- `KITCHEN_FRIDGE_SHORES.png` - 250 × 400px

**Station 2: Microwave**
- `KITCHEN_MICROWAVE_[ENV].png` - 250 × 200px (× 6)

**Station 3: Stovetop**
- `KITCHEN_STOVETOP_[ENV].png` - 350 × 250px (× 6)

**Station 4: Snack Cupboard**
- `KITCHEN_CUPBOARD_[ENV].png` - 300 × 200px (× 6)

**Station 5: Snack Jars**
- `KITCHEN_JARS_[ENV].png` - 300 × 250px (× 6)

**Station 6: Fruit Bowl**
- `KITCHEN_FRUITBOWL_[ENV].png` - 250 × 150px (× 6)

**Station 7: Dining Table**
- `KITCHEN_TABLE_[ENV].png` - 500 × 300px (× 6)

**Station 8: Sink**
- `KITCHEN_SINK_[ENV].png` - 350 × 250px (× 6)

---

### 3.3 Bedroom Furniture & Stations

**Asset Name:** `BEDROOM_[ELEMENT]_[ENVIRONMENT].png`
**Dimensions:** Variable (see below)
**Description:** Interactive bedroom furniture

**Elements (8 stations × 6 environments = 48 assets):**

**Station 1: Bed**
- `BEDROOM_BED_[ENV].png` - 600 × 350px (× 6)

**Station 2: Mirror**
- `BEDROOM_MIRROR_[ENV].png` - 400 × 250px (× 6)

**Station 3: Closet**
- `BEDROOM_CLOSET_[ENV].png` - 400 × 300px (× 6)

**Station 4: Dressing Table**
- `BEDROOM_DRESSINGTABLE_[ENV].png` - 450 × 250px (× 6)

**Station 5: Nightstand**
- `BEDROOM_NIGHTSTAND_[ENV].png` - 250 × 200px (× 6)

**Station 6: Sink**
- `BEDROOM_SINK_[ENV].png` - 300 × 200px (× 6)

**Station 7: Floor**
- `BEDROOM_FLOOR_[ENV].png` - 500 × 300px (× 6)

**Station 8: Window**
- `BEDROOM_WINDOW_[ENV].png` - 500 × 350px (× 6)

---

## SECTION 4: CUSTOM KITCHEN ELEMENTS

### 4.1 Custom Element Graphics

These are unique interactive items that appear on the kitchen countertop daily.

**Asset Name:** `CUSTOM_ELEMENT_[PLACEMENT].png`
**Dimensions:** 200 × 200px to 300 × 300px (varies, landscape proportions)
**Description:** Unique interactive kitchen items

**Examples (72 total - one per eating placement):**
- `CUSTOM_ELEMENT_MOON_ARIES.png` - Chili pepper grinder
- `CUSTOM_ELEMENT_MOON_TAURUS.png` - Gourmet chocolate display
- `CUSTOM_ELEMENT_6TH_VIRGO.png` - Precision scale
- `CUSTOM_ELEMENT_VENUS_TAURUS.png` - Wine & cheese station
- `CUSTOM_ELEMENT_MARS_ARIES.png` - Protein shake bar
- `CUSTOM_ELEMENT_4TH_CANCER.png` - Family recipe box
- ... (66 more)

**Notes:**
- Each custom element matches its environment's aesthetic
- Must be clearly interactive (visual hover state)
- Should be recognizable and thematic

---

## SECTION 5: AVATAR & EXPRESSIONS

### 5.1 Avatar Base

**Asset Name:** `AVATAR_BASE.png`
**Dimensions:** 600 × 400px (landscape)
**Description:** Avatar character base (customizable appearance)

**Notes:**
- Neutral standing pose
- Customizable: skin tone, hair, clothing
- Transparent background

---

### 5.2 Avatar Expressions

**Asset Name:** `AVATAR_EXPRESSION_[STATE].png`
**Dimensions:** 600 × 400px (landscape)
**Description:** Avatar facial expressions based on mood

**Variations (3 total):**
1. `AVATAR_EXPRESSION_HAPPY.png` - Energized, smiling (Rahu mood)
2. `AVATAR_EXPRESSION_NEUTRAL.png` - Calm, centered (Balanced mood)
3. `AVATAR_EXPRESSION_SAD.png` - Withdrawn, gloomy (Ketu mood)

---

## SECTION 6: UI ELEMENTS

### 6.1 Stat Icons

**Asset Name:** `STAT_ICON_[TYPE]_[STATE].png`
**Dimensions:** 100 × 100px
**Description:** Icons for doughnut pie chart stats

**Variations (6 total):**
1. `STAT_ICON_MIND_EMPTY.png` - Brain icon (grey)
2. `STAT_ICON_MIND_FULL.png` - Brain icon (green)
3. `STAT_ICON_BODY_EMPTY.png` - Heart icon (grey)
4. `STAT_ICON_BODY_FULL.png` - Heart icon (green)
5. `STAT_ICON_SOUL_EMPTY.png` - Star icon (grey)
6. `STAT_ICON_SOUL_FULL.png` - Star icon (green)

---

### 6.2 Mood Bar Elements

**Asset Name:** `MOOD_SYMBOL_[TYPE].png`
**Dimensions:** 80 × 80px
**Description:** Rahu/Ketu symbols for mood bar

**Variations (2 total):**
1. `MOOD_SYMBOL_RAHU.png` - North Node symbol ☊
2. `MOOD_SYMBOL_KETU.png` - South Node symbol ☋

---

### 6.3 Buttons & Interactive Elements

**Asset Name:** `BUTTON_[TYPE]_[STATE].png`
**Dimensions:** 250 × 80px (varies, landscape proportions)
**Description:** UI buttons for actions

**Variations (varies):**
- Action buttons (interactive station highlights)
- Navigation arrows (move between rooms)
- Hover states for all buttons

---

## SECTION 7: ANIMATION FRAMES

### 7.1 Avatar Animation Frames

For each animation, provide key frames that will be looped.

**Asset Name:** `ANIM_[ANIMATION]_FRAME_[NUMBER].png`
**Dimensions:** 600 × 400px (landscape)
**Description:** Individual animation frames

**Animations (10 hobby room + 8 kitchen + 7 bedroom = 25 animations):**

Each animation needs 4-6 key frames for a 1-2 second loop at 24fps.

**Example - Sitting Animation:**
- `ANIM_SITTING_FRAME_1.png`
- `ANIM_SITTING_FRAME_2.png`
- `ANIM_SITTING_FRAME_3.png`
- `ANIM_SITTING_FRAME_4.png`

---

## SECTION 8: PARTICLE EFFECTS

### 8.1 Particle Graphics

**Asset Name:** `PARTICLE_[TYPE].png`
**Dimensions:** 50 × 50px to 100 × 100px
**Description:** Particle effects for animations

**Types (varies):**
- Sparkles/stars (manifestation energy)
- Hearts (love, soul energy)
- Light rays (spiritual energy)
- Bubbles (water/cleansing)
- Leaves/nature elements (grounding)

---

## ASSET PRODUCTION CHECKLIST

### By Environment (6 total):

- [ ] Caves environment (all assets)
- [ ] Markets environment (all assets)
- [ ] Kitchens environment (all assets)
- [ ] Mountains environment (all assets)
- [ ] Valleys environment (all assets)
- [ ] Shores environment (all assets)

### By Room Type:

- [ ] Hobby room (furniture, stations, window views)
- [ ] Kitchen (appliances, stations, custom elements)
- [ ] Bedroom (furniture, stations, neatness variations)

### By Category:

- [ ] Backgrounds & exterior views
- [ ] Furniture & interactive elements
- [ ] Avatar & expressions
- [ ] UI elements & icons
- [ ] Animation frames
- [ ] Particle effects

---

## DESIGN GUIDELINES

### Color Consistency

- Each environment has a defined color palette (see Design Guide)
- All assets within an environment use consistent colors
- Maintain contrast for interactive elements

### Style Consistency

- All assets use consistent art style
- Minimalist, elegant aesthetic
- No photorealism (illustrated/vector style preferred)

### Technical Requirements

- PNG format with transparency
- RGB color space
- Minimum 300 DPI for clarity
- No anti-aliasing artifacts
- Consistent lighting direction

### Interactive Element Markers

- Hover states should be visually distinct
- Add subtle glow or highlight on hover
- Provide visual feedback for clicks

---

## DELIVERY FORMAT

All assets should be organized in folders:

```
STAR_LIFE_GRAPHICS/
├── BACKGROUNDS/
│   ├── CAVES/
│   ├── MARKETS/
│   ├── KITCHENS/
│   ├── MOUNTAINS/
│   ├── VALLEYS/
│   └── SHORES/
├── FURNITURE/
│   ├── HOBBY_ROOM/
│   ├── KITCHEN/
│   └── BEDROOM/
├── CUSTOM_ELEMENTS/
├── AVATAR/
├── UI/
├── ANIMATIONS/
└── PARTICLES/
```

---

## TOTAL ASSET COUNT SUMMARY

- **Background scenes:** 6 (1 continuous per environment)
- **Day/night overlays:** 2 (applied in-app to single backgrounds)
- **Mood overlays:** 2 (weather effects)
- **Hobby room furniture:** 30 (5 stations × 6 environments)
- **Kitchen furniture:** 48 (8 stations × 6 environments)
- **Bedroom furniture:** 48 (8 stations × 6 environments)
- **Custom elements:** 72 (1 per eating placement)
- **Avatar & expressions:** 4
- **Stat icons:** 6
- **Mood symbols:** 2
- **Buttons & UI:** ~20 (varies)
- **Animation frames:** ~100-150 (25 animations × 4-6 frames each)
- **Particle effects:** ~10-15
- **In-app overlays:** 4 (2 day/night + 2 mood-based)

**TOTAL: ~340-370 individual graphic assets**

**Note:** Day/night variations are created in-app using overlays, not separate background assets. This reduces asset count and allows for smooth transitions.

---

**Document Version:** 1.1 (Updated with in-app day/night overlay approach)
**Last Updated:** [Current Date]
**Status:** Ready for Canva Production

---

## IN-APP IMPLEMENTATION NOTES

### Day/Night System

**Single Background Approach:**
- Create 6 day backgrounds (one per environment)
- Apply `OVERLAY_NIGHT.png` in-app to create night effect
- Smooth fade transition between day/night (2-3 seconds)
- Can be time-based or player-controlled

**Overlay Stacking:**
1. Base background (day version)
2. Day/night overlay (if night)
3. Mood overlay (if applicable)
4. Particle effects (if applicable)

### Color Adjustments for Night Overlay

**Night overlay should:**
- Shift colors to cooler tones (blues, purples)
- Reduce overall brightness by 40-50%
- Add subtle stars/moon elements
- Maintain readability of interactive elements
- Keep furniture/objects visible but dimmed
