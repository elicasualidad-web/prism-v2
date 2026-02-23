# Prism — Backlog

## Completed

### Phase 1-3 — Core + Identity
- [x] Engine: charts, forces, pillars, indices, match types, group coherence
- [x] Auth (Google OAuth + email/password), onboarding, dashboard, discover, match detail
- [x] Connections, circles, messaging, settings
- [x] Archetype deck, natal chart, emotional weather, profile claiming
- [x] 13 master-triangle archetype symbols

### Phase 4 — Safety
- [x] AES-256 birth data encryption, block functionality, notifications
- [x] Circle threads (polls/tasks), daily match generation
- [x] Public/private profile separation

### Phase 5 — Interactive Intelligence
- [x] Three-Lens Dial everywhere
- [x] Synastry chart overlay
- [x] Deeper pattern engine reader (polarity axes, loop flow, mechanics, stress toggle)
- [x] Report page redesign, discover polarity-first redesign

### Phase 6 — Social Layer
- [x] Compass: physics-based predictive map (hover, selection, intelligence feed)
- [x] Ghost profiles with location picker (Leaflet/OpenStreetMap)
- [x] Ghost invite flow (full engine report + 3 consent choices)
- [x] Wave + Vibe messaging (16 vibes, repair mode, check-in, reflection)
- [x] Share cards (Signature, Dynamic, Insight)
- [x] Profile photos (5 max), interests, bio everywhere
- [x] Messages merged into connections page

### Phase 7 — Engine V2
- [x] Charge index (`charge` field) — energetic ignition between two people
- [x] Resilience index (`resilience` field) — pressure tolerance, zero Stability overlap
- [x] Structural Signature layer (element/modality/axis/tension)
- [x] 13 match types recalculated with all 9 indices
- [x] Neon spectrum index colors
- [x] Night mode (warm charcoal theme)
- [x] Backend fields renamed: activation→charge, containment→resilience

---

## P0 — Critical

### Exposure Policy at Query Layer
- Ghost users hidden from all queries
- Vibe users: rounded indices only
- Needs pre-query filtering for performance/security

### Structural Signatures in All Compatibility Calls
- Currently only main compatibility endpoint passes sig_a/sig_b
- Discover, Compass physics, invite reports need updating

---

## P1 — Important

### X/Twitter OAuth Integration
- Connect account in settings, post share cards to X
- Needs Twitter API keys

### OG Meta Tags
- Share card URLs need og:title, og:image, og:description
- Enables rich previews on social platforms

### SendGrid Email Integration
- Auto-send ghost invite emails
- Needs SendGrid API key + verified sender

---

## P2 — Nice to Have

### Tier 2 Messaging — Metadata Tracking
- Response time, frequency, gaps → real Wave trending
- Currently Tier 1 (chart-only)

### Voice Notes
- Audio recording/playback in chat

### Interaction Context Layer
- Per-connection mode switching

### Time Scrubbing
- Compass timeline slider

### Moment Replay
- "Wave shifted here" highlights in chat history

---

## P3 — Future Vision

### AI-Powered Interpretation
- LLM reports personalized to communication style

### Real-Time Chat (WebSocket)
- Typing indicators, read receipts

### Mobile App (React Native)

### Public API

### Multi-Language (i18n)

---

## Technical Debt
- [ ] server.py ~2600 lines — split into route modules
- [ ] Some compatibility calls missing structural signatures
- [ ] ESLint warnings in Discover useEffect
- [ ] PUT /api/tasks returns raw object inconsistently
