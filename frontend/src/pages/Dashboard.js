import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import PrismCard from '../components/PrismCard';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Compass, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const PLANET_COLORS = {
  Sun: '#E40303', Moon: '#FF8C00', Mars: '#FF8C00',
  Mercury: '#FFD400', Jupiter: '#2D9B2D', Venus: '#1E7FCB',
  Saturn: '#6B3FA0', Rahu: '#D63384', Ketu: '#E40303',
};
const PLANET_LABELS = {
  Sun: 'Direction & Authority', Moon: 'Emotional Processing',
  Mars: 'Activation & Desire', Mercury: 'Articulation & Analysis',
  Jupiter: 'Expansion & Meaning', Venus: 'Bonding & Attraction',
  Saturn: 'Structure & Discipline', Rahu: 'Intensity & Obsession',
  Ketu: 'Detachment & Release',
};
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

// ─── Reading Journal Card ───
function ReadingCard({ section, index }) {
  const [open, setOpen] = useState(false);
  const color = '#2D2A26';

  const renderBody = () => {
    if (section.id === 'core_os') return (
      <div className="grid grid-cols-3 gap-6 pt-1">
        <div><p className="text-[9px] font-mono uppercase tracking-widest text-[#2D9B2D] mb-2">Thrives</p>{section.thrives?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {x}</p>)}</div>
        <div><p className="text-[9px] font-mono uppercase tracking-widest text-[#E40303] mb-2">Struggles</p>{section.struggles?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {x}</p>)}</div>
        <div><p className="text-[9px] font-mono uppercase tracking-widest text-[#1E7FCB] mb-2">Needs</p>{section.needs?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {x}</p>)}</div>
      </div>
    );
    if (section.id === 'shadow') return (
      <div className="space-y-3 pt-1">
        <div>{section.under_stress?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {x}</p>)}</div>
        <div className="bg-[#F4EFE7] rounded-lg p-3"><p className="text-xs text-[#8C8882] font-mono uppercase mb-1">Internal narrative</p><p className="text-sm text-[#2D2A26] italic">{section.internal_narrative}</p></div>
        <div className="border-l-2 border-[#2D2A26] pl-3"><p className="text-xs text-[#8C8882] font-mono uppercase mb-1">Growth edge</p><p className="text-sm text-[#2D2A26]">{section.growth_edge}</p></div>
      </div>
    );
    if (section.id === 'core_strength') return (
      <div className="pt-1">
        <p className="text-xl font-light text-[#2D2A26] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>{section.strength}</p>
        <p className="text-sm text-[#5C5852] leading-relaxed">{section.detail}</p>
      </div>
    );
    // Generic list rendering for other sections
    const listFields = ['patterns', 'prefers', 'dislikes', 'bonds_through', 'detaches_when', 'escalates_when', 'default_response', 'tied_to', 'attracted_to', 'repelled_by', 'best_as', 'struggles_when', 'calm_requires', 'capacity', 'when_hurt', 'fears'];
    return (
      <div className="space-y-3 pt-1">
        {section.headline && <p className="text-sm font-medium text-[#2D2A26]">{section.headline}</p>}
        {section.primary && <p className="text-sm font-medium text-[#2D2A26]">{section.primary}</p>}
        {section.style && <p className="text-sm font-medium text-[#2D2A26]">{section.style}</p>}
        {listFields.map(f => section[f]?.length > 0 && (
          <div key={f}>
            <p className="text-[9px] font-mono uppercase tracking-widest text-[#8C8882] mb-1">{f.replace(/_/g, ' ')}</p>
            {section[f].map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-0.5">· {x}</p>)}
          </div>
        ))}
        {section.note && <p className="text-sm text-[#5C5852] italic border-l-2 border-[#EAE5DD] pl-3">{section.note}</p>}
        {section.pattern && <p className="text-sm text-[#5C5852] italic">{section.pattern}</p>}
        {section.does_not && <p className="text-sm text-[#2D2A26]">Does not {section.does_not}</p>}
        {section.would_rather && <div className="bg-[#F4EFE7] rounded-lg p-3"><p className="text-sm text-[#2D2A26]">Would rather {section.would_rather}</p></div>}
        {section.risk && <p className="text-xs text-[#8C8882] italic">{section.risk}</p>}
        {section.internal_narrative && <p className="text-sm text-[#5C5852] italic">{section.internal_narrative}</p>}
        {section.growth_edge && <div className="border-l-2 border-[#2D2A26] pl-3"><p className="text-sm text-[#2D2A26]">{section.growth_edge}</p></div>}
        {section.needs && !Array.isArray(section.needs) && <p className="text-sm text-[#5C5852]">Needs: {section.needs}</p>}
        {section.threat && <div className="grid grid-cols-3 gap-3"><div><p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Threat</p><p className="text-xs text-[#2D2A26]">{section.threat}</p></div><div><p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Chaos</p><p className="text-xs text-[#2D2A26]">{section.chaos}</p></div><div><p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Pressure</p><p className="text-xs text-[#2D2A26]">{section.pressure}</p></div></div>}
        {section.strength && section.id !== 'core_strength' && <p className="text-sm font-medium text-[#2D2A26]">{section.strength}</p>}
      </div>
    );
  };

  return (
    <div className="border-t border-[#EAE5DD]">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between py-6 text-left group"
        data-testid={`dash-reading-${section.id}`}>
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-mono text-[#8C8882]">{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-xl font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform duration-200"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            {section.title}
          </h3>
        </div>
        <div className="mt-1 flex-shrink-0">
          {open ? <ChevronUp className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} /> : <ChevronDown className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />}
        </div>
      </button>
      {open && (
        <div className="pb-8 -mt-2 animate-fade-in">
          {renderBody()}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reading, setReading] = useState(null);
  const [forces, setForces] = useState(null);
  const [chart, setChart] = useState(null);
  const [dailyMatches, setDailyMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCelebs, setShowCelebs] = useState(false);

  const loadData = async (celebToggle) => {
    try {
      const [prof, matches, rd, ch] = await Promise.all([
        api.getMyProfile(),
        api.discover({ mode: user?.primary_mode || 'intimacy', limit: 6, show_celebrities: celebToggle || false }),
        api.getPersonalReading().catch(() => null),
        api.getProfileChart().catch(() => null),
      ]);
      setProfile(prof);
      setDailyMatches(matches);
      if (rd && !rd.detail) setReading(rd);
      if (ch && !ch.detail) setChart(ch);
      setForces(prof?.forces || null);
    } catch (e) {
      if (e.message?.includes('onboarding')) navigate('/onboarding');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.onboarded) loadData(showCelebs);
    else if (user && !user.onboarded) navigate('/onboarding');
  }, [user, showCelebs]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="flex items-center justify-center h-64">
        <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const domPlanet = reading?.dominant_planet || 'Venus';
  const domColor = PLANET_COLORS[domPlanet] || '#2D2A26';
  const domLabel = reading?.dominant_label || PLANET_LABELS[domPlanet] || '';
  const oneLine = reading?.one_line_truth || '';
  const firstName = user?.display_name?.split(' ')[0] || user?.name?.split(' ')[0] || 'You';

  // Core OS section from reading
  const coreOS = reading?.sections?.find(s => s.id === 'core_os');
  const shadowSection = reading?.sections?.find(s => s.id === 'shadow');
  const coreStrength = reading?.sections?.find(s => s.id === 'core_strength');
  // All other sections for the journal
  const journalSections = reading?.sections?.filter(s => !['core_os'].includes(s.id)) || [];

  // Forces for visualization
  const rawForces = forces || {};
  const sortedForces = PLANETS.map(p => ({ planet: p, label: PLANET_LABELS[p], score: rawForces[p] || 0, color: PLANET_COLORS[p] }));
  const maxForce = Math.max(...sortedForces.map(f => f.score), 1);

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative overflow-hidden border-b border-[#EAE5DD] min-h-[45vh] flex flex-col justify-center"
        data-testid="dashboard-hero"
        style={{ background: `radial-gradient(ellipse 60% 80% at 90% 20%, ${domColor}12 0%, transparent 70%), #F6F3ED` }}>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16">
          <div className="max-w-4xl">
            {/* Name + label */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">{firstName}</span>
              <span className="h-px flex-1 max-w-[40px] bg-[#EAE5DD]" />
              {domLabel && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-mono uppercase tracking-wider"
                  style={{ borderColor: domColor + '40', color: domColor, backgroundColor: domColor + '10' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: domColor }} />
                  {domLabel}
                </span>
              )}
            </div>

            {/* The one-line truth — the editorial hero */}
            {oneLine ? (
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-light leading-[1.1] text-[#2D2A26] mb-8 max-w-3xl"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {oneLine.split('. ').map((sentence, i, arr) => (
                  <span key={i}>
                    {i === arr.length - 1 ? <em className="not-italic" style={{ color: domColor }}>{sentence}</em> : <>{sentence}. </>}
                  </span>
                ))}
              </h1>
            ) : (
              <h1 className="text-4xl md:text-5xl font-light text-[#2D2A26] mb-8"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {t('dashboard.welcome', { name: firstName })}
              </h1>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/discover')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#EAE5DD] text-[#5C5852] text-xs hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-colors">
                <Compass className="w-3.5 h-3.5" strokeWidth={1.5} /> Your Field
              </button>
            </div>
          </div>
        </div>

        {/* Ambient planet glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none opacity-[0.06]"
          style={{ background: `radial-gradient(circle, ${domColor} 0%, transparent 70%)` }} />
      </section>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

        {/* ═══════════ CORE ARCHITECTURE ═══════════ */}
        {coreOS && (
          <section className="py-16 border-b border-[#EAE5DD]" data-testid="core-architecture">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-10">Core Architecture</p>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DD] border border-[#EAE5DD] rounded-xl overflow-hidden">
              {[
                { label: 'Thrives on', items: coreOS.thrives, color: '#2D9B2D', bg: '#2D9B2D08' },
                { label: 'Struggles with', items: coreOS.struggles, color: '#E40303', bg: '#E4030308' },
                { label: 'Needs', items: coreOS.needs, color: '#1E7FCB', bg: '#1E7FCB08' },
              ].map(col => (
                <div key={col.label} className="p-8" style={{ backgroundColor: col.bg }}>
                  <p className="text-[9px] font-mono uppercase tracking-widest mb-5" style={{ color: col.color }}>{col.label}</p>
                  <div className="space-y-3">
                    {col.items?.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-1 h-1 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: col.color }} />
                        <p className="text-sm text-[#2D2A26] leading-snug">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {coreOS.note && (
              <p className="text-sm text-[#5C5852] italic mt-6 pl-1 border-l-2 max-w-2xl" style={{ borderColor: domColor }}>
                {coreOS.note}
              </p>
            )}
          </section>
        )}

        {/* ═══════════ JYOTISH CHART ═══════════ */}
        {chart?.planets?.length > 0 && (
          <section className="py-16 border-b border-[#EAE5DD]" data-testid="jyotish-chart">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Your Chart</p>
                <h2 className="text-2xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Planetary Placements
                </h2>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-mono text-[#8C8882] uppercase tracking-wider">Rising</p>
                <p className="text-sm font-medium text-[#2D2A26]">{chart.lagna_name}</p>
              </div>
            </div>

            <div className="space-y-3">
              {chart.planets.map((p) => {
                const pColor = PLANET_COLORS[p.planet] || '#2D2A26';
                const dignityColor = p.dignity === 'exalted' ? '#2D9B2D' : p.dignity === 'own' ? '#1E7FCB' : p.dignity === 'enemy' ? '#E40303' : '#8C8882';
                const dignityLabel = p.dignity === 'exalted' ? 'Exalted' : p.dignity === 'own' ? 'Own sign' : p.dignity === 'friendly' ? 'Friendly' : p.dignity === 'enemy' ? 'Enemy' : p.dignity === 'neutral' ? 'Neutral' : p.dignity;
                return (
                  <div key={p.planet} className="border border-[#EAE5DD] rounded-xl p-5 bg-[#FAF8F4] hover:border-[#2D2A26]/10 transition-colors">
                    <div className="flex items-start gap-4">
                      {/* Planet badge */}
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: pColor + '15' }}>
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pColor }} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          {/* Planet name */}
                          <span className="text-sm font-medium text-[#2D2A26]">{p.planet}</span>
                          <span className="text-[9px] text-[#8C8882]">—</span>
                          <span className="text-[9px] font-mono text-[#8C8882]">{p.label}</span>

                          {/* Sign + House */}
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#2D2A26]">
                            {p.sign_name} · H{p.house}
                          </span>

                          {/* Degree */}
                          <span className="text-[8px] font-mono text-[#8C8882]">{p.degree}°</span>

                          {/* Dignity */}
                          {p.dignity && (
                            <span className="text-[8px] font-mono uppercase px-1.5 py-0.5 rounded" style={{ color: dignityColor, backgroundColor: dignityColor + '15' }}>
                              {dignityLabel}
                            </span>
                          )}

                          {/* Retrograde */}
                          {p.retrograde && (
                            <span className="text-[8px] font-mono text-[#FF5A00] px-1.5 py-0.5 rounded bg-[#FF5A00]/10">℞ Retrograde</span>
                          )}
                        </div>

                        {/* Interpretation */}
                        {p.interpretation && (
                          <p className="text-sm text-[#5C5852] leading-relaxed">{p.interpretation}</p>
                        )}
                      </div>

                      {/* Force score */}
                      <div className="flex-shrink-0 text-right">
                        <p className="text-base font-mono font-medium" style={{ color: pColor }}>{p.force_score}</p>
                        <p className="text-[8px] font-mono text-[#8C8882]">force</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {!chart.has_birth_time && (
              <p className="text-[9px] text-[#8C8882] font-mono mt-4">
                * House placements may be approximate — exact birth time increases accuracy.
              </p>
            )}
          </section>
        )}

        {/* ═══════════ PLANET FORCES ═══════════ */}
        {sortedForces.some(f => f.score > 0) && (
          <section className="py-16 border-b border-[#EAE5DD]" data-testid="planet-forces">
            <div className="flex items-end justify-between mb-10">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">Signal Strength</p>
              <p className="text-[9px] font-mono text-[#8C8882]">Planetary forces 0–100</p>
            </div>
            <div className="flex items-end gap-2 md:gap-4 h-40">
              {sortedForces.map((f) => {
                const h = Math.max((f.score / 100) * 140, f.score > 0 ? 8 : 0);
                const isTop = f.score === Math.max(...sortedForces.map(x => x.score));
                return (
                  <div key={f.planet} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="relative flex-1 flex items-end w-full">
                      <div className="w-full rounded-sm transition-all duration-700 group-hover:opacity-100 cursor-default"
                        style={{ height: h, backgroundColor: f.color, opacity: isTop ? 1 : 0.4 }}
                        title={`${f.label}: ${Math.round(f.score)}`} />
                      {isTop && (
                        <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[8px] font-mono text-[#2D2A26] whitespace-nowrap">
                          {Math.round(f.score)}
                        </div>
                      )}
                    </div>
                    <p className="text-[7px] md:text-[8px] font-mono text-[#8C8882] uppercase text-center leading-tight" style={{ color: isTop ? f.color : '#8C8882' }}>
                      {f.planet}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {sortedForces.filter(f => f.score >= 55).map(f => (
                <span key={f.planet} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-mono border"
                  style={{ borderColor: f.color + '40', color: f.color, backgroundColor: f.color + '10' }}>
                  <span className="w-1 h-1 rounded-full" style={{ backgroundColor: f.color }} />
                  {f.label}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ═══════════ SHADOW + STRENGTH ═══════════ */}
        {(shadowSection || coreStrength) && (
          <section className="py-16 border-b border-[#EAE5DD]" data-testid="shadow-strength">
            <div className="grid md:grid-cols-2 gap-8">
              {shadowSection && (
                <div className="bg-[#2D2A26] rounded-2xl p-8">
                  <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#FAF8F4]/40 mb-4">Shadow Mechanics</p>
                  <div className="space-y-2 mb-5">
                    {shadowSection.under_stress?.slice(0, 3).map((x, i) => (
                      <p key={i} className="text-sm text-[#FAF8F4]/70">· {x}</p>
                    ))}
                  </div>
                  <div className="border-t border-[#FAF8F4]/10 pt-4">
                    <p className="text-[9px] font-mono uppercase tracking-widest text-[#FAF8F4]/30 mb-2">Growth edge</p>
                    <p className="text-sm text-[#FAF8F4] leading-relaxed">{shadowSection.growth_edge}</p>
                  </div>
                </div>
              )}
              {coreStrength && (
                <div className="border border-[#EAE5DD] rounded-2xl p-8 bg-[#FAF8F4] flex flex-col justify-between">
                  <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">Core Strength</p>
                  <div className="flex-1">
                    <h3 className="text-2xl font-light text-[#2D2A26] mb-4 leading-snug"
                      style={{ fontFamily: "'Playfair Display', serif" }}>
                      {coreStrength.strength}
                    </h3>
                    <p className="text-sm text-[#5C5852] leading-relaxed">{coreStrength.detail}</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═══════════ READING JOURNAL ═══════════ */}
        {journalSections.length > 0 && (
          <section className="py-16 border-b border-[#EAE5DD]" data-testid="reading-journal">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">Intelligence Layers</p>
            </div>
            <div>
              {journalSections.map((section, i) => (
                <ReadingCard key={section.id} section={section} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* ═══════════ YOUR FIELD (DISCOVER) ═══════════ */}
        <section className="py-16" data-testid="your-field">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Your Field</p>
              <h2 className="text-2xl font-light text-[#2D2A26]"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                Who complements you
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowCelebs(!showCelebs)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all border ${showCelebs ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
                {showCelebs ? 'Celebrities On' : 'Show Celebrities'}
              </button>
              <button onClick={() => navigate('/discover')}
                className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors">
                <Compass className="w-3.5 h-3.5" strokeWidth={1.5} /> See all
              </button>
            </div>
          </div>

          {dailyMatches.length === 0 ? (
            <div className="border border-[#EAE5DD] rounded-2xl p-16 text-center">
              <p className="text-[#8C8882] text-sm mb-3">{t('dashboard.connect_to_see')}</p>
              <button onClick={() => navigate('/discover')}
                className="px-5 py-2.5 rounded-full border border-[#EAE5DD] text-xs text-[#5C5852] hover:border-[#2D2A26]/30 transition-colors">
                Go to Discover
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dailyMatches.map((match, i) => (
                <PrismCard
                  key={match.user_id}
                  match={match}
                  onClick={() => navigate(`/match/${match.user_id}`)}
                  rank={i}
                  data-testid={`field-match-${match.user_id}`}
                />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
