 # Star Life Visual Prototype - Project Status
 
 ## CRITICAL SPECIFICATIONS (DO NOT FORGET)
 
 ### Image Dimensions & Layout
 - **Background images:** 5760×1080px (NOT 1920×1080px)
 - **3 rooms per image:** Hobby (0-1920px), Kitchen (1920-3840px), Bedroom (3840-5760px)
 - **Layout grid:** 20 columns (~1000px each), 11 rows (~100px each)
 - **Furniture placement:** MUST follow STAR_LIFE_COMPLETE-LayoutGrid.csv exactly
 
 ### Furniture Positions (From Layout Grid)
 **HOBBY ROOM:** Window, Chair, Coffee Table, Desk, Mirror, Pillar
 **KITCHEN:** Window, Cupboard, Stove, Oven, Sink, Fridge, Chair, Dining Table, Pillar
 **BEDROOM:** Window, Dressing Table, Chair, Side Table, Bed, Dresser, Pillar
 
 ### Art Style & Colors
 - **Style:** Van Gogh post-impressionist oil painting
 - **Caves:** Jewel tones (emerald, sapphire, amethyst), warm metals, 2700K amber
 - **Markets:** Bright neutrals, vibrant accents (coral, teal, yellow), 5000K
 - **Kitchens:** Warm earth tones (terracotta, ochre, sage), emerald, 3500K
 - **Mountains:** Cool neutrals (white, grey, silver), cool blues, 5500K
 - **Valleys:** Soft neutrals (cream, beige, taupe), warm gold, 3000K
 - **Shores:** Cool greys, ocean blues, rose gold, 4000K
 
 ### Image Generation Status
 **Current Generation:**
 - Caves Daytime: /manus-storage/CAVES_DAY_57888804.png (5760×1080px, using exact layout grid)
 
 **FINAL CORRECT SPEC:**
 - ONE image per environment per time of day
 - 5760×1080px total
 - Hobby room: pixels 0-1920
 - Kitchen room: pixels 1920-3840
 - Bedroom room: pixels 3840-5760
 - Each room is exactly 1920px wide × 1080px tall
 
 ### Next Steps
 1. **WAIT FOR CAVES DAYTIME** to render (/manus-storage/CAVES_DAY_57888804.png)
 2. Once approved: Generate Caves NIGHTTIME (same layout grid, night lighting)
 3. Once Caves approved: Generate other 5 environments DAYTIME (Markets, Kitchens, Mountains, Valleys, Shores)
 4. Generate all 6 NIGHTTIME versions
 5. **TOTAL: 12 images** (6 environments × 2 times of day)
 
 ### CRITICAL - DO NOT FORGET AGAIN
 - **EACH ROOM IS 1920px WIDE** (not 640px, not 1080px, EXACTLY 1920px)
 - **USE THE LAYOUT GRID** from STAR_LIFE_COMPLETE-LayoutGrid.csv
 - **VAN GOGH STYLE** - always include in prompt
 - **PIXEL-LOCK FURNITURE** - same positions across all 12 images
 - **NO 3 ROOMS IN ONE 1920px** - 3 rooms need 5760px total (3 × 1920px)
 
 ### RULES TO FOLLOW
 - **READ ALL DOCUMENTATION FIRST** before any task
 - **FOLLOW LAYOUT GRID EXACTLY** - no deviations
 - **PIXEL-LOCK FURNITURE** - same positions across all 12 images
 - **VAN GOGH STYLE ALWAYS** - never remove from prompt
 - **NO MORE CLARIFYING QUESTIONS** - just build
 - **ONE IMAGE AT A TIME** - test and approve before batch generating
 
 ### LAYOUT GRID FURNITURE PLACEMENT (FROM CSV)
 **HOBBY ROOM (0-1920px):**
 - Window (top-left)
 - Chair
 - Coffee Table
 - Desk + Desk Chair (center)
 - Mirror (right)
 - Pillar (right edge)
 
 **KITCHEN ROOM (1920-3840px):**
 - Window (top-left)
 - Cupboard (left)
 - Stove
 - Oven
 - Sink
 - Fridge (center-right)
 - Chair
 - Dining Table (right)
 - Pillar (right edge)
 
 **BEDROOM ROOM (3840-5760px):**
 - Window (top-left)
 - Dressing Table (center-left)
 - Chair
 - Side Table
 - Bed (center-right)
 - Dresser (right)
 - Pillar (right edge)
