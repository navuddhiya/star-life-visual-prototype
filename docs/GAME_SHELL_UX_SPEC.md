# Star Life — Game-Shell UI/UX Specification

**Status:** Draft for Phase 1 web implementation
**Reference use:** The provided Kim Kardashian: Hollywood screenshots establish the desired *interaction hierarchy* for a landscape mobile-game shell. Star Life must use original visual assets, copy, scene art, and product mechanics.

## 1. Design intent

Star Life should feel immediately legible as a landscape mobile game while remaining calm, intimate, and self-care centered. The player should perceive the room first, resources second, and explanatory text only when they choose an action. Chrome is compact and reliable; the scene is expressive; nothing implies levels, competition, fans, premium currency, or status.

> **Principle:** Borrow the speed and spatial clarity of the reference’s HUD, scene hotspots, and bottom dock—never its branded characters, icons, copy, assets, or reward economy.

## 2. Full-screen composition

The playable scene uses a 16:9 landscape canvas. At the 1920×1080 design reference size, each room is a full 1920×1080 scene. The HUD overlays the canvas; it never reduces a room to a letterboxed strip or exposes a full three-room panorama in one viewport.

| Zone | Position | Job | Rules |
|---|---|---|---|
| **Resource rail** | Top edge, 48–64 design px high | Energy, next recharge, current wellbeing overview, small utility controls | Solid chrome; readable at 720px-high screens; visually stable through room changes. |
| **Scene** | Full canvas behind chrome | Avatar, selected room art, transparent window aperture, active station hotspots | One room only; station geometry stays fixed for all six vibes. |
| **Room navigator** | Mid-left and mid-right scene edges | Previous/next room | Simple outlined chevrons; hidden or disabled at boundaries when appropriate. |
| **Mood rail** | Bottom center | Ketu ↔ Rahu alignment | Ketu glyph **☋** on the left; Rahu glyph **☊** on the right; bar stays visible. |
| **Context dock** | Bottom edge | Room indicator, active-action count, contextual utility controls | Small enough to preserve station visibility; not a navigation-dashboard replacement. |
| **Action card** | Bottom sheet or anchored station popover | Action title, cost, “Why this today?”, perform action | Opens after tapping a hotspot; never permanently fills the scene. |

## 3. Resource rail

The top rail replaces the reference’s level/currency bar with Star Life’s own values. It must be matte and solid—not ombré or glossy—and should use a dark neutral frame with the active environment’s accent on selected indicators.

| Rail item | Contents | Interaction behavior |
|---|---|---|
| **Star Life mark** | Small original symbol only; no generic app wordmark in the playable rail | Opens a compact pause/settings panel. |
| **Energy capsule** | Lightning/energy mark, current value such as `8 / 11`, progress fill, `+1 in 01:24:15` countdown | Tap opens an explanation of regeneration and a timestamp for the next point. |
| **Wellbeing donuts** | Mind with brain, Body with muscle arm, Soul with heart; centered numeric value with the icon as a faint background watermark | Read-only in scene; tap opens a concise explanation/history panel. |
| **Time control** | Optional day/night indication and accessible toggle for prototyping | Does not imply the room is outdoors; it changes window darkness and interior lighting. |

## 4. Station hotspots

Hotspots follow the reference’s scene-button language but are designed for Star Life’s furniture stations.

| Property | Required treatment |
|---|---|
| Shape | Solid environment-accent outer ring, dark separator, white inner disc. |
| Content | No text and no decorative action icon in the circle. A small directional cue may sit on the lower edge when needed. |
| Position | Centered over the exact station’s canonical bounding box; never merely “near” the station. |
| State | Inactive stations have no circle. Available stations use a subtle pulse; completed stations become quiet outline markers. |
| Input | Tap/click and keyboard focus both open the action card. A pointer hover can preview, but it must not be required. |
| Accessibility | Minimum 44×44 CSS px hit area, explicit station/action label, focus ring distinct from the visual ring. |

## 5. Action card behavior

An action card is a short decision surface, not a dialogue tree. It presents an action title in three to four words, its energy cost, its chart placement, its `Why` copy, and one clear primary control. If several actions are assigned to the same station, the first card lists those actions without stacking hotspots.

| State | Player sees | Result |
|---|---|---|
| Available | Title, energy cost, reason, perform control | Player can execute after energy validation. |
| Insufficient energy | Title, cost, next energy countdown | No stat or event change occurs. |
| Completing | Mapped one-to-two-second environmental feedback | Event submits; rail and mood update once. |
| Completed | Quiet confirmation on the station/card | Re-entry exposes completion context without re-spending energy. |

## 6. Visual token system

The chrome geometry does not change by environment; its accents do. All colors below are **solid token values**, not gradients. Final hex/OKLCH values are supplied by the environment-art pass, but semantic roles must remain stable.

| Vibe | Chrome accent | Scene lighting | Material direction |
|---|---|---|---|
| **Caves** | Emerald with antique gold edge | Amber 2700K | Dark wood, copper, jewel tone textiles |
| **Markets** | Teal with coral edge | Clear 5000K | Cream/light wood, energetic accents |
| **Kitchens** | Terracotta with sage edge | Warm-bright 3500K | Natural wood, ochre, botanical accents |
| **Mountains** | Cool blue with silver edge | Clear 5500K | White, stone, airy surfaces |
| **Valleys** | Warm gold with taupe edge | Warm-soft 3000K | Beige, soft wood, grounded textures |
| **Shores** | Ocean blue with rose-gold edge | Balanced 4000K | Cool grey, white, mixed surfaces |

## 7. Type, depth, and motion

The shell uses a compact, high-legibility game typography pairing: **Barlow Condensed** for resource labels and short action headings; **Nunito Sans** for explanatory content and accessible controls. The interface uses controlled outlines, a one-step shadow, and small highlights for touch affordance. It avoids purple/cyan gradients, glassmorphism, excessive pill shapes, and oversized cartoon buttons.

Motion serves feedback, not reward spectacle. Hotspots may breathe within a 1–2% scale range; rail values roll or flash once on a valid update; action cards enter within 180–240 ms; mood lighting transitions within 1–2 seconds. Reduced-motion mode replaces loops and particles with static brightness/saturation changes.

## 8. Day/night and mood rendering order

The renderer applies layers in a fixed order: selected room art, supplied exterior/background behind windows, day/night lighting overlay, Rahu/Ketu weather/mood overlay, avatar, active stations/hotspots, then HUD. This preserves furniture geometry and makes the room visibly indoor: day is window-led natural light; night darkens the view outside and emphasizes the environment-specific interior lamps.

## 9. Room navigation

Hobby → Kitchen → Bedroom forms the primary room flow. The arrows change the active scene component or the correctly cropped 1920px panorama segment; they must never show the full 5760px panorama in a single game viewport. The current room is announced to screen readers and reflected in the contextual dock. State and resource rail persist through every room transition.

## 10. Review checklist

Before a game-shell build is accepted, it must show one room at a time at landscape scale, retain visible energy and Rahu/Ketu state, place every active hotspot on the intended furniture, display the correct environment palette, remain readable over day and night scenes, and preserve full touch/keyboard access.
