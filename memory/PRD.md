# Prism — Product Requirements Document

## Original Problem Statement
Prism is a relationship intelligence platform. It takes birth data, runs it through a deterministic Vedic astrology (Jyotish) engine, and outputs behavioral profiles, compatibility mechanics, friction patterns, alignment scores, and communication guidance. Not a swipe app. Not just astrology. A relationship operating system.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Recharts + Framer Motion
- **Backend**: FastAPI + Motor (async MongoDB) + pyswisseph (Swiss Ephemeris)
- **Database**: MongoDB (test_database)
- **Auth**: Emergent-managed Google OAuth
- **Computation**: Fully deterministic Vedic astrology engine (no AI/ML)

## User Personas
1. **Intimacy Seeker** — Find 1:1 matches with low structural conflict and high repair
2. **Friendship Builder** — Discover compatible behavioral rhythms for lasting bonds
3. **Collab Organizer** — Form 2-6 member teams with complementary force distributions
4. **Jyotish Power User** — Fast computation-derived compatibility outputs

## Core Requirements
- Deterministic computation: Same inputs → always same outputs
- Privacy-first: Raw birth data encrypted, never exposed; only derived intelligence shared
- 13 canon match types with threshold-based classification
- 6 compatibility indices: attraction, friction, stability, power imbalance, repair, structural similarity
- 3 behavioral pillars: Intimacy, Friendship, Collaboration
- Group coherence for Collab Circles (2-6 members)

## What's Been Implemented (Feb 21, 2026)

### Backend (100% MVP)
- ✅ Prism Engine (prism_engine.py): Chart computation, Planetary Force Engine, Pillar Computation, Compatibility Index Engine, Match Type Classification (13 types), Group Coherence
- ✅ Auth: Emergent Google OAuth with session management
- ✅ Profile/Onboarding: Birth data → full profile computation
- ✅ Discover: Filtered match discovery with deterministic ranking
- ✅ Compatibility: Full 6-index breakdown with explanations
- ✅ Connections: Request/Accept/Decline flow
- ✅ Collab Circles: Create, group coherence computation, structured threads
- ✅ Messages: 1:1 text messaging via connections

### Frontend (100% MVP)
- ✅ Landing page (warm paper aesthetic, pastel spectrum, serif headlines)
- ✅ Google OAuth login flow
- ✅ 3-step onboarding (birth data → mode → exposure)
- ✅ Dashboard with PersonCard (radar chart, pillar bars, force grid)
- ✅ Discover module (mode pills, city filter, min score slider)
- ✅ Match detail (6 compatibility indices, radar comparison, explanations)
- ✅ Connections (accepted/pending tabs, accept/decline actions)
- ✅ Collab Circles (create, member selection, coherence metrics)
- ✅ Messages (conversation list, real-time-ish chat)
- ✅ Settings (profile, mode, exposure, privacy)

### Design System
- Warm off-white backgrounds (#F6F3ED, #F4EFE7, #FAF8F4)
- Pastel humanity spectrum (Blush, Peach, Butter, Sage, Sky, Lavender, Dusty Rose)
- Cormorant Garamond serif headings + Manrope sans body
- Paper-like cards with subtle shadows and thin borders

## Testing Results
- Backend: 90.9% pass rate
- Frontend: 95% pass rate
- Overall: 93% pass rate

## Feature Updates (Feb 21, 2026 - Phase 2)
1. **Geolocation Auto-fill**: City search endpoint with 120+ cities, auto-fills lat/lng/timezone on onboarding
2. **Snapshot Sharing**: Immutable compatibility cards at public `/snapshot/{id}` URLs — derived intelligence only, no raw birth data
3. **Exposure Policy Enforcement**: Ghost users hidden from discover, Vibe users show rounded indices, Dynamics users show full data
4. **Time Accuracy Badge**: Shows "Exact Time", "Estimated Time", or "Unknown Time" on PersonCards and MatchCards

## Feature Updates (Feb 21, 2026 - Phase 3)
5. **7th Index — Alignment**: Added and integrated across engine, UI, cards, and archetype deck
6. **Archetype Deck Redesign**: Replaced accordion with flippable card grid (13 dynamics, front/back flip interaction)
7. **Rainbow Index Colors**: Pride-themed palette for 7 compatibility indices, pastel colors for match types
8. **Emotional Weather (Plutchik)**: Integrated Plutchik Wheel emotional states into compatibility views
9. **Profile Claiming Flow**: Registration-through-claim via shared link for pre-seeded profiles
10. **Natal Chart Viewer**: Custom HTML/CSS renderer (not SVG) for maximum visibility
11. **Group Dynamics (Circles)**: Full circle creation, member selection, coherence, role identification
12. **UI/UX Humanization**: Multiple "roast" iterations refining copy, layout, and interaction patterns
13. **Archetype Symbols**: 13 unique minimal geometric SVG symbols for each relationship archetype, integrated across Landing page (ArchetypeDeck), Discover page (PrismCard), MatchDetail (TypePills), MatchTypeProfile (header icon), and Hero Snapshot (badge)

## Prioritized Backlog

### P0 (Critical)
- [ ] Placeholder → Snapshot → Claim flow
- [ ] Exposure policy enforcement at query layer
- [ ] Birth data encryption at rest

### P1 (Important)
- [ ] Daily match generation job
- [ ] Circle thread detail views (poll/deadline for Decide, tasks for Build)
- [ ] Snapshot sharing with claim link
- [ ] Block functionality
- [ ] Geolocation auto-fill for birth coordinates

### P2 (Nice to have)
- [ ] Voice notes in messaging
- [ ] Match type animation/visual identity refinement
- [ ] Profile completion percentage indicator
- [ ] Notification system for connection requests
- [ ] Interaction Context Layer (switch mode per connection)

## Next Tasks
1. Implement Snapshot sharing (derived-only intelligence cards)
2. Add geolocation auto-fill for birth city coordinates
3. Build Exposure policy enforcement at API layer
4. Add daily match generation background job
5. Refine match type visual identity with unique animations per type
