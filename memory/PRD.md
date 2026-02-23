# Prism — Product Requirements Document

## Problem Statement

Prism is a relationship intelligence platform. It takes birth data, runs it through a deterministic Vedic astrology engine, and outputs behavioral profiles, compatibility mechanics, friction patterns, alignment scores, and communication guidance. Not a swipe app. A relationship operating system.

## Architecture

- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Motor (async MongoDB) + pyswisseph
- **Database**: MongoDB
- **Auth**: Emergent-managed Google OAuth + email/password
- **Encryption**: AES-256 Fernet for birth data at rest
- **Computation**: Fully deterministic. No AI/ML.

## Computation Engine — V2

### Per-User Computation
1. **Chart** — D1 (Rasi) + D9 (Navamsa) via Swiss Ephemeris, Sidereal/Lahiri
2. **9 Planetary Forces** — House weight × dignity × aspects × combustion × D9 modifier → normalized 0-100
3. **Structural Signature** — Element vector (fire/earth/air/water), modality vector (cardinal/fixed/mutable), axis delta (Sun-Moon), internal tension (Mars-Saturn)
4. **3 Behavioral Pillars** — Closeness (Venus+Moon), Friendship (Mercury+Moon), Build (Sun+Saturn)

### Per-Pair Computation
5. **9 Compatibility Indices**:
   - Attraction (#E10600) — Venus↔Mars cross + Moon alignment
   - Friction (#FF5A00) — Weighted Σ|Δplanet| across all 9
   - Stability (#FFD400) — Saturn alignment + Similarity
   - Reconnection (#7ED321) — Moon + Mercury + Jupiter alignment
   - Similarity (#00A651) — Pearson correlation of force vectors
   - Balance (#00C2D1) — Total force asymmetry
   - Alignment (#2E5BFF) — Sun + Jupiter + Saturn + Ketu concordance
   - Charge (#6A00FF) — Mars↔Mars amplification + Venus↔Mars + Rahu↔Venus + element charge from structural signature
   - Resilience (#E10098) — Saturn depth + Moon depth + (100-Friction) + Ketu alignment. Zero overlap with Stability.

6. **13 Match Type Classification** — Threshold-based, all 9 indices used including Charge + Resilience
7. **Deeper Patterns** — Attachment (4 types), Conflict Loop (8 types), Power Dynamic, Honest Truth
8. **Emotional Weather** — Plutchik 8 emotions, 16-vibe taxonomy

### Overlap Audit (V2)
- No HIGH overlaps
- 3 MODERATE: Friction↔Resilience (intentional inverse), Stability↔Alignment (Saturn, different purpose), Reconnection↔Alignment (Jupiter, different purpose)
- All 9 indices produce meaningfully different information

## Features Implemented

### Phase 1-3 — Core + Identity
- Full computation engine, auth, onboarding, dashboard, discover, match detail
- Connections, circles, messaging, settings
- Archetype deck, natal chart, emotional weather, profile claiming
- 13 master-triangle archetype symbols

### Phase 4 — Safety
- Birth data encryption (AES-256), block functionality, notification system
- Circle threads (polls/tasks), daily match generation
- Public/private profile separation (connected = full, others = preview + teaser)

### Phase 5 — Interactive Intelligence
- Three-Lens Dial (triangular prism selector)
- Synastry chart overlay
- Deeper pattern story-driven reader (engine mode: polarity axes, loop flow diagrams, mechanics rows, stress toggle)
- Report page redesign (hero truth, progressive narrative)

### Phase 6 — Social Layer
- Compass: physics-based relationship map with predictive intelligence
  - Node positioning by compatibility, heat halos, force lines
  - Pair-centric, triangulation, group selection
  - Predictive hover cards (diagnostic + emotional + strategic)
  - Intelligence feed (invest in, strongest bonds, tension forming, cooling off)
- Ghost profiles with birth data, location picker (Leaflet/OpenStreetMap)
- Ghost → real user invite flow (full compatibility report + 3 consent choices)
- Wave + Vibe messaging layer (16-vibe taxonomy, repair mode, check-in, reflection)
- Share cards (Signature, Dynamic, Insight) for social distribution

### Phase 7 — Engine V2
- 2 new indices: Charge (activation/ignition) + Resilience (containment/pressure tolerance)
- Structural Signature layer (element/modality/axis/tension per user)
- All 13 match types recalculated with 9 indices
- Resilience rewritten with zero Stability overlap
- Night mode (full dark theme)

## Design System

### Index Colors (Neon Spectrum)
1. Attraction — Electric Red #E10600
2. Friction — Flame Orange #FF5A00
3. Stability — Solar Yellow #FFD400
4. Reconnection — Neon Lime #7ED321
5. Similarity — Emerald #00A651
6. Balance — Aqua Cyan #00C2D1
7. Alignment — Royal Blue #2E5BFF
8. Charge — Violet #6A00FF
9. Resilience — Hot Magenta #E10098

### Archetype Accents
Pastel palette (Blush, Peach, Butter, Sage, Sky, Lavender, Dusty Rose) — separate from index colors.

### Visual Language
- 13 master-triangle geometric symbols
- Three-Lens Dial (triangular selector)
- Polarity tension bars (Pull/Friction/Ground)
- Physics-based compass with heat halos and force lines
- Story-driven deeper pattern reader with engine mode
- Night mode: warm charcoal tones (#121418 base)
