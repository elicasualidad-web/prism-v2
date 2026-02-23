import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import Navigation from '../components/Navigation';
import LanguagePicker from '../components/LanguagePicker';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';

const PLANET_DATA = [
  { name: 'Sun', human: 'Direction & Authority', role: 'Governs ego structure, willpower, and sense of purpose. Determines how a person asserts identity in relationships.', color: '#E10600' },
  { name: 'Moon', human: 'Emotional Processing', role: 'Controls emotional receptivity, mood regulation, and subconscious patterns. Primary driver of attachment behavior.', color: '#FF5A00' },
  { name: 'Mars', human: 'Activation & Desire', role: 'Drives confrontation, physical desire, and assertive action. Key to Charge index.', color: '#FFD400' },
  { name: 'Mercury', human: 'Articulation & Analysis', role: 'Governs communication clarity, analytical processing, and information exchange. Key to repair capacity.', color: '#7ED321' },
  { name: 'Jupiter', human: 'Expansion & Meaning', role: 'Controls growth orientation, meaning-making, and optimism. Stabilizes through shared purpose.', color: '#00A651' },
  { name: 'Venus', human: 'Bonding & Attraction', role: 'Primary driver of relational bonding and intimacy initiation. Core to the Closeness pillar.', color: '#00C2D1' },
  { name: 'Saturn', human: 'Structure & Discipline', role: 'Governs boundary-setting and long-term commitment. Anchors Stability and Resilience.', color: '#2E5BFF' },
  { name: 'Rahu', human: 'Intensity & Obsession', role: 'Amplifies desire, creates obsessive focus. Drives Charge when paired with Venus or Mars.', color: '#6A00FF' },
  { name: 'Ketu', human: 'Detachment & Release', role: 'Governs dissolution of attachment and past-pattern recognition. Key to Resilience (release valve).', color: '#E10098' },
];

export default function Methodology() {
  const { user } = useAuth();
  const { t } = useI18n();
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
              <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
              <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
            </button>
            <div className="flex items-center gap-3">
              <LanguagePicker />
              <button onClick={() => navigate(-1)} className="text-sm text-[#5C5852] hover:text-[#2D2A26]">{t('methodology.back')}</button>
            </div>
          </div>
        </nav>
      )}

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-12 animate-fade-in">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-6 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
          </button>
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">Engine V2 Methodology</p>
          <h1 className="text-3xl md:text-4xl font-light text-[#2D2A26] tracking-tight leading-tight mb-4">
            9 layers of computation.<br />Zero AI. Pure mechanics.
          </h1>
          <p className="text-sm text-[#5C5852] leading-relaxed max-w-xl">
            Prism's engine is built on <strong>Jyotish</strong> (Vedic astrology) — a deterministic framework for modeling behavioral tendencies from astronomical geometry. No mysticism. No horoscopes. Structural mechanics, extracted and computed.
          </p>
        </div>

        {/* Core Premise */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8 animate-fade-in-delay-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#6A00FF]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">The Core Premise</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852] leading-relaxed">
            <p>Jyotish models planetary positions at the exact moment and location of birth as a <strong>geometric signature</strong> — a fixed configuration that maps to behavioral tendencies.</p>
            <p>This is not "planets cause behavior." It's: <strong>"the astronomical configuration at birth correlates with a deterministic set of behavioral force vectors."</strong></p>
            <p>Prism extracts these vectors, normalizes them into 0–100 force values, computes structural signatures, and runs 9-index compatibility mathematics. The astrology is the <em>input layer</em>. The output is pure mechanics.</p>
          </div>
        </div>

        {/* What Prism does NOT do */}
        <div className="bg-[#E10600]/10 border border-[#E10600]/30 rounded-2xl p-6 mb-8 animate-fade-in-delay-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">What Prism Does Not Do</p>
          <ul className="space-y-2 text-sm text-[#5C5852]">
            <li className="flex items-start gap-2"><span className="text-[#E10600] mt-0.5">x</span> Predict the future or specific events</li>
            <li className="flex items-start gap-2"><span className="text-[#E10600] mt-0.5">x</span> Use AI, machine learning, or adaptive algorithms</li>
            <li className="flex items-start gap-2"><span className="text-[#E10600] mt-0.5">x</span> Generate horoscopes, daily readings, or mystical advice</li>
            <li className="flex items-start gap-2"><span className="text-[#E10600] mt-0.5">x</span> Learn from user behavior or adjust weights dynamically</li>
            <li className="flex items-start gap-2"><span className="text-[#E10600] mt-0.5">x</span> Expose raw birth data to anyone — ever</li>
          </ul>
        </div>

        {/* 9-Layer Pipeline */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 rounded-full bg-[#00C2D1]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">The 9-Layer Pipeline</h2>
          </div>
          <div className="space-y-0">

            <Section id="layer1" title="Layer 1 — Chart Computation">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>Computes <strong>D1 (Rashi)</strong> and <strong>D9 (Navamsa)</strong> charts using the <strong>Swiss Ephemeris</strong> — NASA JPL DE431, accurate to 0.001 arcseconds.</p>
                <div className="bg-[#F4EFE7] rounded-xl p-4">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Configuration Lock</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Sidereal Zodiac', desc: 'Fixed to actual star positions' },
                      { label: 'Lahiri Ayanamsa', desc: 'Indian standard (~24° offset)' },
                      { label: 'Whole Sign Houses', desc: '1 sign = 1 house, no cusps' },
                    ].map(c => (
                      <div key={c.label} className="p-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] text-center">
                        <p className="text-xs font-medium text-[#2D2A26]">{c.label}</p>
                        <p className="text-[10px] text-[#8C8882]">{c.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <p>For each of 9 planets: sign, house, degree, retrograde status, dignity (exalted → debilitated).</p>
              </div>
            </Section>

            <Section id="layer2" title="Layer 2 — Planetary Force Engine">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>Chart geometry → <strong>9-dimensional force vector</strong> (0–100 per planet).</p>
                <div className="bg-[#F4EFE7] rounded-xl p-4 font-mono text-xs space-y-1 text-[#5C5852]">
                  <p>force = house_weight × dignity × (base + aspects) − combustion × D9_modifier</p>
                  <p>normalized = clamp(0, 100, scale(force))</p>
                </div>
                <ul className="space-y-1.5 ml-4 text-xs">
                  <li><strong>House</strong> — Kendra (1,4,7,10) = 1.25×, Trikona (1,5,9) = 1.20×, Dusthana (6,8,12) = 0.85×</li>
                  <li><strong>Dignity</strong> — Exalted 1.40×, Own 1.25×, Debilitated 0.65×</li>
                  <li><strong>Combustion</strong> — Planets within Sun's orb lose force (Mercury 14°, Venus 10°, Mars 8°)</li>
                  <li><strong>D9 modifier</strong> — Navamsa dignity refines D1 strength (0.85× to 1.15×)</li>
                </ul>
              </div>
            </Section>

            <Section id="layer3" title="Layer 3 — Structural Signature (V2)">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>Per-user geometric fingerprint computed from chart + forces:</p>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    { label: 'Element Vector', desc: 'Fire / Earth / Air / Water distribution — how much force sits in each element', example: 'Ali: Earth 42%, Water 30%, Fire 17%, Air 11%' },
                    { label: 'Modality Vector', desc: 'Cardinal / Fixed / Mutable distribution — behavioral orientation', example: 'Ali: Mutable 39%, Fixed 31%, Cardinal 30%' },
                    { label: 'Axis Delta', desc: 'Public vs private tension — |Sun force − Moon force|', example: 'High = tension between public identity and inner world' },
                    { label: 'Internal Tension', desc: 'Drive vs restraint — |Mars force − Saturn force|', example: 'Low = Mars ≈ Saturn, balanced action/structure' },
                  ].map(s => (
                    <div key={s.label} className="bg-[#F4EFE7] rounded-xl p-3">
                      <p className="text-xs font-medium text-[#2D2A26] mb-1">{s.label}</p>
                      <p className="text-[10px] text-[#5C5852] mb-1">{s.desc}</p>
                      <p className="text-[9px] text-[#8C8882] italic">{s.example}</p>
                    </div>
                  ))}
                </div>
                <p>Element differences between two people feed the <strong>Charge</strong> index — opposite elements create energetic spark.</p>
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

            <Section id="layer4" title="Layer 4 — Behavioral Pillars">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>Forces aggregated into <strong>3 behavioral domains</strong> via weighted linear combinations:</p>
                <div className="grid md:grid-cols-3 gap-3">
                  {[
                    { name: 'Closeness', formula: '0.30×Venus + 0.25×Moon + 0.20×Mars + 0.15×Jupiter + 0.10×Rahu', desc: 'Emotional depth, 1:1 bonding drive.' },
                    { name: 'Friendship', formula: '0.30×Mercury + 0.25×Moon + 0.20×Jupiter + 0.15×Venus + 0.10×Saturn', desc: 'Social rhythm, platonic ease.' },
                    { name: 'Build', formula: '0.30×Sun + 0.25×Saturn + 0.20×Mercury + 0.15×Mars + 0.10×Jupiter', desc: 'Collaboration, goal execution.' },
                  ].map(p => (
                    <div key={p.name} className="bg-[#F4EFE7] rounded-xl p-4">
                      <p className="text-sm font-medium text-[#2D2A26] mb-1">{p.name}</p>
                      <p className="text-[9px] font-mono text-[#8C8882] mb-2">{p.formula}</p>
                      <p className="text-xs text-[#5C5852]">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Section>

            <Section id="layer5" title="Layer 5 — 9 Compatibility Indices">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>When two users are compared, <strong>9 indices</strong> are computed — each measuring a distinct relational dimension:</p>
                <div className="space-y-2">
                  {[
                    { name: 'Attraction', color: '#E10600', method: 'Venus↔Mars cross-polarity + Moon alignment', desc: 'How strong the pull is.' },
                    { name: 'Friction', color: '#FF5A00', method: 'Weighted divergence across all 9 planets', desc: 'How easily you trigger each other.' },
                    { name: 'Stability', color: '#FFD400', method: 'Saturn alignment + Pearson structural correlation', desc: 'How grounded the connection feels.' },
                    { name: 'Reconnection', color: '#7ED321', method: 'Moon + Mercury + Jupiter alignment', desc: 'Recovery speed after conflict.' },
                    { name: 'Similarity', color: '#00A651', method: 'Pearson correlation of 9-planet force vectors', desc: 'How alike your inner patterns are.' },
                    { name: 'Balance', color: '#00C2D1', method: 'Total force magnitude asymmetry', desc: 'Whether the dynamic feels equal.' },
                    { name: 'Alignment', color: '#2E5BFF', method: 'Sun + Jupiter + Saturn + Ketu concordance', desc: 'Do you want the same future?' },
                    { name: 'Charge', color: '#6A00FF', method: 'Mars↔Mars amplification + Venus↔Mars + Rahu↔Venus + element charge (structural signature)', desc: 'How much energetic ignition. Not the same as Attraction — Attraction is pull, Charge is voltage.' },
                    { name: 'Resilience', color: '#E10098', method: 'Saturn depth + Moon depth + (100−Friction) + Ketu alignment', desc: 'How much pressure before breaking. Not the same as Stability — Stability is alignment, Resilience is structural mass.' },
                  ].map(idx => (
                    <div key={idx.name} className="flex items-start gap-3 p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                      <span className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: idx.color }} />
                      <div>
                        <p className="text-sm font-medium text-[#2D2A26]">{idx.name}</p>
                        <p className="text-[10px] font-mono text-[#8C8882]">{idx.method}</p>
                        <p className="text-xs text-[#5C5852] mt-0.5">{idx.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-[#F4EFE7] rounded-xl p-4 mt-3">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Overlap Audit</p>
                  <p className="text-xs text-[#5C5852]">No HIGH overlaps. 3 MODERATE (intentional, different purpose): Friction↔Resilience (inverse relationship), Stability↔Alignment (share Saturn), Reconnection↔Alignment (share Jupiter). All 9 indices produce meaningfully different information.</p>
                </div>
              </div>
            </Section>

            <Section id="layer6" title="Layer 6 — 13 Match Type Classification">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>All 9 indices are evaluated against <strong>13 threshold-locked match type definitions</strong>. Charge and Resilience differentiate types that were previously ambiguous:</p>
                <div className="grid md:grid-cols-2 gap-2">
                  {[
                    { type: 'Steady Heat', key: 'Resilience≥50 (contained fire)' },
                    { type: 'High Heat', key: 'Charge≥45, Resilience<55 (thin container)' },
                    { type: 'Tension Loop', key: 'Charge≥40, Resilience<50 (no container)' },
                    { type: 'We Grow Each Other', key: 'Resilience≥45 (friction absorbed)' },
                    { type: 'Side by Side', key: 'Charge<55 (quiet bond)' },
                    { type: 'Curious Together', key: 'Charge≥30 (spark drives it)' },
                    { type: 'Built Over Time', key: 'Align≥50, Resilience≥55 (durable)' },
                    { type: 'Handle with Care', key: 'Resilience 35-60 (fragile)' },
                  ].map(t => (
                    <div key={t.type} className="p-2.5 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                      <p className="text-xs font-medium text-[#2D2A26]">{t.type}</p>
                      <p className="text-[9px] text-[#8C8882]">{t.key}</p>
                    </div>
                  ))}
                </div>
                <p>Types are evaluated in canonical order. Same indices always produce the same type. If no thresholds are met, closest match by Euclidean distance is assigned.</p>
              </div>
            </Section>

            <Section id="layer7" title="Layer 7 — Deeper Pattern Analysis">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p><strong>13 behavioral traits</strong> per person, computed from forces + pillars. Then classified into:</p>
                <div className="grid md:grid-cols-3 gap-3">
                  <div className="bg-[#F4EFE7] rounded-xl p-3">
                    <p className="text-xs font-medium text-[#2D2A26] mb-1">Attachment (4 types)</p>
                    <p className="text-[10px] text-[#5C5852]">Secure-leaning, Anxious-leaning, Avoidant-leaning, Fearful-avoidant</p>
                  </div>
                  <div className="bg-[#F4EFE7] rounded-xl p-3">
                    <p className="text-xs font-medium text-[#2D2A26] mb-1">Conflict Loop (8 types)</p>
                    <p className="text-[10px] text-[#5C5852]">Pursuer-Withdrawer, Volatility, Hot/Cold, Power Strain, Over-Structured, High Harmony, Mirror Amplification, Low Signal</p>
                  </div>
                  <div className="bg-[#F4EFE7] rounded-xl p-3">
                    <p className="text-xs font-medium text-[#2D2A26] mb-1">Charge × Resilience</p>
                    <p className="text-[10px] text-[#5C5852]">High Charge + High Resilience = "electric but contained." High Charge + Low Resilience = "the charge has nowhere to go."</p>
                  </div>
                </div>
                <p><strong>Chart-aware interpretation</strong>: Stress and bonding descriptions are generated from actual planet-sign-house placements, not generic templates. "Under pressure, processes by analyzing the feeling, not sitting in it" (Moon in Virgo) vs generic "goes internal."</p>
              </div>
            </Section>

            <Section id="layer8" title="Layer 8 — Group Coherence">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>For circles of 2-7 people, all pairwise compatibility is computed and aggregated:</p>
                <ul className="space-y-1.5 ml-4 text-xs">
                  <li>Mean attraction, friction, repair across all pairs</li>
                  <li>Stability risk and power imbalance</li>
                  <li><strong>Anchor</strong> = person with highest average stability (the grounding force)</li>
                  <li><strong>Spark</strong> = person with highest average friction (the activating force)</li>
                  <li>Strongest bond, hottest edge, weakest repair pair identified</li>
                </ul>
              </div>
            </Section>

            <Section id="layer9" title="Layer 9 — Emotional Weather + Wave/Vibe">
              <div className="space-y-3 text-sm text-[#5C5852]">
                <p>Maps indices to <strong>Plutchik's 8 primary emotions</strong> (Joy, Trust, Fear, Surprise, Sadness, Disgust, Anger, Anticipation). Produces good-state and stress-state emotional profiles.</p>
                <p><strong>16-Vibe Taxonomy</strong> for messaging context:</p>
                <div className="flex flex-wrap gap-1.5">
                  {['Clear & Warm', 'Magnetic / Unclear', 'Tense / Unsaid', 'Magnetic but fragile', 'Comfortable / Flat', 'Playful & Light', 'Deep & Aligned', 'Charged / Unresolved', 'Cautious / Guarded', 'Open & Exploratory', 'Warm & Stable', 'Intense / Consuming', 'Distant / Polite', 'Rebuilding', 'Mirrored', 'Grounded & Intentional'].map(v => (
                    <span key={v} className="text-[9px] px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852] border border-[#EAE5DD]">{v}</span>
                  ))}
                </div>
                <p><strong>Wave states</strong>: Steady / Rising / Volatile / Cooling — derived from heat × stability scores. Displayed as a real-time radar bar in messaging.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  {[
                    { blend: 'Love', formula: 'Joy + Trust' },
                    { blend: 'Optimism', formula: 'Anticipation + Joy' },
                    { blend: 'Awe', formula: 'Fear + Surprise' },
                    { blend: 'Aggression', formula: 'Anger + Anticipation' },
                    { blend: 'Contempt', formula: 'Disgust + Anger' },
                    { blend: 'Remorse', formula: 'Sadness + Disgust' },
                    { blend: 'Submission', formula: 'Trust + Fear' },
                    { blend: 'Disapproval', formula: 'Surprise + Sadness' },
                  ].map(d => (
                    <div key={d.blend} className="text-center p-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4]">
                      <p className="text-xs font-medium text-[#2D2A26]">{d.blend}</p>
                      <p className="text-[9px] text-[#8C8882]">{d.formula}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Section>
          </div>
        </div>

        {/* Determinism */}
        <div className="bg-[#7ED321]/15 border border-[#7ED321]/30 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#7ED321]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Determinism Guarantee</h2>
          </div>
          <div className="space-y-2 text-sm text-[#5C5852]">
            <p>Every computation is deterministic and reproducible:</p>
            <ul className="space-y-1.5 ml-4">
              <li>Same birth data → same forces → same signature → same pillars → same 9 indices → same match type → same report. Always.</li>
              <li>No runtime mutation. No adaptive learning. No population normalization.</li>
              <li>All coefficients version-locked. Changes trigger full recomputation.</li>
              <li>Chart-aware interpretation: same chart placements → same mechanism descriptions.</li>
            </ul>
          </div>
        </div>

        {/* How Prism Speaks */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#FF5A00]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">How Prism Speaks</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852]">
            <p>The engine is deterministic. The language is deliberately <strong>probabilistic</strong>. Structure carries behavior. The person retains agency.</p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-[#7ED321]/10 border border-[#7ED321]/20 rounded-xl p-4">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Prism says</p>
                <ul className="space-y-1 text-xs">
                  <li>"Under pressure, contains emotion through structure."</li>
                  <li>"Charge is high but the container is thin."</li>
                  <li>"Communicates by analyzing, not sitting in it."</li>
                </ul>
              </div>
              <div className="bg-[#E10600]/8 border border-[#E10600]/20 rounded-xl p-4">
                <p className="text-xs font-medium text-[#2D2A26] mb-2">Prism never says</p>
                <ul className="space-y-1 text-xs">
                  <li>"You are emotionally unavailable."</li>
                  <li>"This relationship will fail."</li>
                  <li>"You always avoid conflict."</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Epistemic Honesty */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 rounded-full bg-[#8C8882]" />
            <h2 className="text-lg font-medium text-[#2D2A26]">Epistemic Honesty</h2>
          </div>
          <div className="space-y-3 text-sm text-[#5C5852]">
            <p>Prism does not claim planetary positions <em>cause</em> behavior. There is no peer-reviewed causal mechanism.</p>
            <p>What Prism claims: <strong>Jyotish provides a deterministic, structured framework for modeling behavioral tendencies</strong> — and when computed precisely, it produces consistency, explainability, and relational insight.</p>
            <p className="font-medium text-[#2D2A26]">Use Prism as a structured lens — not a prediction engine for life outcomes.</p>
          </div>
        </div>

        {/* Technical refs */}
        <div className="text-xs text-[#8C8882] space-y-1 mb-8">
          <p className="font-mono uppercase tracking-wider text-[10px] mb-2">Technical References</p>
          <p>Swiss Ephemeris: astro.com/swisseph — NASA JPL DE431, 0.001 arcsecond precision</p>
          <p>Lahiri Ayanamsa: Indian Calendar Reform Committee (1952), Spica-aligned</p>
          <p>House system: Whole Sign (Rashi = House), no quadrant subdivision</p>
          <p>Aspects: Parashari special aspects (Mars 4/8, Jupiter 5/9, Saturn 3/10)</p>
          <p>Engine version: V2.0 — 9 indices, structural signatures, chart-aware interpretation</p>
        </div>
      </main>
    </div>
  );
}
