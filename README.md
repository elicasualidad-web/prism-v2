# Prism

A relationship intelligence platform that uses Vedic astrological geometry to compute behavioral profiles, compatibility mechanics, and relational dynamics. Not a dating app — a relationship operating system.

## What It Does

Prism takes birth data (date, time, location) and runs it through a deterministic computation engine to produce:

- **9 planetary force vectors** per person
- **3 behavioral pillars** — Closeness, Friendship Pace, Build Together
- **7 compatibility indices** between any two people
- **13 relationship archetypes** — from "Steady Heat" to "Handle with Care"
- **Deeper patterns** — attachment styles, conflict loops, power dynamics, honest truth
- **Group dynamics** for 2-7 person circles with role identification

All computation is deterministic. Same inputs always produce the same outputs. No AI, no randomness.

---

## How Computation Works

### Layer 1: Chart Computation

**Input**: Birth date, birth time, timezone, latitude, longitude

**Process**: Using Swiss Ephemeris (`pyswisseph`), Prism computes two Vedic astrological charts:

- **D1 (Rasi)** — the primary birth chart. For each of 9 planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu), it calculates:
  - Sidereal longitude (Lahiri ayanamsa)
  - Sign placement (0-11, Aries through Pisces)
  - House placement (Whole Sign system, relative to Ascendant)
  - Degree within sign
  - Retrograde status
  - Dignity (exalted / moolatrikona / own / friendly / neutral / enemy / debilitated)

- **D9 (Navamsa)** — the divisional chart. Each planet gets a secondary sign placement used as a modifier.

**Output**: Two complete chart objects with all 9 planetary positions.

### Layer 2: Planetary Force Engine

Each planet gets a **force value from 0 to 100** representing how strongly it expresses in that person's chart.

**Formula per planet**:

```
pre_aspect = house_weight × dignity_multiplier + functional_rulership_bonus
aspect_aggregate = Σ(incoming_aspects × source_strength × 0.15)
d1_raw = pre_aspect + aspect_aggregate
combustion_penalty (if within Sun's orb)
final = d1_raw × d9_dignity_modifier
force = normalize(final, 0-100)
```

**Key weights**:
- **House weights**: Kendra houses (1,4,7,10) = 1.25×, Trikona (1,5,9) = 1.20×, Dusthana (6,8,12) = 0.85×
- **Dignity multipliers**: Exalted = 1.40×, Own = 1.25×, Debilitated = 0.65×
- **Combustion**: Planets too close to the Sun get a penalty (e.g., Mercury within 14°)
- **D9 modifier**: Exalted in Navamsa = 1.15×, Debilitated = 0.85×
- **Normalization bounds**: Empirically derived from analysis of 504 planet values across 56 users

**Output**: 9 force values per person. Example: `{ Sun: 27, Moon: 55, Mars: 44, Mercury: 58, Jupiter: 53, Venus: 73, Saturn: 44, Rahu: 29, Ketu: 37 }`

### Layer 3: Behavioral Pillars

Three weighted averages of planetary forces, representing how someone shows up relationally:

| Pillar | Formula | What It Measures |
|--------|---------|-----------------|
| **Closeness** | 0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu | Emotional depth, 1:1 bonding drive |
| **Friendship Pace** | 0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn | Social rhythm, platonic ease |
| **Build Together** | 0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter | Collaboration, shared-goal execution |

**Output**: Three scores (0-100) per person.

### Layer 4: Compatibility Indices (7)

Given two people's force vectors, Prism computes 7 indices:

| Index | Formula | What It Measures |
|-------|---------|-----------------|
| **Attraction** | 0.35×(Venus↔Mars cross) + 0.35×(Mars↔Venus cross) + 0.30×(Moon alignment) | How strong the pull is |
| **Friction** | Weighted absolute differences across all 9 planets × 2.5 amplifier | How easily you trigger each other |
| **Stability** | 0.50×(Saturn alignment) + 0.50×(Structural Similarity) | How grounded the connection feels |
| **Reconnection** | 0.40×(Moon align) + 0.30×(Mercury align) + 0.30×(Jupiter align) | How well you recover after conflict |
| **Similarity** | Pearson correlation of full 9-planet force vectors, mapped from [-1,1] to [0,100] | How alike your inner patterns are |
| **Balance** | Absolute total force difference / mean total × 150 | Whether the dynamic feels equal |
| **Alignment** | 0.35×Sun + 0.30×Jupiter + 0.25×Saturn + 0.10×Ketu alignment | Do you want the same future? |

Each "alignment" sub-score uses: `max(0, 100 - 2 × |forceA - forceB|)` — so a difference of 0 = 100, difference of 50 = 0.

### Layer 5: Match Type Classification (13 Archetypes)

Each pair is classified into relationship archetypes based on index thresholds:

| Archetype | Key Conditions |
|-----------|---------------|
| **Steady Heat** | Attraction ≥ 65, Stability ≥ 60, Friction ≤ 40, Repair ≥ 60 |
| **Same Rhythm** | Similarity ≥ 70, Friction ≤ 45, Stability ≥ 55 |
| **Built Over Time** | Stability ≥ 60, Repair ≥ 60, Friction ≤ 50, Alignment ≥ 45 |
| **High Heat** | Attraction ≥ 65, Friction ≥ 55, Stability < 60 |
| **Feels Natural** | Repair ≥ 65, Friction ≤ 45, Attraction ≥ 55, Stability ≥ 60 |
| **Uneven Ground** | Balance ≥ 40, Attraction ≥ 60 |
| **Curious Together** | Attraction ≥ 60, Similarity 35-65, Friction 35-55 |
| **We Find Our Way Back** | Repair ≥ 70, Stability 45-70, Friction ≤ 45 |
| **Side by Side** | Similarity ≥ 40, Attraction 40-65, Stability ≥ 50 |
| **Dreamer & Doer** | Stability ≥ 65, Balance ≤ 35, Alignment ≥ 55 |
| **Tension Loop** | Friction ≥ 65, Stability ≤ 50, Repair ≤ 65 |
| **We Grow Each Other** | Friction 45-65, Repair ≥ 55, Similarity ≥ 55 |
| **Handle with Care** | Attraction ≥ 55, Friction ≤ 50, Stability ≥ 55, Repair ≥ 55 |

A pair can qualify for multiple types. The system ranks all 13 by confidence and assigns primary, secondary, and tertiary types.

### Layer 6: Deeper Pattern Analysis

From the force vectors and pillars, Prism derives behavioral traits and relational patterns:

**13 Behavioral Traits** (per person):
- BondingDepth, ExclusivityNeed, EmotionalSensitivity, EmotionalMemory
- ConfrontationDrive, AvoidanceDrive, AutonomyNeed
- CommunicationClarity, RepairCapacity, IntensityCharge
- StructureNeed, ControlThroughStructure, ControlThroughSpace

**Attachment Style Classification**:
- Anxiety score = 0.45×ExclusivityNeed + 0.35×EmotionalSensitivity + 0.20×EmotionalMemory
- Avoidance score = 0.55×AvoidanceDrive + 0.25×AutonomyNeed + 0.20×(100 - CommunicationClarity)
- Results in: Secure-leaning, Anxious-leaning, Avoidant-leaning, or Mixed/Fearful-avoidant

**Conflict Loop Classification** (per pair):
- Pursuer-Withdrawer: intimacy gap ≥ 20, autonomy gap ≥ 20, friction ≥ 55
- Volatility: friction ≥ 70, repair ≤ 55
- Hot/Cold: attraction ≥ 70, security ≤ 60
- Power Strain: balance ≥ 60, friction ≥ 55
- Mirror Amplification: similarity ≥ 80, friction ≥ 60
- High Harmony: security ≥ 75, friction ≤ 45
- Over-Structured: security ≥ 70, attraction ≤ 55
- Low Signal: no strong pattern detected

**Surfaced on MatchDetail**:
- Attachment style per person (with description)
- Conflict loop type (with explanation)
- Power dynamic assessment
- What strengthens the dynamic (derived from index thresholds)
- What weakens it (derived from risk patterns)
- The Honest Truth (personalized narrative)

### Layer 7: Group Coherence

For circles of 2-7 people, Prism computes all pairwise compatibility and derives:
- Mean attraction, friction, repair across all pairs
- Stability risk and power imbalance
- Strongest bond (highest stability pair)
- Hottest edge (highest friction pair)
- Weakest repair (slowest recovery pair)
- Anchor role (person with highest average stability)
- Spark role (person with highest average friction)

### Layer 8: Emotional Weather (Plutchik)

Maps compatibility indices to Plutchik's 8 primary emotions, producing:
- Good-state emotional profile (when the dynamic works)
- Stress-state emotional profile (when it breaks down)
- Emotional dyads (compound emotions like Love = Joy + Trust)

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

## Project Structure

```
/app
├── backend/
│   ├── server.py              # FastAPI app — all API endpoints
│   ├── prism_engine.py        # Core engine — charts, forces, indices, match types
│   ├── interpretation.py      # Traits, attachment, loop types, report generation
│   ├── plutchik.py            # Emotional weather via Plutchik's Wheel
│   ├── cities.py              # City search for onboarding
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/        # 15 reusable components
│   │   ├── pages/             # 17 pages
│   │   ├── contexts/AuthContext.js
│   │   ├── lib/api.js
│   │   └── index.css
│   ├── package.json
│   └── .env
└── memory/
    ├── PRD.md
    └── BACKLOG.md
```

## Running Locally

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001

# Frontend
cd frontend
yarn install
yarn start
```

Requires MongoDB on `localhost:27017`.

## Test Credentials

- `ali@prism.local` / `prism_password_123` (admin)
- `brian@prism.local` / `prism_password_123`
