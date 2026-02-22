# Prism — Product Requirements Document

## Problem Statement

Prism is a relationship intelligence platform. It takes birth data, runs it through a deterministic Vedic astrology (Jyotish) engine, and outputs behavioral profiles, compatibility mechanics, friction patterns, alignment scores, and communication guidance. Not a swipe app. Not just astrology. A relationship operating system.

## Architecture

- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Motor (async MongoDB) + pyswisseph (Swiss Ephemeris)
- **Database**: MongoDB
- **Auth**: Emergent-managed Google OAuth + email/password for seed users
- **Encryption**: AES-256 Fernet for birth data at rest
- **Computation**: Fully deterministic — same inputs always produce same outputs. No AI/ML.

## User Personas

1. **Intimacy Seeker** — Find 1:1 matches with low structural conflict and high repair
2. **Friendship Builder** — Discover compatible behavioral rhythms for lasting bonds
3. **Collab Organizer** — Form 2-7 member teams with complementary force distributions
4. **Jyotish Power User** — Fast computation-derived compatibility outputs

---

## Computation Engine — Full Breakdown

### Layer 1: Chart Computation

**Input**: Date, time, timezone, latitude, longitude

**System**: Swiss Ephemeris with Sidereal zodiac, Lahiri ayanamsa, Whole Sign houses.

For each of 9 planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu), computes:
- Sidereal longitude
- Sign placement (Aries through Pisces)
- House placement (1-12, relative to Ascendant)
- Degree within sign
- Retrograde status
- Dignity (exalted / moolatrikona / own / friendly / neutral / enemy / debilitated)

Produces two charts:
- **D1 (Rasi)** — primary birth chart
- **D9 (Navamsa)** — divisional chart used as dignity modifier

### Layer 2: Planetary Force Engine

Converts chart geometry into 9 force values (0-100).

**Formula per planet**:
```
pre_aspect = house_weight × dignity_multiplier + functional_rulership_bonus
aspect_aggregate = Σ(incoming_aspects × source_strength × 0.15)
d1_raw = pre_aspect + aspect_aggregate − combustion_penalty
final = d1_raw × d9_dignity_modifier
force = normalize(final) → 0-100
```

**Weight tables**:
- House: Kendra (1,4,7,10) = 1.25×, Trikona (1,5,9) = 1.20×, Dusthana (6,8,12) = 0.85×
- Dignity: Exalted = 1.40×, Moolatrikona = 1.30×, Own = 1.25×, Friendly = 1.10×, Enemy = 0.85×, Debilitated = 0.65×
- D9 modifier: Exalted = 1.15×, Debilitated = 0.85×
- Combustion: Mercury within 14°, Venus 10°, Mars 8°, Jupiter 11°, Saturn 10° of Sun
- Normalization bounds: Empirically derived from 504 planet values across 56 users

**Output example**: `{ Sun: 27, Moon: 55, Mars: 44, Mercury: 58, Jupiter: 53, Venus: 73, Saturn: 44, Rahu: 29, Ketu: 37 }`

### Layer 3: Behavioral Pillars

Three weighted averages representing relational style:

| Pillar | Formula | Meaning |
|--------|---------|---------|
| **Closeness** | 0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu | Emotional depth, 1:1 bonding drive |
| **Friendship Pace** | 0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn | Social rhythm, platonic ease |
| **Build Together** | 0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter | Collaboration, goal execution |

### Layer 4: Compatibility Indices (7)

Cross-referencing two force vectors produces:

| Index | Formula | What It Measures |
|-------|---------|-----------------|
| **Attraction** | 0.35×(Venus↔Mars) + 0.35×(Mars↔Venus) + 0.30×(Moon↔Moon) | Strength of the pull |
| **Friction** | Weighted Σ|Δplanet| × 2.5 (Mars 0.20, Saturn 0.15, Rahu 0.15, etc.) | How easily you trigger each other |
| **Stability** | 0.50×(Saturn alignment) + 0.50×(Similarity) | How grounded the connection feels |
| **Reconnection** | 0.40×(Moon) + 0.30×(Mercury) + 0.30×(Jupiter) alignment | Recovery speed after conflict |
| **Similarity** | Pearson correlation of 9-planet vectors, [-1,1] → [0,100] | Pattern resemblance |
| **Balance** | |totalA − totalB| / mean × 150 | Power equity |
| **Alignment** | 0.35×Sun + 0.30×Jupiter + 0.25×Saturn + 0.10×Ketu alignment | Shared life direction |

Each alignment sub-score: `max(0, 100 − 2×|forceA − forceB|)` — difference of 0 = 100, difference of 50 = 0.

### Layer 5: Match Type Classification (13 Archetypes)

Threshold-based classification. A pair can qualify for multiple types. Ranked by confidence, assigned primary/secondary/tertiary.

| Archetype | Conditions | Essence |
|-----------|-----------|---------|
| Steady Heat | Attr≥65, Stab≥60, Fric≤40, Rep≥60 | Chemistry that holds |
| Same Rhythm | Sim≥70, Fric≤45, Stab≥55 | Parallel emotional cadence |
| Built Over Time | Stab≥60, Rep≥60, Fric≤50, Align≥45 | Durability through effort |
| High Heat | Attr≥65, Fric≥55, Stab<60 | Intensity without grounding |
| Feels Natural | Rep≥65, Fric≤45, Attr≥55, Stab≥60 | Effortless flow |
| Uneven Ground | Bal≥40, Attr≥60 | Tilted power dynamic |
| Curious Together | Attr≥60, Sim 35-65, Fric 35-55 | Exploration without merge |
| We Find Our Way Back | Rep≥70, Stab 45-70, Fric≤45 | Resilient repair cycle |
| Side by Side | Sim≥40, Attr 40-65, Stab≥50 | Parallel companionship |
| Dreamer & Doer | Stab≥65, Bal≤35, Align≥55 | Vision + execution |
| Tension Loop | Fric≥65, Stab≤50, Rep≤65 | Repeating friction cycle |
| We Grow Each Other | Fric 45-65, Rep≥55, Sim≥55 | Constructive pressure |
| Handle with Care | Attr≥55, Fric≤50, Stab≥55, Rep≥55 | Delicate harmony |

### Layer 6: Deeper Pattern Analysis

**13 Behavioral Traits** (per person, from forces + pillars):
- BondingDepth, ExclusivityNeed, EmotionalSensitivity, EmotionalMemory
- ConfrontationDrive, AvoidanceDrive, AutonomyNeed
- CommunicationClarity, RepairCapacity, IntensityCharge
- StructureNeed, ControlThroughStructure, ControlThroughSpace

**Attachment Style** (per person):
- Anxiety = 0.45×ExclusivityNeed + 0.35×EmotionalSensitivity + 0.20×EmotionalMemory
- Avoidance = 0.55×AvoidanceDrive + 0.25×AutonomyNeed + 0.20×(100 − CommunicationClarity)
- → Secure-leaning, Anxious-leaning, Avoidant-leaning, or Fearful-avoidant

**Conflict Loop** (per pair, first-match-wins):
| Loop Type | Conditions |
|-----------|-----------|
| Pursuer-Withdrawer | Intimacy gap ≥ 20, autonomy gap ≥ 20, friction ≥ 55 |
| Volatility | Friction ≥ 70, repair ≤ 55 |
| Hot/Cold | Attraction ≥ 70, security ≤ 60, similarity ≤ 60 |
| Power Strain | Balance ≥ 60, friction ≥ 55 |
| Over-Structured | Security ≥ 70, attraction ≤ 55 |
| High Harmony | Security ≥ 75, friction ≤ 45, repair ≥ 65 |
| Mirror Amplification | Similarity ≥ 80, friction ≥ 60 |
| Low Signal | No strong pattern detected |

**Power Dynamic**: Even / Slight tilt / Uneven (from balance index thresholds)

**What Strengthens/Weakens**: Computed from index threshold combinations

**Honest Truth**: Personalized narrative generated from index values + names

### Layer 7: Group Coherence

For 2-7 person circles:
- All pairwise compatibility computed
- Mean attraction, friction, repair
- Stability risk, power imbalance
- Role identification: Anchor (highest avg stability), Spark (highest avg friction)
- Key relationships: Strongest bond, Hottest edge, Weakest repair

### Layer 8: Emotional Weather (Plutchik)

Maps indices to Plutchik's 8 primary emotions:
- Good-state profile (when dynamic works)
- Stress-state profile (when it breaks)
- Emotional dyads (compound emotions: Love = Joy + Trust)

---

## Features Implemented

### Phase 1 — Core MVP
- Full computation engine (charts, forces, pillars, indices, match types, group coherence)
- Auth (Google OAuth + email/password)
- Onboarding, Dashboard, Discover, Match Detail, Connections, Circles, Messages, Settings

### Phase 2 — Polish
- Geolocation auto-fill, Snapshot sharing, Exposure policy, Time accuracy badges

### Phase 3 — Identity
- 7th index (Alignment), Archetype Deck, Rainbow index colors, Emotional Weather
- Profile claiming, Natal chart viewer, Group dynamics, UI/UX humanization, Archetype symbols

### Phase 4 — Safety & Features
- Birth data encryption (AES-256), Block functionality, Notification system
- Circle threads (polls/tasks), Daily match generation, Open discover

### Phase 5 — Interactive Intelligence
- Three-Lens Dial (triangular prism selector)
- Discover lens sorting, "Why This Score?" breakdown
- Synastry chart (two-chart overlay + conjunctions)
- Deeper patterns surfaced (attachment, conflict, power, truth)

## Design System

- Warm off-whites (#F6F3ED, #FAF8F4), pastel archetype accents, rainbow index palette
- 13 geometric SVG archetype symbols (triangle/arc language)
- Three-Lens Dial, flip cards, synastry overlay, notification bell
- Paper-like cards, thin borders, subtle shadows
