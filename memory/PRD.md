# Prism — Product Requirements Document

## Problem Statement

Prism is a relationship intelligence platform. It takes birth data, runs it through a deterministic Vedic astrology (Jyotish) engine, and outputs behavioral profiles, compatibility mechanics, friction patterns, alignment scores, and communication guidance. Not a swipe app. Not just astrology. A relationship operating system.

## Architecture

- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Motor (async MongoDB) + pyswisseph (Swiss Ephemeris)
- **Database**: MongoDB
- **Auth**: Emergent-managed Google OAuth + email/password for seed users
- **Encryption**: AES-256 Fernet for birth data at rest
- **Computation**: Fully deterministic Vedic astrology engine (no AI/ML)

## User Personas

1. **Intimacy Seeker** — Find 1:1 matches with low structural conflict and high repair
2. **Friendship Builder** — Discover compatible behavioral rhythms for lasting bonds
3. **Collab Organizer** — Form 2-6 member teams with complementary force distributions
4. **Jyotish Power User** — Fast computation-derived compatibility outputs

## Core Requirements

- Deterministic computation: Same inputs always produce same outputs
- Privacy-first: Raw birth data encrypted (AES-256), never exposed; only derived intelligence shared
- 13 canon match types with threshold-based classification
- 7 compatibility indices: Attraction, Friction, Stability, Power Balance, Reconnection, Similarity, Alignment
- 3 behavioral pillars: Closeness (Intimacy), Friendship Pace, Build Together (Collaboration)
- Group coherence for Collab Circles (2-7 members)
- Deeper patterns: Attachment styles, conflict loops, power dynamics, honest truth

## Engine Specification

### Planetary Force Engine
- 9 planets: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu
- Swiss Ephemeris (pyswisseph) with Sidereal zodiac, Lahiri ayanamsa, Whole Sign houses
- D1 (Rasi) + D9 (Navamsa) charts computed
- Force = weighted combination of house placement, dignity, aspects, D9 modifier
- Normalized 0-100 per planet

### Compatibility Indices (7)
1. **Attraction** — Venus/Mars cross-correlation + Moon harmony
2. **Friction** — Mars/Saturn opposition + Rahu triggers
3. **Stability** — Saturn/Jupiter structural overlap
4. **Reconnection (Repair)** — Moon/Venus recovery potential
5. **Similarity** — Pearson correlation of full force vectors
6. **Power Balance** — Weighted divergence of Sun/Mars/Saturn
7. **Alignment** — Jupiter/Saturn/Sun goal concordance

### Match Type Classification (13)
Steady Heat, Same Rhythm, Built Over Time, High Heat, Feels Natural, Uneven Ground, Curious Together, We Find Our Way Back, Side by Side, Dreamer & Doer, Tension Loop, We Grow Each Other, Handle with Care

### Deeper Patterns
- **Attachment Style**: Secure-leaning, Anxious-leaning, Avoidant-leaning, Fearful-avoidant (computed from traits)
- **Conflict Loop**: Volatility, Hot/Cold, Pursuer/Withdrawer, Power Strain, Mirror Amplification, High Harmony, Over-Structured, Low Signal
- **Power Dynamic**: Even / Slight tilt / Uneven (from power_imbalance index)
- **What Strengthens/Weakens**: Computed from index thresholds
- **Honest Truth**: Personalized narrative from index combination

### Behavioral Pillars (3)
- **Closeness** — Venus + Moon weighted (intimacy drive)
- **Friendship Pace** — Mercury + Jupiter weighted (social rhythm)
- **Build Together** — Saturn + Mars + Sun weighted (collaboration drive)

### Group Coherence
- Mean attraction, friction, repair across all pairs
- Stability risk, power imbalance detection
- Role identification: Anchor (highest avg stability), Spark (highest avg friction)
- Strongest bond, hottest edge, weakest repair pair

## Features Implemented

### Phase 1 — Core MVP
- Prism Engine with all computations
- Google OAuth + email/password auth
- Onboarding (birth data → profile)
- Dashboard with PersonCard
- Discover with mode-based sorting
- Match detail with 7 indices
- Connections (request/accept/decline)
- Circles with group coherence
- 1:1 messaging
- Settings

### Phase 2 — Polish
- Geolocation auto-fill (120+ cities)
- Snapshot sharing (immutable, public)
- Exposure policy enforcement (Ghost/Vibe/Dynamics)
- Time accuracy badges

### Phase 3 — Identity
- 7th index (Alignment)
- Archetype Deck (13-card flip grid)
- Rainbow index colors (pride palette)
- Emotional Weather (Plutchik's Wheel)
- Profile claiming flow
- Natal chart viewer (HTML/CSS renderer)
- Group dynamics with roles
- UI/UX humanization (multiple roast iterations)
- 13 archetype symbols (geometric SVG)

### Phase 4 — Safety & Features
- Birth data encryption at rest (AES-256 Fernet, 108 records migrated)
- Block functionality (block/unblock, discover filtering, connection removal)
- In-app notification system (bell, unread count, auto-notifications)
- Circle thread detail views (polls for Decide, tasks for Build, messages)
- Daily match generation (4 picks/day, deterministic per user+date)

### Phase 5 — Interactive Intelligence
- Three-Lens Dial (triangular prism selector on Landing, Dashboard, Discover)
- Discover lens sorting preview with live mode switching
- "Why This Score?" expandable planet driver breakdown
- Synastry chart (two-chart overlay with conjunction detection)
- Deeper patterns surfaced on MatchDetail (attachment, conflict, power, truth)

## Design System

### Colors
- Backgrounds: #F6F3ED (warm), #F4EFE7 (muted), #FAF8F4 (paper)
- Index palette (rainbow): Red, Orange, Green, Blue, Purple, Pink, Gold
- Archetype accents: Pastel spectrum (Blush, Peach, Butter, Sage, Sky, Lavender, Dusty Rose)

### Components
- Paper-like cards with subtle shadows and thin borders
- 13 geometric SVG archetype symbols (triangle/arc language)
- Three-Lens Dial: triangular selector with animated indicator
- Flip cards for archetype deck
- HTML/CSS natal chart (not SVG)
- Synastry overlay with conjunction highlighting

### Interaction Patterns
- Lens switching morphs panel content (definition, high/low, examples)
- "Why this score?" progressive disclosure
- Notification bell with dropdown
- Block/unblock on match detail
- Poll voting with progress bars
- Task completion toggle
