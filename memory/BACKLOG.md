# Prism — Backlog

## Completed

### Phase 1-3 — Core + Identity
- [x] Full computation engine (charts, forces, pillars, 7 indices, match types, group coherence)
- [x] Auth (Google OAuth + email/password), onboarding, dashboard, discover, match detail
- [x] Connections, circles, messaging, settings
- [x] Archetype deck, natal chart viewer, emotional weather, profile claiming
- [x] 13 master-triangle archetype symbols, rainbow index colors

### Phase 4 — Safety
- [x] Birth data encryption at rest (AES-256 Fernet)
- [x] Block functionality, notification system
- [x] Circle threads (polls/tasks), daily match generation
- [x] Public/private profile separation, open discover

### Phase 5 — Interactive Intelligence
- [x] Three-Lens Dial (triangular prism selector everywhere)
- [x] Synastry chart (two-chart overlay + conjunctions)
- [x] Deeper pattern story-driven reader (engine mode)
- [x] Report page redesign (hero truth, progressive narrative)
- [x] Discover polarity-first redesign

### Phase 6 — Social Layer
- [x] Compass: physics-based map with predictive intelligence
- [x] Ghost profiles with location picker
- [x] Ghost invite flow (full report + 3 consent choices)
- [x] Wave + Vibe messaging (16 vibes, repair mode, check-in, reflection)
- [x] Share cards (Signature, Dynamic, Insight)
- [x] Profile photos (5 max), interests, bio on all cards
- [x] Messages merged into connections page

### Phase 7 — Engine V2
- [x] Charge index (activation/ignition)
- [x] Resilience index (containment/pressure tolerance — zero Stability overlap)
- [x] Structural Signature layer (element/modality/axis/tension)
- [x] All 13 match types recalculated with 9 indices
- [x] Neon spectrum index colors
- [x] Night mode

---

## P0 — Critical

### Exposure Policy at Query Layer
- Ghost users should not appear in any query
- Vibe users: rounded indices only
- Currently post-query filtering; needs pre-query for security

### Pass Structural Signatures Through All Compatibility Calls
- Discover, Compass physics, invite reports need sig_a/sig_b
- Currently only main compatibility endpoint passes them

---

## P1 — Important

### X/Twitter OAuth Integration
- Connect account in settings
- Post share cards (Signature, Dynamic, Insight) to X
- Needs Twitter API keys

### OG Meta Tags for Social Previews
- Share card URLs need proper og:title, og:image, og:description
- Server-side rendering or meta injection needed

### SendGrid Email Integration
- Send ghost profile invite emails automatically
- Needs SendGrid API key + verified sender

---

## P2 — Nice to Have

### Tier 2 Messaging — Metadata Tracking
- Track response time, message frequency, gaps
- Enable real Wave trending (currently chart-only Tier 1)
- Feed temporal data into trend indicators

### Voice Notes in Messaging
- Record/send audio, waveform playback

### Interaction Context Layer
- Switch mode per connection (intimacy with one, friendship with another)

### Time Scrubbing for Compass
- Timeline slider showing constellation shifts over time

### Moment Replay in Messaging
- "The wave shifted here" — highlight tension windows

### Message-Level Context Tags
- Long-press to tag: Clarifying / Emotional / Logistics / Repair

---

## P3 — Future Vision

### AI-Powered Interpretation
- LLM-generated reports personalized to communication style

### Real-Time Chat (WebSocket)
- Typing indicators, read receipts

### Mobile App (React Native)
- Push notifications, biometric auth

### Public API
- Developer API for third-party integrations

### Multi-Language Support
- i18n, RTL support

---

## Technical Debt

- [ ] server.py is 2600+ lines — split into route modules
- [ ] Some compatibility calls don't pass structural signatures yet
- [ ] ESLint warnings in Discover useEffect
- [ ] Some archetype accent colors may have been affected by global color replacements
- [ ] PUT /api/tasks returns raw object — inconsistent with other endpoints
