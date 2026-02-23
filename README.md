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

- **D1 (Rasi)** — primary birth chart. For each of 9 planets: sidereal longitude, sign, house, degree, dignity, retrograde status
- **D9 (Navamsa)** — divisional chart used as dignity modifier

System: Sidereal zodiac, Lahiri ayanamsa, Whole Sign houses.

### Layer 2: Planetary Force Engine

Each planet gets a **force value from 0 to 100** representing expression strength:

```
pre_aspect = house_weight × dignity_multiplier + functional_rulership_bonus
aspect_aggregate = Σ(incoming_aspects × source_strength × 0.15)
d1_raw = pre_aspect + aspect_aggregate − combustion_penalty
final = d1_raw × d9_dignity_modifier
force = normalize(final) → 0-100
```

**Key weights**:
- House: Kendra (1,4,7,10) = 1.25×, Trikona (1,5,9) = 1.20×, Dusthana (6,8,12) = 0.85×
- Dignity: Exalted = 1.40×, Own = 1.25×, Debilitated = 0.65×
- D9 modifier: Exalted = 1.15×, Debilitated = 0.85×
- Combustion: Mercury within 14° of Sun, Venus 10°, Mars 8°, Jupiter 11°, Saturn 10°

### Layer 3: Structural Signature

Per-user layer computed from chart geometry + forces:

| Component | What It Measures | How |
|-----------|-----------------|-----|
| **Element vector** | Fire/Earth/Air/Water % | Sum planetary forces by sign element |
| **Modality vector** | Cardinal/Fixed/Mutable % | Sum planetary forces by sign modality |
| **Axis delta** | Public vs private tension | \|Sun force − Moon force\| |
| **Internal tension** | Drive vs restraint | \|Mars force − Saturn force\| |

Used in Charge index — element differences between two people create energetic charge.

### Layer 4: Behavioral Pillars

| Pillar | Formula | Meaning |
|--------|---------|---------|
| **Closeness** | 0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu | Emotional depth, 1:1 bonding drive |
| **Friendship Pace** | 0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn | Social rhythm, platonic ease |
| **Build Together** | 0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter | Collaboration, goal execution |

### Layer 5: Compatibility Indices (9)

| # | Index | Color | Hex | Formula | What It Measures |
|---|-------|-------|-----|---------|-----------------|
| 1 | **Attraction** | Electric Red | #E10600 | 0.35×(Venus↔Mars) + 0.35×(Mars↔Venus) + 0.30×(Moon↔Moon) | How strong the pull is |
| 2 | **Friction** | Flame Orange | #FF5A00 | Weighted Σ\|Δplanet\| × 2.5 | How easily you trigger each other |
| 3 | **Stability** | Solar Yellow | #FFD400 | 0.50×Saturn_align + 0.50×Similarity | How grounded the connection feels |
| 4 | **Reconnection** | Neon Lime | #7ED321 | 0.40×Moon + 0.30×Mercury + 0.30×Jupiter alignment | Recovery speed after conflict |
| 5 | **Similarity** | Emerald | #00A651 | Pearson correlation of 9-planet vectors → 0-100 | Pattern resemblance |
| 6 | **Balance** | Aqua Cyan | #00C2D1 | \|totalA − totalB\| / mean × 150 | Power equity |
| 7 | **Alignment** | Royal Blue | #2E5BFF | 0.35×Sun + 0.30×Jupiter + 0.25×Saturn + 0.10×Ketu | Shared life direction |
| 8 | **Charge** | Violet | #6A00FF | 0.30×Mars↔Mars + 0.25×Venus↔Mars + 0.20×Rahu↔Venus + 0.25×element_charge | Energetic ignition |
| 9 | **Resilience** | Hot Magenta | #E10098 | 0.30×Saturn_depth + 0.25×Moon_depth + 0.25×(100−Friction) + 0.20×Ketu_align | Pressure tolerance |

**Overlap audit**: No HIGH overlaps. 3 MODERATE — Friction↔Resilience (intentional inverse), Stability↔Alignment (share Saturn, different purpose), Reconnection↔Alignment (share Jupiter, different purpose).

**Key distinction — Charge vs Attraction**: Attraction measures *pull* (Venus↔Mars cross, Moon harmony). Charge measures *energetic amplification* (Mars↔Mars high-high, Rahu↔Venus, element polarity). A pair can have high Attraction but low Charge (gentle pull) or high Charge but moderate Attraction (electrically charged but not romantically drawn).

**Key distinction — Resilience vs Stability**: Stability measures *how aligned your structures are* (Saturn alignment + pattern similarity). Resilience measures *how much pressure the structure can absorb* (Saturn depth + Moon depth + friction absorption + Ketu release). A pair can have low Stability but high Resilience (built differently but both individually tough) or high Stability but low Resilience (aligned structures that shatter under friction).

### Layer 6: Match Type Classification (13 Archetypes)

All 13 use the full 9 indices including Charge and Resilience:

| Archetype | Core Conditions | Charge/Resilience Role |
|-----------|----------------|----------------------|
| **Steady Heat** | Attr≥65, Stab≥60, Fric≤40, Rep≥60 | Resilience≥50 (contained fire) |
| **Same Rhythm** | Sim≥70, Fric≤45, Stab≥55 | Alignment≥50 (going same direction) |
| **Built Over Time** | Stab≥60, Rep≥60, Fric≤50 | Align≥50, Resilience≥55 (durable) |
| **High Heat** | Attr≥60, Fric≥50 | Charge≥45, Resilience<55 (thin container) |
| **Feels Natural** | Rep≥65, Fric≤45, Attr≥55, Stab≥55 | Resilience≥45 |
| **Uneven Ground** | Balance≥35, Attr≥55 | Charge≥30 (asymmetric energy) |
| **Curious Together** | Attr≥55, Sim 35-65, Fric 35-55 | Charge≥30 (spark drives exploration) |
| **We Find Our Way Back** | Rep≥65, Stab≥45, Fric≤50 | Resilience≥55 (structure holds) |
| **Side by Side** | Sim≥40, Attr 40-65, Stab≥50 | Align≥40, Charge<55 (quiet bond) |
| **Dreamer & Doer** | Stab≥60, Balance≤40 | Alignment≥55 (shared vision) |
| **Tension Loop** | Fric≥55, Stab≤50 | Charge≥40, Resilience<50 (charge without container) |
| **We Grow Each Other** | Fric 40-65, Rep≥50, Sim≥50 | Resilience≥45 (friction absorbed) |
| **Handle with Care** | Attr≥50, Fric≤50, Stab≥50, Rep≥50 | Resilience 35-60 (fragile) |

### Layer 7: Deeper Pattern Analysis

**13 Behavioral Traits** per person: BondingDepth, ExclusivityNeed, EmotionalSensitivity, EmotionalMemory, ConfrontationDrive, AvoidanceDrive, AutonomyNeed, CommunicationClarity, RepairCapacity, IntensityCharge, StructureNeed, ControlThroughStructure, ControlThroughSpace

**Attachment Style**: Secure-leaning, Anxious-leaning, Avoidant-leaning, Fearful-avoidant

**Conflict Loop** (8 types): Pursuer-Withdrawer, Volatility, Hot/Cold, Power Strain, Over-Structured, High Harmony, Mirror Amplification, Low Signal

**Honest Truth** uses Charge × Resilience ratio:
- High Charge + High Resilience → "Volatile chemistry inside a strong container"
- High Charge + Low Resilience → "The charge has nowhere safe to go"
- Low Charge + High Resilience → "Strong container, low charge — need to light it"

### Layer 8: Group Coherence

For 2-7 person circles: all pairwise compatibility, mean attraction/friction/repair, stability risk, power imbalance, role identification (Anchor = highest avg stability, Spark = highest avg friction).

### Layer 9: Emotional Weather

Maps indices to Plutchik's 8 primary emotions. 16-vibe taxonomy for messaging context:
Clear & Warm, Magnetic / Unclear, Tense / Unsaid, Magnetic but fragile, Comfortable / Flat, Playful & Light, Deep & Aligned, Charged / Unresolved, Cautious / Guarded, Open & Exploratory, Warm & Stable, Intense / Consuming, Distant / Polite, Rebuilding, Mirrored, Grounded & Intentional.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Tailwind CSS, Shadcn/UI |
| Backend | FastAPI, Motor (async MongoDB) |
| Engine | pyswisseph, Sidereal zodiac, Lahiri ayanamsa |
| Database | MongoDB |
| Auth | Emergent-managed Google OAuth + email/password |
| Encryption | AES-256 Fernet for birth data at rest |

## Project Structure

```
backend/
├── server.py              # All API endpoints (~2600 lines)
├── prism_engine.py        # Core engine: charts, forces, signatures, indices, match types
├── interpretation.py      # Traits, attachment, loop types, report generation
├── plutchik.py            # Emotional weather
├── cities.py              # City search for onboarding
└── .env                   # MONGO_URL, DB_NAME, ENCRYPTION_KEY

frontend/src/
├── components/
│   ├── ArchetypeDeck.js        # 13-card flip grid
│   ├── ArchetypeSymbol.js      # 13 master-triangle SVG symbols
│   ├── LensDial.js             # Triangular prism lens selector
│   ├── LensExplorer.js         # Lens data + dial wrapper
│   ├── NatalChart.js           # HTML/CSS natal chart renderer
│   ├── SynastryChart.js        # Two-chart overlay
│   ├── PersonCard.js           # User profile card
│   ├── PrismCard.js            # Polarity-first match card
│   ├── MatchTypeProfile.js     # Match type detail view
│   ├── Navigation.js           # Nav bar + notifications + theme toggle
│   ├── LocationPicker.js       # Leaflet/OpenStreetMap map popup
│   └── ...
├── pages/
│   ├── Landing.js              # 9 indices, lens explorer, archetype deck, deeper pattern examples
│   ├── Dashboard.js            # Profile + daily picks + share signature
│   ├── Discover.js             # Polarity-first cards, lens dial sidebar
│   ├── MatchDetail.js          # 9 bars, deeper pattern reader, synastry
│   ├── Compass.js              # Physics map, predictive hover, insight dock
│   ├── Connections.js          # Messages + connections + pending (3 tabs)
│   ├── Report.js               # Full report: hero truth, narrative flow
│   ├── SharedView.js           # Ghost invite page with full engine report
│   ├── ShareCard.js            # Public signature/dynamic/insight cards
│   ├── ThreadDetail.js         # Circle thread: polls, tasks, messages
│   └── Settings.js             # Profile, photos, interests, blocked users
├── contexts/
│   ├── AuthContext.js
│   └── ThemeContext.js         # Dark/light mode
└── lib/api.js                  # API client
```

## Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Profiles, modes, exposure, photos, interests, bio |
| `birth_data` | AES-256 encrypted birth data |
| `planetary_force_profiles` | 9 force values per user |
| `structural_signatures` | Element/modality vectors, axis/tension per user |
| `pillar_profiles` | 3 behavioral pillar scores |
| `chart_metadata` | Sun/moon/lagna signs |
| `connections` | Connection requests (pending/accepted/declined) |
| `conversations` | Direct message threads |
| `messages` | Chat messages |
| `blocks` | User blocks |
| `notifications` | In-app notifications |
| `circles` | Group circles + coherence |
| `decks` | Compass decks with members (real + ghost) |
| `invites` | Ghost profile invite links |
| `consent_records` | Consent tracking |
| `reflections` | Post-conversation feeling tags |
| `share_links` | Shareable card links |
| `threads`, `thread_messages`, `polls`, `tasks` | Circle thread system |
| `daily_matches` | Pre-computed daily picks |

## Running Locally

```bash
cd backend && pip install -r requirements.txt && uvicorn server:app --host 0.0.0.0 --port 8001
cd frontend && yarn install && yarn start
```

Requires MongoDB on `localhost:27017`.

## Test Credentials

- `ali@prism.local` / `prism_password_123` (admin)
- `brian@prism.local` / `prism_password_123`
- `eli.casualidad@gmail.com` / `prism_password_123`
- `duhzueira@gmail.com` / `prism_password_123` (Anderson Souza)
