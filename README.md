# Prism

A relationship intelligence platform that uses Vedic astrological geometry to compute behavioral profiles, compatibility mechanics, and relational dynamics. Not a dating app — a relationship operating system.

## What It Does

Prism takes birth data (date, time, location) and runs it through a deterministic computation engine to produce:

- **9 planetary force vectors** per person (Sun through Ketu)
- **Structural signature** per person (element/modality distribution, axis tension)
- **3 behavioral pillars** — Closeness, Friendship Pace, Build Together
- **9 compatibility indices** between any two people
- **13 relationship archetypes** — from "Steady Heat" to "Handle with Care"
- **Deeper patterns** — attachment styles, conflict loops, power dynamics, honest truth
- **Group dynamics** for 2-7 person circles with role identification

All computation is deterministic. Same inputs always produce the same outputs. No AI, no randomness.

---

## How Computation Works

### Layer 1: Chart Computation

**Input**: Birth date, birth time, timezone, latitude, longitude

Using Swiss Ephemeris (`pyswisseph`), Prism computes two Vedic astrological charts:

- **D1 (Rasi)** — primary birth chart with 9 planets: sign, house, degree, dignity, retrograde
- **D9 (Navamsa)** — divisional chart used as dignity modifier

System: Sidereal zodiac, Lahiri ayanamsa, Whole Sign houses.

### Layer 2: Planetary Force Engine

Each planet gets a **force value from 0 to 100**:

```
pre_aspect = house_weight × dignity_multiplier + functional_rulership_bonus
aspect_aggregate = Σ(incoming_aspects × source_strength × 0.15)
d1_raw = pre_aspect + aspect_aggregate − combustion_penalty
final = d1_raw × d9_dignity_modifier
force = normalize(final) → 0-100
```

**Weights**: Kendra houses 1.25×, Trikona 1.20×, Dusthana 0.85×. Exalted 1.40×, Debilitated 0.65×.

### Layer 3: Structural Signature (V2)

Per-user layer computed from chart geometry + forces:

| Component | What It Measures | How |
|-----------|-----------------|-----|
| **Element vector** | Fire/Earth/Air/Water distribution | Sum of planetary forces by sign element |
| **Modality vector** | Cardinal/Fixed/Mutable distribution | Sum of planetary forces by sign modality |
| **Axis delta** | Public vs private world tension | \|Sun force − Moon force\| |
| **Internal tension** | Drive vs restraint conflict | \|Mars force − Saturn force\| |

Used in Charge (Activation) index — element differences between two people create energetic charge.

### Layer 4: Behavioral Pillars

| Pillar | Formula | Meaning |
|--------|---------|---------|
| **Closeness** | 0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu | Emotional depth, 1:1 bonding |
| **Friendship Pace** | 0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn | Social rhythm, platonic ease |
| **Build Together** | 0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter | Collaboration, goal execution |

### Layer 5: Compatibility Indices (9)

| # | Index | Color | Formula | Measures |
|---|-------|-------|---------|----------|
| 1 | **Attraction** | Electric Red #E10600 | 0.35×(Venus↔Mars) + 0.35×(Mars↔Venus) + 0.30×(Moon↔Moon) | How strong the pull is |
| 2 | **Friction** | Flame Orange #FF5A00 | Weighted Σ\|Δplanet\| × 2.5 across all 9 planets | How easily you trigger each other |
| 3 | **Stability** | Solar Yellow #FFD400 | 0.50×(Saturn alignment) + 0.50×(Similarity) | How grounded the connection feels |
| 4 | **Reconnection** | Neon Lime #7ED321 | 0.40×(Moon) + 0.30×(Mercury) + 0.30×(Jupiter) alignment | Recovery speed after conflict |
| 5 | **Similarity** | Emerald #00A651 | Pearson correlation of 9-planet vectors → 0-100 | Pattern resemblance |
| 6 | **Balance** | Aqua Cyan #00C2D1 | \|totalA − totalB\| / mean × 150 | Power equity |
| 7 | **Alignment** | Royal Blue #2E5BFF | 0.35×Sun + 0.30×Jupiter + 0.25×Saturn + 0.10×Ketu alignment | Shared life direction |
| 8 | **Charge** | Violet #6A00FF | 0.30×Mars↔Mars + 0.25×Venus↔Mars + 0.20×Rahu↔Venus + 0.25×element_charge | Energetic ignition between you |
| 9 | **Resilience** | Hot Magenta #E10098 | 0.30×Saturn_depth + 0.25×Moon_depth + 0.25×(100−Friction) + 0.20×Ketu_align | How much pressure before breaking |

**Overlap audit**: No HIGH overlaps. 3 MODERATE (Friction↔Resilience inverse, Stability↔Alignment share Saturn, Reconnection↔Alignment share Jupiter). All intentional and measure different things.

### Layer 6: Match Type Classification (13 Archetypes)

| Archetype | Key Conditions | New Index Conditions |
|-----------|---------------|---------------------|
| Steady Heat | Attr≥65, Stab≥60, Fric≤40, Rep≥60 | Resilience≥50 |
| Same Rhythm | Sim≥70, Fric≤45, Stab≥55 | Alignment≥50 |
| Built Over Time | Stab≥60, Rep≥60, Fric≤50 | Alignment≥50, Resilience≥55 |
| High Heat | Attr≥60, Fric≥50 | Charge≥45, Resilience<55 |
| Feels Natural | Rep≥65, Fric≤45, Attr≥55, Stab≥55 | Resilience≥45 |
| Uneven Ground | Balance≥35, Attr≥55 | Charge≥30 |
| Curious Together | Attr≥55, Sim 35-65, Fric 35-55 | Charge≥30 |
| We Find Our Way Back | Rep≥65, Stab≥45, Fric≤50 | Resilience≥55 |
| Side by Side | Sim≥40, Attr 40-65, Stab≥50 | Alignment≥40, Charge<55 |
| Dreamer & Doer | Stab≥60, Balance≤40 | Alignment≥55 |
| Tension Loop | Fric≥55, Stab≤50 | Charge≥40, Resilience<50 |
| We Grow Each Other | Fric 40-65, Rep≥50, Sim≥50 | Resilience≥45 |
| Handle with Care | Attr≥50, Fric≤50, Stab≥50, Rep≥50 | Resilience 35-60 |

### Layer 7: Deeper Pattern Analysis

**13 Behavioral Traits** per person (from forces + pillars):
BondingDepth, ExclusivityNeed, EmotionalSensitivity, EmotionalMemory, ConfrontationDrive, AvoidanceDrive, AutonomyNeed, CommunicationClarity, RepairCapacity, IntensityCharge, StructureNeed, ControlThroughStructure, ControlThroughSpace

**Attachment Style**: Secure-leaning, Anxious-leaning, Avoidant-leaning, Fearful-avoidant

**Conflict Loop** (8 types): Pursuer-Withdrawer, Volatility, Hot/Cold, Power Strain, Over-Structured, High Harmony, Mirror Amplification, Low Signal

**Power Dynamic, What Strengthens/Weakens, Honest Truth** — all use Charge + Resilience for richer predictions.

### Layer 8: Group Coherence

For 2-7 person circles: pairwise compatibility, role identification (Anchor, Spark), strongest bond, hottest edge, weakest repair.

### Layer 9: Emotional Weather (Plutchik)

Maps indices to 8 primary emotions. Good-state and stress-state profiles. 16-vibe taxonomy for messaging.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Tailwind CSS, Shadcn/UI |
| Backend | FastAPI, Motor (async MongoDB) |
| Engine | pyswisseph (Swiss Ephemeris), Sidereal zodiac, Lahiri ayanamsa |
| Database | MongoDB |
| Auth | Emergent-managed Google OAuth + email/password |
| Encryption | AES-256 Fernet for birth data at rest |

## Features

- **Compass** — Physics-based relationship map with predictive intelligence feed, Wave+Vibe messaging radar, ghost profiles, sub-circles
- **Discover** — Polarity-first cards with Charge/Resilience tension bars, lens-based sorting via Three-Lens Dial
- **Match Detail** — 9 index bars, deeper pattern story-driven reader (engine mode with polarity axes, loop flow diagrams, stress toggle)
- **Synastry Chart** — Two-chart overlay with conjunction detection
- **Share Cards** — Signature, Dynamic, Insight cards for social distribution
- **Messaging** — Wave bar, Vibe dot, Dynamic drawer, repair mode, engine-generated prompts, post-conversation reflection
- **Notifications** — In-app bell with auto-notifications on connections, circles, invites
- **Ghost Profile Invites** — Full compatibility report shared via private link, 3-choice consent flow (Claim/Consent/Delete)
- **Night Mode** — Full dark theme with warm charcoal tones

## Test Credentials

- `ali@prism.local` / `prism_password_123` (admin)
- `brian@prism.local` / `prism_password_123`
- `eli.casualidad@gmail.com` / `prism_password_123`
