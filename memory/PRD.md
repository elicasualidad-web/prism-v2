# Prism — Product Requirements Document

## Problem Statement

Prism is a relationship intelligence platform. It takes birth data, runs it through a deterministic Vedic astrology engine, and outputs behavioral profiles, compatibility mechanics, friction patterns, alignment scores, and communication guidance. A relationship operating system.

## Architecture

- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Motor (async MongoDB) + pyswisseph
- **Database**: MongoDB
- **Auth**: Emergent-managed Google OAuth + email/password
- **Encryption**: AES-256 Fernet for birth data at rest
- **Computation**: Fully deterministic. No AI/ML.

---

## Engine V2 Specification

### Per-User Computation
1. **Chart**: D1 (Rasi) + D9 (Navamsa) via Swiss Ephemeris, Sidereal/Lahiri/Whole Sign
2. **9 Planetary Forces**: 0-100 per planet. house_weight × dignity × aspects × combustion × D9_modifier
3. **Structural Signature**: element_vector[4], modality_vector[3], axis_delta, internal_tension
4. **3 Pillars**: Closeness (Venus+Moon), Friendship (Mercury+Moon), Build (Sun+Saturn)

### Per-Pair Computation
5. **9 Compatibility Indices**:

| # | Index | Field | Color | Components |
|---|-------|-------|-------|------------|
| 1 | Attraction | `attraction` | #E10600 | Venus↔Mars cross + Moon alignment |
| 2 | Friction | `friction` | #FF5A00 | Weighted Σ\|Δplanet\| × 2.5 |
| 3 | Stability | `stability` | #FFD400 | Saturn alignment + Similarity |
| 4 | Reconnection | `repair` | #7ED321 | Moon + Mercury + Jupiter alignment |
| 5 | Similarity | `structural_similarity` | #00A651 | Pearson correlation of force vectors |
| 6 | Balance | `power_imbalance` | #00C2D1 | Total force asymmetry |
| 7 | Alignment | `alignment` | #2E5BFF | Sun + Jupiter + Saturn + Ketu |
| 8 | Charge | `charge` | #6A00FF | Mars↔Mars + Venus↔Mars + Rahu↔Venus + element_charge |
| 9 | Resilience | `resilience` | #E10098 | Saturn_depth + Moon_depth + (100−Friction) + Ketu_align |

**Overlap audit**: No HIGH. 3 MODERATE (intentional, different purpose).

6. **13 Match Types**: All use 9 indices. Charge + Resilience differentiate:
   - High Heat (Charge≥45, Resilience<55) vs Steady Heat (Resilience≥50)
   - Tension Loop (Charge≥40, Resilience<50) vs We Grow Each Other (Resilience≥45)
   - Side by Side (Charge<55) vs Curious Together (Charge≥30)

7. **Deeper Patterns**: 13 traits → attachment (4) + conflict loop (8) + power + honest truth
8. **Emotional Weather**: Plutchik 8 emotions + 16-vibe taxonomy
9. **Group Coherence**: Pairwise aggregation + role identification

---

## What's Been Implemented

### Session: Feb 23, 2026 — Landing Page + Methodology Full i18n + Language Picker
- **LanguagePicker component**: Created `LanguagePicker.js` with 8-language dropdown (Globe icon), added to Landing page navbar and Methodology page navbar (for non-registered users)
- **Landing page fully translated** (8 languages): Login form, hero snapshot labels (Your Dynamic/Celebrity/Illustrative), 9 indices hover cards (what/how/reads), deeper pattern examples, pipeline section, CTA section, footer
- **ArchetypeDeck (13 dynamics)**: Refactored to use `tRaw()` for dynamic content — name, essence, feels, watch[], tips[], prompt all translated per language  
- **Methodology page**: Key headers and sections translated — title, subtitle, Core Premise, Not Do list, pipeline title, all 9 layer section titles, Determinism, Prism Speaks, Epistemic Honesty, refs label, overlap audit, config lock
- **i18n files**: Added `landing_ext.*`, `dynamics.*`, `methodology.*` sections to all 8 language files (en, es, pt, de, ar, he, ja, zh)
- **I18nContext**: Added `tRaw()` helper for non-string values (arrays, objects)


- **PersonCard.js**: All hardcoded strings use `t()` — section headers (Strongest Signals→Señales, Quiet Areas→Áreas Silenciosas, Under Pressure→Bajo Presión, Best Match Pattern, How You Show Up, Force Profile), planet human names (PLANET_HUMAN), stress move descriptions, time accuracy labels, pillar demand labels, chart toggle
- **LensExplorer.js**: Added `getTranslatedLensData(t)` function that returns fully translated LENS_DATA — name, definition, high/low descriptions, usedFor, range labels, example sentences, driver labels for all 3 lenses
- **LensDial.js**: Uses `getTranslatedLensData(t)`, all UI labels translated (High→Alto, Low→Bajo, Sorts by→Ordena por, Sounds like you, Why this score?)
- **Dashboard.js**: People Near You, Sorted by, Celebrities, Discover All — all use `t()`
- **`en.json`/`es.json`/`pt.json`**: Added `person_card` and `lens` sections with all translations; fixed duplicate `dashboard` key issues


- **MatchDetail.js**: All hardcoded English strings replaced with `t()` — buttons, emotional weather, section headers, index labels, DeeperPatternReader (attachment/loop/power/strengths/signal labels, mechanics row, back button)
- **Report.js**: Score labels (Safety→`t('report.safety')`, Chemistry, Long-term, Recovery) use `t()`
- **`pt.json`**: Complete rewrite with all sections: nav, landing, discover, compass, settings, indices, common, dashboard, match_detail, deeper, match_profile, report, emotions, connections_page, circles, onboarding, invite
- **`compat_translations.json`**: Full `pt` section added (attach_desc, attach_stress, loop_desc, loop_stress, power_dynamic, strengths, risks, honest, scores, loop_flows, match_type_desc for 13 types)
- **`library_translations.json`**: Full `pt` section added (all report body sections: friction_pattern, loops, attraction, make_it_work, breaks_it, core_polarity, power_dynamic, honest_read, one_line_truth, persona, charge_resilience)
- **Tested**: iteration 12, 92%+ success, fixed 'meets'/'Loop:' prefix keys


- **Created `compat_translations.json`**: Spanish translations for all compatibility deeper pattern content — attach_desc, attach_stress, loop_desc, loop_stress, power_dynamic, strengths, risks, honest_truth, loop_flows (all 8 types), match_type_desc for all 13 types (tagline, description, feels_like, struggles, healthy)
- **backend `server.py`**: All hardcoded English strings in the compatibility endpoint now use `_ct()` helper with Spanish translations; loop_type includes `flow_steps`; match_info includes translated feels_like/struggles/healthy
- **MatchDetail.js**: Uses `dp.loop_type.flow_steps` for visual flow diagram; uses translated `match_info` for primary type profile
- **MatchTypeProfile.js**: "When it struggles" / "How to keep it healthy" use `t()` calls
- **Tested**: iterations 5-11, 100% pass rate on all translation checks


- **Created `library_translations.json`**: ~130 Spanish translations covering all 10 report sections (friction_pattern, loops, attraction, make_it_work, breaks_it, core_polarity, power_dynamic, honest_read, one_line_truth, persona)
- **interpretation.py**: `_get_lib(lang)` merges translations at render time; charge_resilience descriptions use translation dict; scores use `_t_score()`; `_build_attachment_line` accepts `lang`
- **EmotionalWeather.js**: Now uses `t()` for "When things feel good" / "When things get tense" labels
- **All body text now translated**: friction pattern steps, attraction bullets, make/break bullets, power dynamic, honest read, one-line truth, charge×resilience descriptions, score values
- **Backend verified**: All sections return Spanish when `?lang=es` passed (curl tested)


- **Root cause fixed**: Frontend never passed current UI language to API calls — backend always read from DB (out of sync with UI state)
- **API calls now pass `?lang=`**: Discover, MatchDetail (compatibility), Report (interpretation) all pass current `lang` from I18nContext
- **Immediate language switching**: Changing language in Settings immediately re-fetches all page data in new language (no save required)
- **Backend endpoints updated**: `/discover`, `/compatibility/{id}`, `/interpretation/{id}` all accept `?lang=` override param
- **Report.js fixed**: Uses `rj.match_type_display || rj.match_type`; all section labels use `t()` — 14/14 Spanish section labels verified
- **LanguageSyncer improved**: Syncs DB language only when UI is at default English AND DB has non-English preference (prevents double-override)
- **es.json**: Added 7 more report section label keys


- **Backend critical bug fixes**: 
  - Fixed `update_profile` function not saving any data to DB (save code was dead code after `return` in `upload_photo`)
  - Fixed `compatibility` endpoint `UnboundLocalError` (`user_lang` used before assignment) causing HTTP 520 on all MatchDetail loads
- **Frontend i18n fixes**:
  - `PrismCard.js`: All discover cards (public and full-profile) now show translated match type labels
  - `MatchDetail.js`: TypePill `displayName` prop added; primary/secondary/tertiary/all 13 shadow toggles use translated names; MatchTypeProfile heading and "What X means" heading translated; loop type in DeeperPatternReader and preview button uses `display` field
  - `SharedView.js`: Match type and loop type labels use `_display` fields; useEffect dep includes `lang`; reads `?lang=` URL param via `useSearchParams()` to override language for public invite links
  - `App.js`: Added `LanguageSyncer` component — syncs user's DB language preference to I18nContext on every login (no manual setting change needed)
  - `es.json`: Added `settings.discovery_mode/exposure/change_password/blocked_users/no_blocked`, full `invite.*` section, `match_detail.synastry_title`, `settings.sign_out`
  - `Settings.js`: Sign Out button now uses `t('settings.sign_out')`
- **Backend**: `compatibility` endpoint returns `secondary_display`, `tertiary_display`, `match_types_display` (all 13 types); invite endpoint always adds `match_type_display` and `loop_type_display` to report



### Phase 1-3: Core + Identity
- Engine, auth, onboarding, all pages
- Archetype deck, natal chart, emotional weather, profile claiming
- 13 master-triangle symbols

### Phase 4: Safety
- AES-256 encryption, blocks, notifications, threads, daily matches
- Public/private profile separation

### Phase 5: Interactive Intelligence
- Three-Lens Dial, synastry chart, deeper pattern engine reader
- Report redesign, discover polarity-first

### Phase 6: Social Layer
- Compass: physics-based predictive relationship map
- Ghost profiles + invite flow with full engine report
- Wave + Vibe messaging (16 vibes, repair mode, check-in, reflection)
- Share cards (Signature, Dynamic, Insight)
- Photos (5 max), interests, bio

### Phase 7: Engine V2
- Charge + Resilience indices (zero overlap with existing)
- Structural Signature layer
- 13 match types recalculated with 9 indices
- Neon spectrum colors, night mode

---

## Design System

### Index Colors (Neon Spectrum)
| # | Index | Color Name | Hex |
|---|-------|-----------|-----|
| 1 | Attraction | Electric Red | #E10600 |
| 2 | Friction | Flame Orange | #FF5A00 |
| 3 | Stability | Solar Yellow | #FFD400 |
| 4 | Reconnection | Neon Lime | #7ED321 |
| 5 | Similarity | Emerald | #00A651 |
| 6 | Balance | Aqua Cyan | #00C2D1 |
| 7 | Alignment | Royal Blue | #2E5BFF |
| 8 | Charge | Violet | #6A00FF |
| 9 | Resilience | Hot Magenta | #E10098 |

### Archetype Accents
Pastel palette: Blush #F4B6B6, Peach #F6C8A8, Butter #F6E6A8, Sage #BFD8C1, Sky #B7D3F2, Lavender #C9C3F5, Dusty Rose #E2B6D5

### Visual Language
- 13 master-triangle geometric symbols (all derived from one equilateral triangle)
- Three-Lens Dial (triangular selector with inner indicator, outer labels)
- Polarity tension bars (Pull/Friction/Ground gradient)
- Physics compass with heat halos and force lines
- Story-driven deeper pattern reader with engine mode (polarity axes, loop flow diagrams, mechanics rows, stress toggle)
- Night mode: warm charcoal (#121418 base, #1A1D22 surface)
### Session: Feb 23, 2026 — Invite Page Full Translation
- Backend: Invite endpoint now translates ALL dynamic fields
- Frontend: All hardcoded strings replaced with t()
- i18n: All 8 languages have complete invite translations

### Session: Feb 24, 2026 — Pair Reading: Copy + UI Overhaul (4 Actions)
- **Action 1 — Intensity Meter**: Compact 5-signal bar (Attraction/Friction/Stability/Charge/Resilience) above the reading sections — "signal before the poetry"
- **Action 2 — Visual Hierarchy**: Section config map gives each section a weight (normal/high/climax); high-weight sections (Psychological, Core Mechanics, Biggest Risk) get a dot accent; Emotional Undercurrent is now a full dark card (visual climax, not just another accordion)
- **Action 3 — Copy Humanization**: `STABILIZES_THROUGH`, `STRESS_PERCEPTION`, `_core_mechanics` traits, `LOOP_PAIR_MECHANICS` undercurrents, `_resolution_conflict` all rewritten — LinkedIn language → lived-experience phrases ("Tonal softness" → "Softens the edge in tense moments")
- **Action 4 — Spacing + Rhythm**: Section `py-5` (was py-7), staggered `animDelay` per section, Biggest Risk gets italic blockquote treatment
- **Dark constellation map canvas**: The physics map now has a deep `#111009` background with radial gradient, dashed orbit rings, glowing node circles, and animated energy lines — matching the SynastryChart dark aesthetic
- **Node styling**: Radial gradient fills with color-coded glow (`box-shadow`) based on heat/friction/stability, dark interior with initial letter
- **Connection lines**: SVG filter glow, animated traveling dots, hover labels in styled dark tooltip
- **Layout**: Playfair Display serif heading, refined pill-shaped deck tabs, refined controls bar with proper borders
- **Insight dock**: Editorial journal style, left-border color coding for sections, proper typography hierarchy
- **People drawer**: Collapsible with ChevronDown/Up toggle, cleaner member rows
- **Empty state**: Centered with soft icon, Playfair Display heading, descriptive subtext
- **SynastryChart.js** (v2): Complete SVG rewrite with dark aesthetic
  - Dual-ring chart: Person A (violet #6A00FF) outer orbit, Person B (amber #FF8C00) inner orbit
  - Colored cross-aspect lines: Conjunction (yellow), Trine (green), Sextile (blue), Square (red), Opposition (pink)
  - Planet hover tooltips with correct sign name derived from 0-indexed sign field
  - Aspect summary list below chart (e.g., "27 aspects · Eli ☽Moon trine Elon ♄Saturn (125.5°)")
- **Bug Fixes**:
  - Fixed lagna_sign `|| 1` bug → now uses `?? 0` (handles Aries ASC correctly)
  - Fixed sign belt rotation → `SIGNS[(i + L) % 12]` (lagna sign at top)
  - Fixed tooltip `p.sign_name` undefined → `signName(p.sign)` from 0-indexed lookup
- **CompatibilityRadar** + SynastryChart side-by-side in equal 2-column grid (370px each)
- Tested: iteration_13.json — 100% pass rate (16/16 tests)

### Synastry Sigil as Dynamic Card Background (Feb 2026)
- **Auto-generation**: `handleGenerateSigil` and sigil `useEffect` moved before early returns in `MatchDetail.js` to comply with React hooks rules
- **Dynamic Type card**: Now uses `sigil?.image_base64` as CSS `backgroundImage` with `bg-black/65` dark overlay
- **Adaptive text**: `tc` color config switches text colors between dark (no sigil) and white/cream (with sigil) for all card elements
- **SIGIL badge**: Top-right badge shows `sigil · {style}` when sigil is loaded
- **SynastrySigilSection**: Unchanged — still shows full image below with regenerate controls
- Tested: iteration_14.json — 100% pass rate (5/5 tests)

### Dashboard Dark Mode (Feb 2026)
- **Full dark mode adaptation** of all Dashboard components using a `T(dark)` theme helper
- `ProfileModeCard`, `ProfileMosaic`, `ExpandedTileContent`, `ReadingCard`, `VedicSection`, and main `Dashboard` all call `useTheme()` and use `T(dark)` for all colors
- Theme: `bg #111009`, `bgCard #1C1A16`, `border #2D2A26`, `text #FAF8F4 / #A8A29C / #6B6560`
- Also: Match page Dynamic Type card banner moved below card, `feels_like` made more prominent, SynastrySigilSection removed

---

## Pending / Roadmap

### P1 Upcoming
- **X (Twitter) Share Integration**: Elegant share card system for Prism Signatures and Dynamic Snapshots
- **OG Meta Tags / Viral Loop**: Rich social preview cards (Snapshot → Claim flow)

### P2 Backlog
- **Interaction Logging**: Manual check-ins, "last contacted" timestamps for temporal Compass trends
- **Unified Symbolic Language**: Expand Methodology page with Master Triangle symbol system

### Future
- Voice notes in messaging
- Real-time chat (WebSockets)
- Mobile app (React Native)
- Public API
- Email notifications

### Technical Debt
- `server.py` is very large (~3000+ lines) — needs refactoring into route modules

