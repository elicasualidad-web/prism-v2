import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, ArrowLeft, ExternalLink } from 'lucide-react';
import Navigation from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';

const PLANET_DATA = [
  { name: 'Sun', human: 'Direction & Authority', role: 'Governs ego structure, willpower, and sense of purpose. Determines how a person asserts identity in relationships.', color: '#F4B6B6' },
  { name: 'Moon', human: 'Emotional Processing', role: 'Controls emotional receptivity, mood regulation, and subconscious patterns. Primary driver of attachment behavior.', color: '#F6C8A8' },
  { name: 'Mars', human: 'Activation & Desire', role: 'Drives confrontation, physical desire, and assertive action. Determines how conflict is initiated and sustained.', color: '#F6C8A8' },
  { name: 'Mercury', human: 'Articulation & Analysis', role: 'Governs communication clarity, analytical processing, and information exchange. Key to repair capacity.', color: '#F6E6A8' },
  { name: 'Jupiter', human: 'Expansion & Meaning', role: 'Controls growth orientation, meaning-making, and optimism. Stabilizes relationships through shared purpose.', color: '#BFD8C1' },
  { name: 'Venus', human: 'Bonding & Attraction', role: 'Primary driver of relational bonding, aesthetic attraction, and intimacy initiation. Core to the Intimacy pillar.', color: '#B7D3F2' },
  { name: 'Saturn', human: 'Structure & Discipline', role: 'Governs delayed gratification, boundary-setting, and long-term commitment capacity. Anchors stability.', color: '#C9C3F5' },
  { name: 'Rahu', human: 'Intensity & Obsession', role: 'Amplifies desire, creates obsessive focus, and pushes boundaries. Drives friction when misaligned.', color: '#E2B6D5' },
  { name: 'Ketu', human: 'Detachment & Release', role: 'Governs dissolution of attachment, past-pattern recognition, and spiritual detachment.', color: '#F4B6B6' },
];

export default function Methodology() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [openSection, setOpenSection] = useState(null);

  const toggle = (id) => setOpenSection(openSection === id ? null : id);

  const Section = ({ id, title, children }) => (
    <div className="border-b border-[#EAE5DD] last:border-b-0">
      <button onClick={() => toggle(id)} className="w-full text-left py-5 flex items-center justify-between group" data-testid={`method-section-${id}`}>
        <h3 className="text-base font-medium text-[#2D2A26] group-hover:text-[#5C5852] transition-colors">{title}</h3>
        {openSection === id ? <ChevronUp className="w-4 h-4 text-[#8C8882]" /> : <ChevronDown className="w-4 h-4 text-[#8C8882]" />}
      </button>
      {openSection === id && <div className="pb-6 animate-fade-in">{children}</div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="methodology-page">
      {user?.onboarded ? <Navigation /> : (
        <nav className="sticky top-0 z-50 bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <button onClick={() => navigate('/')} className="flex items-center gap-2">
              <img src="https://static.prod-images.emergentagent.com/jobs/bcdf8143-5b2d-4194-9920-54546f363977/images/ef99c5527ce1df72596d1b9f661868d1c03787facf079f26a3420785e31ce2f2.png" alt="Prism" className="h-8 w-8 object-contain" />
              <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
            </button>
            <button onClick={() => navigate(-1)} className="text-sm text-[#5C5852] hover:text-[#2D2A26]">Back</button>
          </div>
        </nav>
      )}

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-12 animate-fade-in">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-6 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
          </button>
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">Engine Methodology</p>
          <h1 className="text-3xl md:text-4xl font-light text-[#2D2A26] tracking-tight leading-tight mb-4">
            What ancient system<br />powers the engine.
          </h1>
          <p className="text-sm text-[#5C5852] leading-relaxed max-w-xl">
            Prism's computation layer is built on <strong>Jyotish</strong> (Vedic astrology) — a 5,000-year-old
            deterministic framework for modeling human behavioral tendencies from astronomical geometry.
            No mysticism. No horoscopes. Just the structural mechanics, extracted and computed.
          </p>
        </div>

        {/* Core Premise */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8 animate-fade-in-delay-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#C9C3F5]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">The Core Premise</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852] leading-relaxed">
            <p>
              Jyotish models planetary positions at the exact moment and location of birth as a <strong>geometric signature</strong> —
              a fixed configuration that maps to behavioral tendencies, emotional patterns, and relational dynamics.
            </p>
            <p>
              This is not "planets cause behavior." It's: <strong>"the astronomical configuration at birth
              correlates with a deterministic set of behavioral force vectors."</strong>
            </p>
            <p>
              Prism extracts these vectors, normalizes them into 0–100 force values, and runs
              compatibility mathematics on them. The astrology is the <em>input layer</em>. The output is
              pure mechanics: indices, thresholds, loops.
            </p>
          </div>
        </div>

        {/* What Prism does NOT do */}
        <div className="bg-[#F4B6B6]/10 border border-[#F4B6B6]/30 rounded-2xl p-6 mb-8 animate-fade-in-delay-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">What Prism Does Not Do</p>
          <ul className="space-y-2 text-sm text-[#5C5852]">
            <li className="flex items-start gap-2"><span className="text-[#F4B6B6] mt-0.5">x</span> Predict the future or specific events</li>
            <li className="flex items-start gap-2"><span className="text-[#F4B6B6] mt-0.5">x</span> Use AI, machine learning, or adaptive algorithms</li>
            <li className="flex items-start gap-2"><span className="text-[#F4B6B6] mt-0.5">x</span> Generate horoscopes, daily readings, or mystical advice</li>
            <li className="flex items-start gap-2"><span className="text-[#F4B6B6] mt-0.5">x</span> Learn from user behavior or adjust weights dynamically</li>
            <li className="flex items-start gap-2"><span className="text-[#F4B6B6] mt-0.5">x</span> Expose raw birth data to anyone — ever</li>
          </ul>
        </div>

        {/* Computation Pipeline */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 rounded-full bg-[#B7D3F2]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Computation Pipeline</h2>
          </div>

          <div className="space-y-0">
            <Section id="layer1" title="Layer 1 — Chart Computation">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>
                  Prism computes a <strong>D1 (Rashi) chart</strong> and <strong>D9 (Navamsa) chart</strong> from birth data
                  using the <strong>Swiss Ephemeris</strong> — the same astronomical engine used by NASA's JPL DE431 ephemeris,
                  accurate to 0.001 arcseconds over thousands of years.
                </p>
                <div className="bg-[#F4EFE7] rounded-xl p-4 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Configuration Lock</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] text-center">
                      <p className="text-xs font-medium text-[#2D2A26]">Sidereal Zodiac</p>
                      <p className="text-[10px] text-[#8C8882]">Fixed to actual star positions</p>
                    </div>
                    <div className="p-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] text-center">
                      <p className="text-xs font-medium text-[#2D2A26]">Lahiri Ayanamsa</p>
                      <p className="text-[10px] text-[#8C8882]">Indian standard (~24° offset)</p>
                    </div>
                    <div className="p-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] text-center">
                      <p className="text-xs font-medium text-[#2D2A26]">Whole Sign Houses</p>
                      <p className="text-[10px] text-[#8C8882]">1 sign = 1 house, no cusps</p>
                    </div>
                  </div>
                </div>
                <p>
                  <strong>Sidereal vs. Tropical:</strong> Western astrology uses the tropical zodiac (tied to Earth's seasons).
                  Vedic uses sidereal (tied to actual constellations). They diverge by ~24° due to Earth's axial precession.
                  Prism uses sidereal because it maps to observable astronomical positions, not seasonal metaphors.
                </p>
                <p>
                  For each of 9 planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu),
                  the engine computes: sign placement, house position, exact degree, retrograde status, and dignity.
                </p>
              </div>
            </Section>

            <Section id="layer2" title="Layer 2 — Planetary Force Engine">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>
                  Raw chart geometry is converted into a <strong>9-dimensional force vector</strong> where each planet
                  receives a normalized strength score (0–100). This is the core abstraction that makes compatibility computable.
                </p>
                <p className="font-medium text-[#2D2A26]">Force computation formula:</p>
                <div className="bg-[#F4EFE7] rounded-xl p-4 font-mono text-xs space-y-1 text-[#5C5852]">
                  <p>pre_aspect = (house_weight × dignity_multiplier) + functional_rulership</p>
                  <p>D1_raw = pre_aspect + aspect_aggregate</p>
                  <p>after_combustion = D1_raw × combustion_multiplier</p>
                  <p>final_strength = after_combustion × D9_modifier</p>
                  <p>normalized = clamp(0, 100, scale(final_strength))</p>
                </div>
                <p><strong>What each factor means:</strong></p>
                <ul className="space-y-1.5 ml-4">
                  <li><strong>House weight</strong> — Angular houses (1,4,7,10) amplify; dusthana houses (6,8,12) diminish.</li>
                  <li><strong>Dignity</strong> — Exaltation (1.40x), own sign (1.25x), debilitation (0.65x). How "comfortable" a planet is.</li>
                  <li><strong>Aspects</strong> — Planetary aspects (standard Jyotish) add or subtract force based on angular relationships.</li>
                  <li><strong>Combustion</strong> — Planets too close to the Sun lose up to 50% force.</li>
                  <li><strong>D9 modifier</strong> — The Navamsa chart refines D1 strength (0.85x to 1.15x).</li>
                </ul>
              </div>
            </Section>

            <Section id="planets" title="The 9 Planetary Forces">
              <div className="space-y-3">
                {PLANET_DATA.map(p => (
                  <div key={p.name} className="flex items-start gap-3 p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                    <span className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <div>
                      <p className="text-sm font-medium text-[#2D2A26]">{p.human} <span className="text-[10px] text-[#8C8882] font-mono">({p.name})</span></p>
                      <p className="text-xs text-[#5C5852] mt-0.5">{p.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="layer3" title="Layer 3 — Behavioral Pillars">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>
                  The 9-planet force vector is aggregated into <strong>3 behavioral pillars</strong> using weighted linear combinations.
                  Each pillar represents a domain of relational behavior.
                </p>
                <div className="grid md:grid-cols-3 gap-3">
                  {[
                    { name: 'Intimacy', formula: '0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu', desc: 'Bonding demand, emotional depth capacity, desire for closeness.' },
                    { name: 'Friendship', formula: '0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn', desc: 'Social processing speed, companionship rhythm, group compatibility.' },
                    { name: 'Collaboration', formula: '0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter', desc: 'Structural output capacity, leadership drive, task-oriented partnership.' },
                  ].map(p => (
                    <div key={p.name} className="bg-[#F4EFE7] rounded-xl p-4">
                      <p className="text-sm font-medium text-[#2D2A26] mb-1">{p.name}</p>
                      <p className="text-[10px] font-mono text-[#8C8882] mb-2">{p.formula}</p>
                      <p className="text-xs text-[#5C5852]">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Section>

            <Section id="layer4" title="Layer 4 — Compatibility Indices">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>When two users are compared, 6 compatibility indices are computed:</p>
                <div className="space-y-2">
                  {[
                    { name: 'Attraction', method: 'Venus-Mars cross-polarity + Moon alignment', desc: 'Measures magnetic pull between two force profiles.' },
                    { name: 'Friction', method: 'Weighted divergence across all 9 planets', desc: 'Measures activation-planet misalignment. Higher = more tension.' },
                    { name: 'Stability', method: 'Saturn balance + Pearson structural correlation', desc: 'Measures long-term structural compatibility.' },
                    { name: 'Power Imbalance', method: 'Total force magnitude asymmetry', desc: 'Measures dominance asymmetry. Higher = one partner holds more structural weight.' },
                    { name: 'Repair', method: 'Moon-Mercury-Jupiter alignment', desc: 'Measures capacity to recover from conflict.' },
                    { name: 'Structural Similarity', method: 'Pearson correlation of 9-planet force vectors', desc: 'Measures how similar two profiles are in shape (not magnitude).' },
                  ].map(idx => (
                    <div key={idx.name} className="flex items-start gap-3 p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                      <div>
                        <p className="text-sm font-medium text-[#2D2A26]">{idx.name}</p>
                        <p className="text-[10px] font-mono text-[#8C8882]">{idx.method}</p>
                        <p className="text-xs text-[#5C5852] mt-0.5">{idx.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Section>

            <Section id="layer5" title="Layer 5 — Match Type Classification">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>
                  The 6 indices are evaluated against <strong>13 threshold-locked match type definitions</strong>.
                  Each type requires specific index combinations. The classifier is deterministic:
                  same indices always produce the same type.
                </p>
                <p>
                  Types are evaluated in canonical order (first match wins). If no type's thresholds are met,
                  the closest match by Euclidean distance is assigned as fallback.
                </p>
                <p>
                  The 13 types range from <strong>Steady Heat</strong> (rare, high everything) to <strong>Tension Loop</strong> (high
                  friction, low stability). Each type has documented failure modes and success conditions.
                </p>
              </div>
            </Section>

            <Section id="layer6" title="Layer 6 — Interpretation Engine">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>
                  The final layer computes <strong>13 behavioral traits</strong> per person (Bonding Depth, Exclusivity Need,
                  Emotional Sensitivity, etc.), classifies <strong>attachment style</strong> (anxious/avoidant/secure/mixed),
                  and identifies the <strong>friction loop type</strong> (8 patterns: pursuer-withdrawer, hot-cold, volatility, etc.).
                </p>
                <p>
                  All sentence selection is <strong>deterministic</strong> via FNV-1a hashing — same inputs always produce
                  the same report text. No AI generation. No randomness. A fixed rule table maps index patterns
                  to pre-written structured explanations.
                </p>
              </div>
            </Section>

            <Section id="layer7" title="Emotional Weather">
              <div className="space-y-5 text-sm text-[#5C5852]">
                <p className="text-[10px] text-[#8C8882]">Based on Plutchik's Wheel of Emotions</p>

                <p>
                  Every connection has an emotional climate.
                </p>
                <p>
                  This layer translates your scores into the feelings that tend to dominate
                  the relationship — not just how strong it is, but <strong>how it feels</strong>.
                </p>

                {/* The 8 Emotions — as felt experience */}
                <div className="bg-[#F4EFE7] rounded-xl p-4">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">The 8 Emotions</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      { name: 'Joy', color: '#F6E6A8', meaning: 'Feels good to be here.' },
                      { name: 'Trust', color: '#BFD8C1', meaning: 'Feels safe and steady.' },
                      { name: 'Fear', color: '#C9C3F5', meaning: 'Feels unstable or uncertain.' },
                      { name: 'Surprise', color: '#B7D3F2', meaning: 'Feels unpredictable or tense.' },
                      { name: 'Sadness', color: '#93B8E0', meaning: 'Feels distant or emotionally low.' },
                      { name: 'Disgust', color: '#E2B6D5', meaning: 'Feels misaligned or quietly resentful.' },
                      { name: 'Anger', color: '#F4B6B6', meaning: 'Feels reactive or heated.' },
                      { name: 'Anticipation', color: '#F6C8A8', meaning: 'Feels charged or future-focused.' },
                    ].map(e => (
                      <div key={e.name} className="p-3 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4]">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: e.color }} />
                          <span className="text-xs font-medium text-[#2D2A26]">{e.name}</span>
                        </div>
                        <p className="text-xs text-[#5C5852] italic">{e.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Two states */}
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="bg-[#BFD8C1]/10 border border-[#BFD8C1]/20 rounded-xl p-4">
                    <p className="text-sm font-medium text-[#2D2A26] mb-2">When it's working</p>
                    <p className="text-xs text-[#5C5852] leading-relaxed">
                      When things are going well, which emotions lead?
                      Stable pairs tend to show more Joy and Trust.
                      Newer or intense dynamics often show Anticipation.
                    </p>
                  </div>
                  <div className="bg-[#F4B6B6]/8 border border-[#F4B6B6]/20 rounded-xl p-4">
                    <p className="text-sm font-medium text-[#2D2A26] mb-2">Under stress</p>
                    <p className="text-xs text-[#5C5852] leading-relaxed">
                      When pressure hits, which emotions rise?
                      Fear, Anger, or Sadness may surface —
                      depending on attachment style and conflict habits.
                    </p>
                  </div>
                </div>

                {/* What makes it shift */}
                <div>
                  <p className="font-medium text-[#2D2A26] mb-2">What makes it shift</p>
                  <p className="mb-3">Emotional weather changes based on two things:</p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#F6C8A8]" />
                      <span><strong>Conflict habits</strong> — Some patterns create volatility. Others dampen it.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#E2B6D5]" />
                      <span><strong>Attachment style</strong> — Anxious pairings amplify stress emotions. Secure pairings stabilize them.</span>
                    </li>
                  </ul>
                </div>

                {/* Emotional Blends */}
                <div>
                  <p className="font-medium text-[#2D2A26] mb-2">Emotional blends</p>
                  <p className="mb-3">
                    When two strong emotions sit next to each other, they create a texture.
                  </p>
                  <p className="mb-4 italic">
                    Joy + Trust feels like Love.<br />
                    Fear + Surprise feels like Awe.<br />
                    Anger + Anticipation feels like Aggression.
                  </p>
                  <p className="mb-4">
                    Blends tell you what the experience <em>feels like</em> — not just what the ingredients are.
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      { blend: 'Love', formula: 'Joy + Trust' },
                      { blend: 'Optimism', formula: 'Anticipation + Joy' },
                      { blend: 'Submission', formula: 'Trust + Fear' },
                      { blend: 'Awe', formula: 'Fear + Surprise' },
                      { blend: 'Disapproval', formula: 'Surprise + Sadness' },
                      { blend: 'Remorse', formula: 'Sadness + Disgust' },
                      { blend: 'Contempt', formula: 'Disgust + Anger' },
                      { blend: 'Aggression', formula: 'Anger + Anticipation' },
                    ].map(d => (
                      <div key={d.blend} className="text-center p-2.5 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4]">
                        <p className="text-xs font-medium text-[#2D2A26]">{d.blend}</p>
                        <p className="text-[10px] text-[#8C8882]">{d.formula}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* The result */}
                <div className="bg-[#F4EFE7] rounded-xl p-5">
                  <p className="text-sm text-[#2D2A26] leading-relaxed">
                    The result isn't just scores. It's a readable emotional map.
                  </p>
                  <p className="text-sm text-[#5C5852] mt-2 italic">
                    "When it's working, this feels like Love + Optimism.<br />
                    Under stress, it shifts toward Sadness."
                  </p>
                  <p className="text-xs text-[#8C8882] mt-2">
                    Same data. Human translation.
                  </p>
                </div>
              </div>
            </Section>
          </div>
        </div>

        {/* Determinism guarantee */}
        <div className="bg-[#BFD8C1]/15 border border-[#BFD8C1]/30 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#BFD8C1]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Determinism Guarantee</h2>
          </div>
          <div className="space-y-2 text-sm text-[#5C5852]">
            <p>Every computation in Prism is deterministic and reproducible:</p>
            <ul className="space-y-1.5 ml-4">
              <li>Same birth data → same planetary forces → same pillars → same indices → same match type → same report. Always.</li>
              <li>No runtime mutation. No adaptive learning. No population-based normalization.</li>
              <li>All formula coefficients are version-locked. If they change, all profiles are recomputed explicitly.</li>
              <li>Results are identical across devices, sessions, and time.</li>
            </ul>
          </div>
        </div>

        {/* Why Vedic */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#F6E6A8]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Why Vedic, Not Western?</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852]">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Sidereal (Vedic) — What Prism Uses</p>
                <ul className="space-y-1 text-xs">
                  <li>Fixed to actual star positions</li>
                  <li>Observable and astronomically verifiable</li>
                  <li>Accounts for Earth's axial precession</li>
                  <li>Consistent framework across millennia</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Tropical (Western) — Not Used</p>
                <ul className="space-y-1 text-xs">
                  <li>Tied to Earth's seasons, not stars</li>
                  <li>Diverges ~24° from actual positions</li>
                  <li>Your "sign" may differ from observable sky</li>
                  <li>Useful for seasonal psychology, not structural mapping</li>
                </ul>
              </div>
            </div>
            <p>
              Prism chose sidereal because the goal is <strong>structural mechanics from astronomical geometry</strong>,
              not seasonal personality typing. The sidereal zodiac maps to what's actually in the sky.
            </p>
          </div>
        </div>

        {/* Language Governance */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#F6C8A8]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">How Prism Speaks</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852]">
            <p>
              The engine is deterministic. The language is deliberately <strong>probabilistic</strong>.
              Prism presents structure, not identity. It reflects dominant expression, not fixed personality.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-[#BFD8C1]/10 border border-[#BFD8C1]/20 rounded-xl p-4">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Prism says</p>
                <ul className="space-y-1 text-xs">
                  <li>"Friction is elevated."</li>
                  <li>"Stability tends to hold at baseline."</li>
                  <li>"Reactivity increases under pressure."</li>
                  <li>"With pacing, volatility softens."</li>
                </ul>
              </div>
              <div className="bg-[#F4B6B6]/8 border border-[#F4B6B6]/20 rounded-xl p-4">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Prism never says</p>
                <ul className="space-y-1 text-xs">
                  <li>"You are reactive."</li>
                  <li>"This is destined to fail."</li>
                  <li>"You should change this."</li>
                  <li>"You always avoid conflict."</li>
                </ul>
              </div>
            </div>
            <p>
              <strong>Structure carries the behavior. The person retains agency.</strong> Every insight
              is framed as a structural condition — not a character judgment.
            </p>
          </div>
        </div>

        {/* Epistemic honesty */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#8C8882]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Epistemic Honesty</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852]">
            <p>
              Prism does not claim that planetary positions <em>cause</em> behavior. There is no peer-reviewed
              evidence for a causal mechanism between celestial geometry and human psychology.
            </p>
            <p>
              What Prism claims: <strong>Jyotish provides a deterministic, structured framework for modeling
              behavioral tendencies</strong> — and when that framework is computed precisely, it produces
              compatibility outputs that are consistent, explainable, and useful for understanding relational dynamics.
            </p>
            <p>
              The value is in the <em>structure</em>, not the metaphysics. The same way a personality test
              models behavior through a questionnaire framework, Prism models behavior through an
              astronomical framework. Both are models. Neither is physics.
            </p>
            <p className="font-medium text-[#2D2A26]">
              Use Prism as a structured lens for understanding dynamics — not as a prediction engine for life outcomes.
            </p>
          </div>
        </div>

        {/* Technical refs */}
        <div className="text-xs text-[#8C8882] space-y-1 mb-8">
          <p className="font-mono uppercase tracking-wider text-[10px] mb-2">Technical References</p>
          <p>Swiss Ephemeris: astro.com/swisseph — NASA JPL DE431, 0.001 arcsecond precision</p>
          <p>Lahiri Ayanamsa: Indian Calendar Reform Committee (1952), Spica-aligned</p>
          <p>Jyotish house system: Whole Sign (Rashi = House), no quadrant subdivision</p>
          <p>Planetary aspects: Parashari special aspects (Mars 4/8, Jupiter 5/9, Saturn 3/10)</p>
          <p>Engine version: v1.1.0 — all coefficients version-locked and documented</p>
        </div>
      </main>
    </div>
  );
}
