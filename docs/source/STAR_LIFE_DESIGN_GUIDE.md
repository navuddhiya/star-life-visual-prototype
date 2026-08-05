# STAR LIFE: COMPREHENSIVE GAME DESIGN GUIDE
## Hobby Room Design + Gameplay Mechanics

---

# PART 1: HOBBY ROOM DESIGN
## Human Design Environment Aesthetic Framework

[Previous design guide content - keeping all 6 environment descriptions...]

---

# PART 2: GAMEPLAY MECHANICS

## CORE STATS SYSTEM

Star Life uses three core stats that represent the avatar's well-being:

### **MIND** (0-100%, displayed as 5 circles)
- Represents mental clarity, intellectual growth, focus, and cognitive well-being
- Affected by actions related to learning, planning, communication, and reflection
- Decays at 25% per 24 hours of inactivity

### **BODY** (0-100%, displayed as 5 circles)
- Represents physical health, energy, vitality, and physical well-being
- Affected by actions related to movement, health, routines, and physical care
- Decays at 25% per 24 hours of inactivity

### **SOUL** (0-100%, displayed as 5 circles)
- Represents spiritual growth, emotional depth, purpose, and inner peace
- Affected by actions related to connection, creativity, intuition, and transformation
- Decays at 25% per 24 hours of inactivity

### **MOOD STATE** (Positive to Negative spectrum bar)
- Represents the avatar's overall emotional state and well-being
- Ranges from +100 (fully positive/happy) to -100 (fully negative/sad)
- Influenced by the average of Mind/Body/Soul stats and time since last interaction
- Visual feedback: Clear/sunny exterior when positive, rainy exterior when negative

---

## STAT DECAY MECHANICS

### Decay Formula

```
Hours Since Last Interaction = current_time - last_interaction_time

Stat Decay Percentage = (Hours Since Interaction / 24) × 25%

New Stat Value = Current Stat Value - (Current Stat Value × Stat Decay Percentage)

Mood State = ((Mind + Body + Soul) / 3) - ((Hours Since Interaction / 24) × 10%)
```

### Examples

**Scenario 1: 24 hours since last interaction**
- Each stat drops 25%
- Mood drops an additional 10% on top of average stat decay
- Example: Mind was 80 → drops to 60; Body was 70 → drops to 52.5; Soul was 90 → drops to 67.5
- Average: (60 + 52.5 + 67.5) / 3 = 60
- Mood: 60 - 10 = 50 (still positive but declining)

**Scenario 2: 48 hours since last interaction**
- Each stat drops 50%
- Mood drops an additional 20%
- Example: Mind was 80 → drops to 40; Body was 70 → drops to 35; Soul was 90 → drops to 45
- Average: (40 + 35 + 45) / 3 = 40
- Mood: 40 - 20 = 20 (approaching neutral)

**Scenario 3: 72 hours since last interaction**
- Each stat drops 75%
- Mood drops an additional 30%
- Example: Mind was 80 → drops to 20; Body was 70 → drops to 17.5; Soul was 90 → drops to 22.5
- Average: (20 + 17.5 + 22.5) / 3 = 20
- Mood: 20 - 30 = -10 (negative state)

---

## VISUAL FEEDBACK SYSTEM

### Stat Circles (Mind, Body, Soul)
- **Greyed out:** 0-20% (very low)
- **Light grey:** 20-40% (low)
- **Yellow/neutral:** 40-60% (moderate)
- **Light green:** 60-80% (good)
- **Bright green:** 80-100% (excellent)

### Mood Bar
- **Bright green:** +50 to +100 (very positive, sunny exterior)
- **Light green:** +25 to +50 (positive, clear exterior)
- **Yellow/neutral:** -25 to +25 (neutral, partly cloudy exterior)
- **Light red:** -50 to -25 (negative, cloudy exterior)
- **Bright red:** -100 to -50 (very negative, rainy exterior with sad avatar)

### Avatar Expressions
- **Positive Mood (+25+):** Happy, smiling, energetic animations
- **Neutral Mood (-25 to +25):** Neutral, calm, peaceful animations
- **Negative Mood (-25-):** Sad, gloomy, lethargic animations

---

## MANIFESTATION ACTIONS: MIND/BODY/SOUL IMPACT

Each of the 60 manifestation placements has specific impacts on Mind, Body, and Soul stats.

### Impact Scale: -25 to +25

The impact values are based on astrological principles:

**Rising Signs** - Impact the avatar's immediate physical and mental presence:
- Aries: +15 Mind, +20 Body, +10 Soul
- Taurus: +5 Mind, +15 Body, +10 Soul
- Gemini: +20 Mind, +5 Body, +0 Soul
- Cancer: +0 Mind, +5 Body, +20 Soul
- Leo: +10 Mind, +15 Body, +15 Soul
- Virgo: +20 Mind, +10 Body, +5 Soul
- Libra: +15 Mind, +0 Body, +10 Soul
- Scorpio: +10 Mind, +10 Body, +20 Soul
- Sagittarius: +15 Mind, +15 Body, +15 Soul
- Capricorn: +10 Mind, +15 Body, +5 Soul
- Aquarius: +20 Mind, +5 Body, +5 Soul
- Pisces: +0 Mind, +0 Body, +25 Soul

**2nd House Rulers** - Impact resources, values, and self-worth:
- Saturn: -10 Mind, -5 Body, +10 Soul (discipline through restriction)
- Jupiter: +15 Mind, +10 Body, +10 Soul (expansion and abundance)
- Mars: +5 Mind, +15 Body, -5 Soul (action-oriented, material focus)
- Uranus: +10 Mind, +5 Body, +5 Soul (innovation and freedom)
- Neptune: -15 Mind, -10 Body, +20 Soul (idealism, spiritual values)
- Pluto: +0 Mind, +0 Body, +15 Soul (deep transformation)

**Jupiter Signs** - Impact expansion, growth, and wisdom:
- Aries: +15 Mind, +20 Body, +10 Soul
- Taurus: +5 Mind, +15 Body, +10 Soul
- Gemini: +20 Mind, +0 Body, +5 Soul
- Cancer: +10 Mind, +5 Body, +20 Soul
- Leo: +10 Mind, +15 Body, +15 Soul
- Virgo: +15 Mind, +10 Body, +5 Soul
- Libra: +15 Mind, +5 Body, +15 Soul
- Scorpio: +10 Mind, +10 Body, +20 Soul
- Sagittarius: +20 Mind, +15 Body, +15 Soul
- Capricorn: +10 Mind, +10 Body, +5 Soul
- Aquarius: +15 Mind, +5 Body, +10 Soul
- Pisces: +5 Mind, +5 Body, +25 Soul

**Jupiter Houses** - Impact where expansion manifests:
- 1st House: +20 Mind, +15 Body, +18 Soul (self-expansion)
- 2nd House: +10 Mind, +8 Body, +12 Soul (material abundance)
- 3rd House: +22 Mind, +5 Body, +15 Soul (communication expansion)
- 4th House: +15 Mind, +7 Body, +20 Soul (emotional foundation)
- 5th House: +18 Mind, +10 Body, +20 Soul (creative expression)
- 6th House: +15 Mind, +18 Body, +15 Soul (health and routines)
- 7th House: +12 Mind, +5 Body, +17 Soul (partnership growth)
- 8th House: +10 Mind, +7 Body, +19 Soul (deep transformation)
- 9th House: +20 Mind, +10 Body, +22 Soul (higher learning)
- 10th House: +17 Mind, +8 Body, +14 Soul (career expansion)
- 11th House: +15 Mind, +6 Body, +18 Soul (community connection)
- 12th House: +10 Mind, +5 Body, +25 Soul (spiritual connection)

**Venus Signs** - Impact values, desires, and attraction:
- Aries: +15 Mind, +20 Body, +5 Soul
- Taurus: +5 Mind, +20 Body, +10 Soul
- Gemini: +20 Mind, +5 Body, +5 Soul
- Cancer: +10 Mind, +15 Body, +20 Soul
- Leo: +15 Mind, +18 Body, +15 Soul
- Virgo: +8 Mind, +10 Body, +8 Soul
- Libra: +18 Mind, +12 Body, +15 Soul
- Scorpio: +12 Mind, +18 Body, +20 Soul
- Sagittarius: +15 Mind, +15 Body, +12 Soul
- Capricorn: +10 Mind, +10 Body, +10 Soul
- Aquarius: +18 Mind, +5 Body, +8 Soul
- Pisces: +5 Mind, +12 Body, +25 Soul

**Venus Houses** - Impact how values are expressed:
- 1st House: +10 Mind, +20 Body, +10 Soul (attractive presence)
- 2nd House: +5 Mind, +15 Body, +5 Soul (material comfort)
- 3rd House: +20 Mind, +5 Body, +0 Soul (communication)
- 4th House: +5 Mind, +10 Body, +15 Soul (home and family)
- 5th House: +10 Mind, +15 Body, +10 Soul (creative expression)
- 6th House: +10 Mind, +10 Body, +5 Soul (service and health)
- 7th House: +10 Mind, +5 Body, +10 Soul (partnership)
- 8th House: +5 Mind, +5 Body, +20 Soul (deep intimacy)
- 9th House: +15 Mind, +5 Body, +15 Soul (philosophical growth)
- 10th House: +10 Mind, +5 Body, +5 Soul (public image)
- 11th House: +15 Mind, +5 Body, +10 Soul (community values)
- 12th House: +0 Mind, +0 Body, +25 Soul (spiritual love)

---

## DAILY GAMEPLAY FLOW

### 1. **Room Loads Daily**
- Player enters hobby room (resets daily)
- Current stats are displayed (Mind, Body, Soul circles)
- Mood bar shows overall state
- Exterior view reflects mood (sunny if positive, rainy if negative)
- Avatar expression reflects mood

### 2. **Six Random Actions Generated**
- System randomly selects one action from each of the 6 placements:
  1. Rising Sign action
  2. 2nd House Ruler action
  3. Jupiter Sign action
  4. Jupiter House action
  5. Venus Sign action
  6. Venus House action

### 3. **Interactive Objects Become Clickable**
- Only the 6 interactive zones corresponding to today's actions become clickable
- Other zones remain visible but inactive
- Each zone displays a subtle glow or indicator showing it's clickable

### 4. **Player Clicks Object**
- Player clicks on an interactive object (laptop, journal, mirror, chair, etc.)
- Avatar performs the corresponding animation
- Action is executed

### 5. **Stat Updates**
- Mind, Body, Soul stats increase based on the placement's impact
- Energy is consumed (4, 6, 8, or 10 depending on action)
- Mood bar updates based on new stat average
- Circles fill/empty accordingly

### 6. **Feedback**
- Animation plays (1-2 seconds)
- Stats visibly update
- Positive feedback sound/visual effect
- Player can perform multiple actions until energy runs out or they leave the room

---

## ENERGY SYSTEM

Energy is consumed when actions are performed:

- **2 Energy:** Minimal effort actions (rare)
- **4 Energy:** Light actions (reflection, gratitude, cozy rituals)
- **6 Energy:** Moderate actions (organizing, listening, planning)
- **8 Energy:** Heavy actions (planning, networking, deep work, financial planning)
- **10 Energy:** Very heavy actions (rare, only for the most demanding manifestations)

Energy regenerates over time (specific regeneration rate TBD).

---

## TAMAGOTCHI MECHANIC

The core appeal of Star Life is the **Tamagotchi-like check-in requirement**:

- Stats decay daily if the avatar is left unattended
- Mood becomes negative if stats drop too low
- Avatar becomes sad/gloomy if neglected
- Player must check in regularly to keep avatar in positive state
- The more engaged the player is, the happier and healthier their avatar becomes
- This creates a habit-forming, rewarding gameplay loop

---

## NEXT STEPS

- Define the other action categories (Eating, Sleeping, Hobbies, Outdoor Activities) using the same framework
- Each category will have its own set of interactive objects in different rooms
- Each category will follow the same 60-placement mapping system
- Each category will have its own unique Mind/Body/Soul impact logic



---

# PART 3: KITCHEN ROOM DESIGN
## Complete Kitchen Specifications for All 6 Human Design Environments

### Kitchen Layout Overview

The kitchen is accessed by moving **right from the hobby room**. The background continues seamlessly, with the kitchen appearing further to the right in the scene. All kitchen elements maintain the aesthetic consistency established in the hobby room for that environment.

**Kitchen Components (Standard for all environments):**
1. Stovetop (left-center)
2. Fridge (left side)
3. Snack Cupboard (upper left)
4. Microwave (center-left)
5. Sink (center-right)
6. Dining Table with Seating (right side)
7. Snack Jars (counter, center)
8. Fruit Bowl (counter, right-center)
9. Countertop (for custom elements)

---

## KITCHEN DESIGN: CAVES ENVIRONMENT

### Overall Aesthetic
**Vibe:** Intimate, cozy, protected, warm cocoon
**Color Palette:** Jewel tones (deep emerald, sapphire, amethyst), warm metals (copper, bronze), candlelight
**Lighting:** Warm amber (2700K), intimate pools of light, shadows

### Exterior View (Through Kitchen Window)
- **Scene:** Forest at twilight, with warm firelight glow
- **Details:** Tall trees, distant campfire, stars beginning to appear, misty atmosphere
- **Mood:** Safe, protected, enclosed by nature
- **Lighting:** Golden hour transitioning to dusk

### Kitchen Elements

**Stovetop:**
- Material: Vintage cast iron or copper
- Style: Ornate, heirloom-quality
- Backsplash: Deep jewel-tone tiles with metallic accents
- Lighting: Warm glow from burners, candlelight nearby

**Fridge:**
- Material: Vintage or antique-style with copper handles
- Color: Deep forest green or burgundy
- Interior: Warm lighting, cozy organization
- Details: Handwritten recipe cards on door

**Snack Cupboard:**
- Material: Dark wood with ornate handles
- Style: Vintage apothecary or antique cabinet
- Interior: Warm interior lighting, organized jars
- Details: Brass hinges, decorative knobs

**Microwave:**
- Style: Vintage or hidden (integrated into cabinetry)
- Color: Copper or bronze accents
- Placement: Tucked into corner for coziness

**Sink:**
- Material: Copper or vintage porcelain
- Style: Deep, ornate basin
- Faucet: Vintage brass or copper
- Backsplash: Jewel-tone tiles with metallic grout

**Dining Table:**
- Material: Dark, heavy wood (oak, walnut)
- Style: Intimate, small table for 2-4
- Seating: Upholstered chairs with jewel-tone fabric
- Lighting: Candlelit, warm overhead lamp
- Details: Cozy nook feeling, tucked into corner

**Snack Jars:**
- Material: Vintage glass or ceramic
- Style: Ornate, decorative
- Colors: Jewel tones, metallic accents
- Placement: Clustered on counter for coziness

**Fruit Bowl:**
- Material: Ceramic or metal
- Style: Ornate, vintage
- Color: Deep jewel tone with metallic accents
- Placement: Accessible but cozy

**Countertop:**
- Material: Dark stone or wood
- Style: Worn, vintage, well-loved
- Accessories: Candles, small plants, vintage utensils
- Custom Element Placement: Tucked into a cozy corner nook

**Overall Lighting:**
- Primary: Warm candlelight (2700K)
- Secondary: Soft overhead lamps with warm bulbs
- Accents: Metallic reflections from copper/bronze
- Mood: Intimate, safe, enclosed

**Fabrics & Textures:**
- Curtains: Heavy velvet in jewel tones, drawn partially closed
- Rugs: Plush, warm-colored area rug
- Textiles: Soft linens, cozy blankets draped over chairs
- Overall Feel: Tactile, inviting, protective

---

## KITCHEN DESIGN: MARKETS ENVIRONMENT

### Overall Aesthetic
**Vibe:** Dynamic, vibrant, stimulating, energetic exchange
**Color Palette:** Bright neutrals (cream, beige, white), vibrant accents (terracotta, teal, coral), natural wood
**Lighting:** Bright, clear (5000K), multiple light sources, energetic

### Exterior View (Through Kitchen Window)
- **Scene:** Bustling city street or marketplace
- **Details:** People moving, colorful stalls, activity, movement
- **Mood:** Alive, stimulating, full of options
- **Lighting:** Bright daylight, energetic

### Kitchen Elements

**Stovetop:**
- Material: Stainless steel or modern ceramic
- Style: Contemporary, multi-burner
- Backsplash: Bright white or cream tiles with colorful accents
- Lighting: Bright overhead lights, energetic

**Fridge:**
- Material: Stainless steel or white
- Color: Bright white or metallic
- Interior: Bright interior lighting, organized compartments
- Details: Lots of visible items, organized but busy

**Snack Cupboard:**
- Material: Light wood or white cabinetry
- Style: Modern, open shelving (partially)
- Interior: Bright lighting, visible variety
- Details: Multiple options visible, organized chaos

**Microwave:**
- Style: Modern, visible
- Color: Stainless steel or white
- Placement: Accessible, visible on counter

**Sink:**
- Material: Stainless steel or white ceramic
- Style: Modern, functional
- Faucet: Contemporary chrome or stainless
- Backsplash: White or cream with colorful tile accents

**Dining Table:**
- Material: Light wood or white
- Style: Modern, open, flexible
- Seating: Multiple chairs, open configuration
- Lighting: Bright overhead lights
- Details: Open, accessible, stimulating

**Snack Jars:**
- Material: Clear glass or modern ceramic
- Style: Contemporary, minimalist
- Colors: Bright, varied colors visible
- Placement: Open shelving, highly visible

**Fruit Bowl:**
- Material: Modern ceramic or metal
- Style: Contemporary, sleek
- Color: Bright white or natural wood
- Placement: Counter, visible and accessible

**Countertop:**
- Material: Light stone, white, or natural wood
- Style: Clean, modern, organized
- Accessories: Bright utensils, visible variety
- Custom Element Placement: Open counter space, visible

**Overall Lighting:**
- Primary: Bright overhead lights (5000K)
- Secondary: Natural daylight from windows
- Accents: Stainless steel reflections
- Mood: Energetic, stimulating, clear

**Fabrics & Textures:**
- Curtains: Light, sheer, or open (minimal)
- Rugs: Minimal, light-colored
- Textiles: Modern, minimal
- Overall Feel: Stimulating, open, accessible

---

## KITCHEN DESIGN: KITCHENS ENVIRONMENT

### Overall Aesthetic
**Vibe:** Active, creative, transformative, communal gathering
**Color Palette:** Warm earth tones (terracotta, ochre, cream), emerald green, natural wood
**Lighting:** Warm-bright (3500K), focused task lighting, creative energy

### Exterior View (Through Kitchen Window)
- **Scene:** Botanical garden or lush natural landscape
- **Details:** Growing plants, flowers, natural abundance, life
- **Mood:** Fertile, creative, transformative
- **Lighting:** Golden natural light, warm and inviting

### Kitchen Elements

**Stovetop:**
- Material: Natural wood surround with modern stove
- Style: Blend of rustic and functional
- Backsplash: Terracotta or earth-tone tiles with botanical patterns
- Lighting: Warm task lighting, creative energy

**Fridge:**
- Material: Natural wood or cream with botanical accents
- Color: Cream or soft green
- Interior: Warm lighting, organized ingredients
- Details: Fresh produce visible, abundant

**Snack Cupboard:**
- Material: Natural wood with glass doors (partially open)
- Style: Rustic-modern blend
- Interior: Warm lighting, visible ingredients
- Details: Organized chaos, creative arrangement

**Microwave:**
- Style: Integrated into wooden cabinetry
- Color: Natural wood or cream
- Placement: Accessible, part of workflow

**Sink:**
- Material: Natural stone or ceramic
- Style: Rustic-modern blend
- Faucet: Brass or natural metal
- Backsplash: Botanical tile patterns, earth tones

**Dining Table:**
- Material: Natural wood, substantial
- Style: Rustic-modern, communal
- Seating: Multiple chairs, gathering space
- Lighting: Warm overhead lights, creative
- Details: Central gathering place, creative energy

**Snack Jars:**
- Material: Glass or ceramic with natural materials
- Style: Rustic-modern, artisanal
- Colors: Earth tones, natural
- Placement: Open shelving, visible ingredients

**Fruit Bowl:**
- Material: Ceramic or natural wood
- Style: Artisanal, handmade
- Color: Earth tones, botanical patterns
- Placement: Counter, abundant display

**Countertop:**
- Material: Natural wood or stone
- Style: Lived-in, creative workspace
- Accessories: Herbs, plants, creative tools
- Custom Element Placement: Central counter, visible and active

**Overall Lighting:**
- Primary: Warm-bright task lighting (3500K)
- Secondary: Natural light from windows
- Accents: Warm reflections from natural materials
- Mood: Creative, active, transformative

**Fabrics & Textures:**
- Curtains: Natural linen, partially open
- Rugs: Natural fiber (jute, sisal)
- Textiles: Linen, cotton, natural materials
- Overall Feel: Creative, active, communal

---

## KITCHEN DESIGN: MOUNTAINS ENVIRONMENT

### Overall Aesthetic
**Vibe:** Spacious, elevated, clear perspective, expansive
**Color Palette:** Cool neutrals (white, grey, silver), cool blues, natural stone
**Lighting:** Bright, clear (5500K), natural daylight, expansive

### Exterior View (Through Kitchen Window)
- **Scene:** Mountain peaks, vast landscape, clear sky
- **Details:** Snow-capped peaks, expansive vista, clear horizon, elevation
- **Mood:** Spacious, clear, elevated perspective
- **Lighting:** Bright natural daylight, crisp and clear

### Kitchen Elements

**Stovetop:**
- Material: Stainless steel with stone surround
- Style: Modern, minimalist, elevated
- Backsplash: Light grey or white stone tiles
- Lighting: Bright, clear overhead lights

**Fridge:**
- Material: Stainless steel or white
- Color: Bright white or silver
- Interior: Bright interior lighting, clear organization
- Details: Minimalist, organized, spacious

**Snack Cupboard:**
- Material: Light wood or white cabinetry
- Style: Modern, minimalist
- Interior: Bright lighting, clear visibility
- Details: Organized, spacious, uncluttered

**Microwave:**
- Style: Modern, minimalist
- Color: Stainless steel or white
- Placement: Integrated, minimal visual impact

**Sink:**
- Material: Stainless steel or light stone
- Style: Modern, minimalist
- Faucet: Chrome or stainless, sleek
- Backsplash: Light grey or white stone

**Dining Table:**
- Material: Light wood or white
- Style: Modern, minimalist, spacious
- Seating: Simple chairs, open configuration
- Lighting: Bright overhead lights, clear
- Details: Spacious, uncluttered, elevated feeling

**Snack Jars:**
- Material: Clear glass or white ceramic
- Style: Modern, minimalist
- Colors: Clear or white, minimal visual clutter
- Placement: Open shelving, organized and clear

**Fruit Bowl:**
- Material: White ceramic or light stone
- Style: Modern, minimalist
- Color: White or light grey
- Placement: Counter, clean and spacious

**Countertop:**
- Material: Light stone or white
- Style: Clean, minimalist, spacious
- Accessories: Minimal, functional
- Custom Element Placement: Open counter space, clear and visible

**Overall Lighting:**
- Primary: Bright, clear overhead lights (5500K)
- Secondary: Abundant natural daylight
- Accents: Minimal reflections, clean lines
- Mood: Spacious, clear, elevated

**Fabrics & Textures:**
- Curtains: Minimal, sheer white, or open
- Rugs: Minimal or none, light colors
- Textiles: Minimal, clean lines
- Overall Feel: Spacious, clear, expansive

---

## KITCHEN DESIGN: VALLEYS ENVIRONMENT

### Overall Aesthetic
**Vibe:** Connected, grounded, intimate, communal
**Color Palette:** Soft neutrals (cream, beige, taupe), warm golds, natural earth tones
**Lighting:** Warm-soft (3000K), intimate pools of light, connected

### Exterior View (Through Kitchen Window)
- **Scene:** Valley with river or stream, rolling hills
- **Details:** Water flowing, lush vegetation, connected landscape, grounded
- **Mood:** Connected, grounded, peaceful, communal
- **Lighting:** Golden hour, warm and inviting

### Kitchen Elements

**Stovetop:**
- Material: Natural materials with warm metal accents
- Style: Rustic-warm, communal
- Backsplash: Warm earth-tone tiles, possibly with river/water patterns
- Lighting: Warm task lighting, intimate

**Fridge:**
- Material: Warm wood or cream with gold accents
- Color: Cream or warm beige
- Interior: Warm lighting, organized abundance
- Details: Accessible, communal, grounded

**Snack Cupboard:**
- Material: Warm wood with open shelving
- Style: Rustic-warm, accessible
- Interior: Warm lighting, visible organization
- Details: Communal, accessible, grounded

**Microwave:**
- Style: Integrated into warm wood cabinetry
- Color: Warm wood or cream
- Placement: Accessible, part of communal workflow

**Sink:**
- Material: Warm ceramic or stone
- Style: Rustic-warm, communal
- Faucet: Brass or warm metal
- Backsplash: Warm earth-tone tiles, water-inspired patterns

**Dining Table:**
- Material: Warm wood, substantial
- Style: Rustic-warm, communal gathering
- Seating: Multiple chairs, intimate grouping
- Lighting: Warm overhead lights, intimate
- Details: Central gathering place, connected feeling

**Snack Jars:**
- Material: Warm glass or ceramic
- Style: Rustic-warm, artisanal
- Colors: Warm earth tones, gold accents
- Placement: Open shelving, accessible and communal

**Fruit Bowl:**
- Material: Warm ceramic or wood
- Style: Rustic-warm, artisanal
- Color: Warm earth tones, gold accents
- Placement: Counter, abundant and accessible

**Countertop:**
- Material: Warm stone or wood
- Style: Lived-in, warm, communal workspace
- Accessories: Warm utensils, communal items
- Custom Element Placement: Central counter, accessible and communal

**Overall Lighting:**
- Primary: Warm-soft task lighting (3000K)
- Secondary: Warm natural light from windows
- Accents: Gold reflections, warm glow
- Mood: Connected, intimate, communal

**Fabrics & Textures:**
- Curtains: Warm linen or cotton, partially open
- Rugs: Warm-colored natural fiber
- Textiles: Warm linen, cotton, soft materials
- Overall Feel: Connected, warm, communal

---

## KITCHEN DESIGN: SHORES ENVIRONMENT

### Overall Aesthetic
**Vibe:** Transitional, balanced, sophisticated, culturally mixed
**Color Palette:** Cool greys, ocean blues, rose gold, natural wood, white
**Lighting:** Balanced (4000K), mixed natural and warm, sophisticated

### Exterior View (Through Kitchen Window)
- **Scene:** Where city meets ocean, beach or harbor view
- **Details:** Water and urban elements, balanced landscape, cultural blend
- **Mood:** Transitional, balanced, sophisticated, liminal
- **Lighting:** Golden hour with ocean light, balanced and beautiful

### Kitchen Elements

**Stovetop:**
- Material: Stainless steel with stone surround
- Style: Modern-sophisticated, balanced
- Backsplash: Light grey or white tiles with ocean-inspired accents
- Lighting: Balanced task lighting, sophisticated

**Fridge:**
- Material: Stainless steel or white with rose gold accents
- Color: White or soft grey with rose gold details
- Interior: Balanced lighting, organized elegance
- Details: Sophisticated, accessible, balanced

**Snack Cupboard:**
- Material: Light wood or white cabinetry with rose gold handles
- Style: Modern-sophisticated, balanced
- Interior: Balanced lighting, elegant organization
- Details: Accessible, sophisticated, culturally interesting

**Microwave:**
- Style: Modern, sophisticated
- Color: Stainless steel or white with rose gold accents
- Placement: Integrated, elegant

**Sink:**
- Material: Stainless steel or light stone
- Style: Modern-sophisticated, balanced
- Faucet: Rose gold or mixed metals
- Backsplash: Light grey or white with ocean-inspired patterns

**Dining Table:**
- Material: Light wood or white with rose gold accents
- Style: Modern-sophisticated, balanced
- Seating: Simple elegant chairs, open configuration
- Lighting: Balanced overhead lights, sophisticated
- Details: Transitional space, culturally interesting, balanced

**Snack Jars:**
- Material: Clear glass or white ceramic with rose gold accents
- Style: Modern-sophisticated, artisanal
- Colors: Clear or white with rose gold details
- Placement: Open shelving, elegant and accessible

**Fruit Bowl:**
- Material: White ceramic or light stone with rose gold accents
- Style: Modern-sophisticated, balanced
- Color: White or light grey with rose gold details
- Placement: Counter, elegant and accessible

**Countertop:**
- Material: Light stone or white
- Style: Modern-sophisticated, balanced
- Accessories: Rose gold utensils, culturally interesting items
- Custom Element Placement: Open counter space, elegant and accessible

**Overall Lighting:**
- Primary: Balanced task lighting (4000K)
- Secondary: Mixed natural and warm light
- Accents: Rose gold reflections, sophisticated glow
- Mood: Balanced, transitional, sophisticated

**Fabrics & Textures:**
- Curtains: Sheer white or light grey, partially open
- Rugs: Light natural fiber or minimal
- Textiles: Linen, cotton, sophisticated materials
- Overall Feel: Balanced, transitional, culturally mixed

---

## KITCHEN TRANSITIONS & MOOD EFFECTS

### Mood-Based Kitchen Changes

**When Mood is Rahu (Positive, +25+):**
- Lighting becomes brighter and warmer
- Colors become more saturated and vibrant
- Windows show brighter, clearer exterior views
- Particles (steam, sparkles) move upward and outward
- Avatar movements are more energetic
- Appliances glow with warmth and energy

**When Mood is Balanced (-25 to +25):**
- Lighting is neutral and balanced
- Colors are natural and calm
- Windows show peaceful, balanced exterior views
- Particles move gently and naturally
- Avatar movements are calm and centered
- Appliances have soft, neutral glow

**When Mood is Ketu (Negative, -25-):**
- Lighting becomes softer and cooler
- Colors become muted and desaturated
- Windows show dimmer, quieter exterior views
- Particles move slowly or downward
- Avatar movements are slower and more introspective
- Appliances have soft, cool glow
- Possible rain or mist visible through windows

---

**Document Version Control:**
- v1.0 - Initial design guide with hobby room and gameplay mechanics
- v1.1 - Added Rahu/Ketu mood system and animation philosophy
- v1.2 - Added comprehensive kitchen room design for all 6 Human Design environments



---

# PART 4: BEDROOM ROOM DESIGN & STATE-BASED MECHANICS

## Bedroom Overview

The bedroom is the rightmost room in the house and operates on a unique **state-based action generation system**. Unlike the hobby room and kitchen which generate 6 random actions daily, the bedroom generates actions based on the avatar's current sleep state (AWAKE or ASLEEP).

---

## STATE-BASED ACTION GENERATION

### Awake/Asleep Cycling System

**When Avatar is AWAKE:**
- 5 random AWAKE actions (daytime bedroom activities)
- 1 random SLEEP action (trigger to fall asleep)
- Actions randomized so trigger is not always in same position

**When Avatar is ASLEEP:**
- 5 random SLEEP actions (dream/rest activities)
- 1 random WAKE action (trigger to wake up)
- Actions randomized so trigger is not always in same position

### State Transitions

- Completing a SLEEP action → Avatar state changes to ASLEEP
- Completing a WAKE action → Avatar state changes to AWAKE
- Next time bedroom loads, actions regenerate based on new state

### Why This Design

This creates a natural sleep/wake cycle that mirrors real life:
- Players check in during the day (AWAKE state) with mostly daytime activities
- They can choose to go to sleep (SLEEP action)
- When they return later, they get sleep/dream activities
- They can choose to wake up (WAKE action)
- Creates multiple check-in opportunities throughout the day

---

## BEDROOM DESIGN SPECIFICATIONS

### Bedroom Layout (Consistent Across All Environments)

The bedroom is a dorm-style single room with these fixed elements:
- **Bed** - Primary focal point, bed-based animations
- **Mirror with sink** - Hygiene and appearance-focused
- **Closet** - Clothing and organization
- **Dressing table** - Personal items and accessories
- **Nightstand** - Books, items, organization level varies by chart
- **Window** - Shows exterior view that continues from kitchen

### Neatness Score System

Room organization (clutter level) is determined by **Neatness Score** which is affected by placements:

**Neatness Score Impacts:**
- Virgo placements: +10 to +15 (very organized)
- Saturn/Capricorn placements: +5 to +10 (disciplined)
- Cancer/Taurus placements: +5 (comfort-focused organization)
- Gemini/Aquarius placements: -5 to -10 (scattered, creative chaos)
- Pisces/Neptune placements: -10 to -15 (dreamy disorganization)

**Visual Manifestations:**
- **High neatness (+15+):** Everything organized, minimal clutter, precise arrangement
- **Moderate neatness (+5 to +15):** Organized but lived-in, some items on surfaces
- **Neutral (0 to +5):** Balanced, some clutter, comfortable
- **Low neatness (-5 to 0):** Visible clutter, items scattered, cozy chaos
- **Very low (-15+):** Significant clutter, items everywhere, dreamy disarray

---

## BEDROOM DESIGN: [Each Environment]

[Bedroom design specifications for each of the 6 Human Design environments will be added here, following the same structure as kitchen designs]

---

## ANIMATION CONSIDERATIONS FOR BEDROOM

### Animation Types by Activity Type

**AWAKE Actions:**
- Varied animations (standing, sitting, arranging, washing, dressing, reaching)
- Show daytime energy and activity
- Examples: organizing closet, brushing teeth, laying out outfit

**SLEEP Actions:**
- Primarily bed-based (lying_down animations)
- Show wind-down and rest
- Examples: drift into dreams, sink into sheets, prepare for sleep

**WAKE Actions:**
- Transition from bed to standing/moving
- Show morning energy and activation
- Examples: jolt awake, stretch and rise, open eyes to new day

