# Prism

A relationship intelligence platform that uses Vedic astrological geometry to compute behavioral profiles, compatibility mechanics, and relational dynamics. Not a dating app — a relationship operating system.

## What It Does

Prism takes birth data (date, time, location) and runs it through a deterministic Vedic astrology engine to produce:

- **9 planetary force vectors** per person (Sun through Ketu)
- **3 behavioral pillars** — Closeness, Friendship Pace, Build Together
- **7 compatibility indices** between any two people — Attraction, Friction, Stability, Reconnection, Similarity, Balance, Alignment
- **13 relationship archetypes** — from "Steady Heat" to "Handle with Care"
- **Deeper patterns** — attachment styles, conflict loops, power dynamics, honest truth
- **Group dynamics** for 2-7 person circles with role identification

All computation is deterministic. Same inputs → same outputs. No AI, no randomness.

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
│   ├── interpretation.py      # Human-readable report generation
│   ├── plutchik.py            # Emotional weather via Plutchik's Wheel
│   ├── cities.py              # City search for onboarding
│   ├── seed_users.py          # User seeding scripts
│   ├── requirements.txt
│   └── .env                   # MONGO_URL, DB_NAME, ENCRYPTION_KEY
├── frontend/
│   ├── src/
│   │   ├── components/        # 15 reusable components
│   │   │   ├── ArchetypeDeck.js      # 13-card flip grid on landing
│   │   │   ├── ArchetypeSymbol.js    # 13 geometric SVG symbols
│   │   │   ├── LensDial.js           # Triangular prism lens selector
│   │   │   ├── LensExplorer.js       # Lens data + dial wrapper
│   │   │   ├── NatalChart.js         # HTML/CSS natal chart renderer
│   │   │   ├── SynastryChart.js      # Two-chart overlay
│   │   │   ├── PersonCard.js         # User profile card
│   │   │   ├── PrismCard.js          # Match card for discover/dashboard
│   │   │   ├── MatchTypeProfile.js   # Match type detail view
│   │   │   ├── Navigation.js         # Nav bar with notification bell
│   │   │   ├── CompatibilityRadar.js # Force comparison radar
│   │   │   ├── EmotionalWeather.js   # Plutchik emotion display
│   │   │   ├── PlutchikWheel.js      # Emotion wheel visualization
│   │   │   ├── ClaimButton.js        # Profile claim UI
│   │   │   └── MatchCard.js          # Legacy card format
│   │   ├── pages/             # 17 pages
│   │   │   ├── Landing.js            # Public landing with archetype deck
│   │   │   ├── Dashboard.js          # Home — profile + daily picks
│   │   │   ├── Discover.js           # Browse users with lens dial
│   │   │   ├── MatchDetail.js        # Full compatibility + synastry + deeper patterns
│   │   │   ├── Compare.js            # Compare any two users
│   │   │   ├── Circles.js            # Group dynamics list
│   │   │   ├── CircleDetail.js       # Group analysis + threads
│   │   │   ├── ThreadDetail.js       # Polls, tasks, discussion
│   │   │   ├── Connections.js        # Connection management
│   │   │   ├── Messages.js           # 1:1 messaging
│   │   │   ├── Settings.js           # Profile + blocked users
│   │   │   ├── Report.js             # Full interpretation report
│   │   │   ├── Methodology.js        # Engine methodology
│   │   │   ├── Onboarding.js         # Birth data entry
│   │   │   ├── Snapshot.js           # Public snapshot view
│   │   │   ├── ClaimProfile.js       # Profile claim flow
│   │   │   └── AuthCallback.js       # OAuth callback
│   │   ├── contexts/AuthContext.js
│   │   ├── lib/api.js
│   │   └── index.css
│   ├── package.json
│   └── .env
└── memory/
    ├── PRD.md
    ├── BACKLOG.md
    └── README.md
```

## Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/session` | Google OAuth session exchange |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/profile/onboard` | Birth data → full profile computation |
| GET | `/api/discover` | Browse users with lens-based sorting |
| GET | `/api/compatibility/{user_id}` | 7-index breakdown + deeper patterns |
| GET | `/api/interpretation/{user_id}` | Full text interpretation report |
| GET | `/api/chart/{user_id}` | Natal chart data for rendering |
| GET | `/api/daily-matches` | Today's 4 match picks |
| POST | `/api/connections/request` | Send connection request (+ notification) |
| POST | `/api/blocks/{user_id}` | Block a user |
| GET | `/api/notifications` | Notifications + unread count |
| POST | `/api/circles/create` | Create group circle |
| GET | `/api/threads/{thread_id}` | Thread detail with polls/tasks |

## Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Profiles, modes, exposure levels |
| `birth_data` | AES-256 encrypted birth data |
| `planetary_force_profiles` | 9 force values per user |
| `pillar_profiles` | 3 behavioral pillar scores |
| `chart_metadata` | Sun/moon/lagna signs |
| `connections` | Connection requests |
| `blocks` | User blocks |
| `notifications` | In-app notifications |
| `circles` | Group circles + coherence |
| `threads`, `thread_messages`, `polls`, `tasks` | Circle thread system |
| `daily_matches` | Pre-computed daily picks |
| `snapshots` | Immutable compatibility snapshots |
| `messages` | 1:1 direct messages |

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

## Design Language

- Warm off-whites (#F6F3ED, #FAF8F4), pastel archetype accents, rainbow pride index palette
- 13 minimal geometric SVG archetype symbols
- Three-Lens Dial (triangular prism selector)
- Paper-like cards, synastry chart overlay, flip card interactions
