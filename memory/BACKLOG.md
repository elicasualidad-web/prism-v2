# Prism — Backlog

## Completed

### Phase 1 — Core MVP
- [x] Prism Engine (charts, forces, pillars, indices, match types, group coherence)
- [x] Auth (Google OAuth + email/password)
- [x] Onboarding (birth data → profile computation)
- [x] Dashboard with PersonCard
- [x] Discover with mode sorting
- [x] Match detail (7 indices + explanations)
- [x] Connections (request/accept/decline)
- [x] Circles with group coherence
- [x] 1:1 messaging
- [x] Settings

### Phase 2 — Polish
- [x] Geolocation auto-fill (120+ cities)
- [x] Snapshot sharing (immutable public URLs)
- [x] Exposure policy (Ghost/Vibe/Dynamics filtering)
- [x] Time accuracy badges

### Phase 3 — Identity
- [x] 7th index — Alignment
- [x] Archetype Deck (13-card flip grid)
- [x] Rainbow index colors (pride palette)
- [x] Emotional Weather (Plutchik's Wheel)
- [x] Profile claiming flow
- [x] Natal chart viewer (HTML/CSS)
- [x] Group dynamics with role identification
- [x] UI/UX humanization (copy, layout, tone)
- [x] 13 archetype symbols (geometric SVG)

### Phase 4 — Safety & Features
- [x] Birth data encryption at rest (AES-256 Fernet)
- [x] Block functionality (block/unblock, discover filtering)
- [x] In-app notification system (bell, unread, auto-create)
- [x] Circle thread detail views (polls, tasks, messages)
- [x] Daily match generation (4 picks/day)
- [x] Open discover (all users freely discoverable)

### Phase 5 — Interactive Intelligence
- [x] Three-Lens Dial (triangular prism selector everywhere)
- [x] Discover lens sorting with live indicator
- [x] "Why This Score?" expandable breakdown
- [x] Synastry chart (two-chart overlay + conjunctions)
- [x] Deeper patterns on MatchDetail (attachment, conflict, power, truth)
- [x] New logo (rainbow prism triangle)

---

## P0 — Critical (Next Up)

### Snapshot → Claim Flow Refinement
- Polish the shared snapshot → "This is you?" → claim registration flow
- Ensure celebrities require admin approval
- Add claim status tracking UI
- **Why**: Core viral growth mechanism — users share snapshots, recipients claim profiles

### Exposure Policy at Query Layer
- Enforce Ghost/Vibe/Dynamics at the database query level, not just response filtering
- Ghost users should not appear in any query results
- Vibe users should return rounded indices only
- **Why**: Current implementation filters post-query; should be pre-query for performance and security

---

## P1 — Important

### Convert Archetype Symbols to Master Triangle Variations
- Redesign all 13 symbols as variations of a single equilateral triangle
- Each symbol should feel derived from the same geometric system
- Maintain thin-line, no-fill, rounded-join aesthetic
- **Why**: Creates a unified visual language; current symbols are distinct but not cohesive

### Unified Symbolic Language System
- Document the geometric grammar: what triangles, arcs, lines mean
- Apply consistently across archetype deck, match detail, reports
- Create a "Symbol Guide" page
- **Why**: Elevates Prism from a tool to a system with its own visual vocabulary

### Snapshot Sharing with Claim Link
- Generate shareable URLs with embedded claim invitation
- Preview card with match type, indices, and archetype symbol
- OG meta tags for social media previews
- **Why**: Enables organic sharing and user acquisition

---

## P2 — Nice to Have

### Voice Notes in Messaging
- Record and send voice messages in 1:1 conversations
- Waveform visualization during playback
- **Why**: Adds emotional depth to messaging

### Interaction Context Layer
- Switch relationship mode per connection (e.g., "friendship" with one person, "intimacy" with another)
- Display mode-specific insights in match detail
- **Why**: People relate to different people in different ways

### Profile Completion Indicator
- Show percentage of profile completeness
- Prompt for missing data (bio, photo, time accuracy)
- **Why**: Drives engagement and data quality

### Match Type Animations
- Subtle entrance animations per archetype on match detail
- Archetype symbol drawing animation (stroke-dashoffset reveal)
- **Why**: Makes the experience feel alive

### Three-Lens Dial Drag Mode
- Make the dial indicator draggable along triangle edges
- Blend between lens modes for custom sorting weights (e.g., 60% Closeness + 40% Build)
- **Why**: Power-user feature for fine-grained discovery

### Email Notifications
- Optional email digest for new connections, circle activity
- Configurable frequency (instant/daily/weekly)
- **Why**: Re-engagement for dormant users

### Compare Page Enhancements
- Add synastry chart to Compare view
- Side-by-side deeper patterns comparison
- **Why**: Compare already exists but lacks depth

---

## P3 — Future Vision

### AI-Powered Interpretation Upgrade
- Use LLM to generate richer, more contextual interpretation reports
- Personalized language based on user's communication style
- **Why**: Current reports are template-based; AI could make them feel personal

### Real-Time Chat
- WebSocket-based messaging for true real-time communication
- Typing indicators, read receipts
- **Why**: Current polling-based chat is functional but not instant

### Mobile App (React Native)
- Native mobile experience with push notifications
- Biometric auth for birth data access
- **Why**: Relationship tools are inherently mobile-first

### Public API
- Developer API for third-party integrations
- Compatibility widgets for other platforms
- **Why**: Platform extensibility

### Multi-Language Support
- i18n for all user-facing copy
- RTL support for Arabic/Hebrew
- **Why**: Global reach

---

## Technical Debt

- [ ] ESLint warning: Discover.js useEffect missing dependency
- [ ] Console warning: RadialMeter chart width/height -1 on initial load
- [ ] Server.py is 1647 lines — consider splitting into route modules
- [ ] Some seed users have inconsistent birth data (AM/PM flips, bad coordinates)
- [ ] `is_admin` flag on multiple test users — should be single admin
- [ ] PUT /api/tasks returns task object directly — inconsistent with other endpoints
