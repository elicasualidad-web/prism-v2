import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import PrismCard from '../components/PrismCard';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Compass, ChevronDown, ChevronUp, Brain, Heart, Link2, Zap, Moon, Target, Users, Briefcase, Activity, AlertTriangle, Star, Plus, Minus } from 'lucide-react';

// ── Tile config: color + icon per section ────────────────────────────────────
const TILE_CONFIG = {
  cognitive:      { color: '#6A00FF', icon: Brain,         label: 'Cognitive Style' },
  emotional:      { color: '#E10098', icon: Heart,         label: 'Emotional Structure' },
  attachment:     { color: '#F59E0B', icon: Link2,         label: 'Attachment Profile' },
  conflict:       { color: '#FF5A00', icon: Zap,           label: 'Conflict Pattern' },
  shadow:         { color: '#2D2A26', icon: Moon,          label: 'Shadow Mechanics' },
  power:          { color: '#E40303', icon: Target,        label: 'Power & Identity' },
  relationship:   { color: '#1E7FCB', icon: Users,         label: 'Relational Pattern' },
  business:       { color: '#FFD400', icon: Briefcase,     label: 'How You Contribute' },
  nervous_system: { color: '#00C2D1', icon: Activity,      label: 'Activation Profile' },
  core_fear:      { color: '#9333EA', icon: AlertTriangle, label: 'Core Fear' },
  core_strength:  { color: '#2D9B2D', icon: Star,          label: 'Core Strength' },
};

// ── Extract the primary signal + traits for a tile ───────────────────────────
function extractTileSignal(section) {
  const signal = section.headline || section.primary || section.style || section.strength || '';
  const mainTraits = (
    section.patterns || section.bonds_through || section.capacity ||
    section.best_as || section.attracted_to || section.under_stress ||
    section.tied_to || section.fears || []
  ).slice(0, 3);
  const counterTraits = (
    section.detaches_when || section.dislikes || section.repelled_by ||
    section.escalates_when || section.when_hurt || []
  ).slice(0, 2);
  const note = section.growth_edge || section.does_not || section.pattern ||
    section.default_response?.[0] || section.note || '';
  return { signal, mainTraits, counterTraits, note };
}

// ── Profile Mosaic component ─────────────────────────────────────────────────
function ProfileMosaic({ sections }) {
  const [expanded, setExpanded] = useState(null);

  const toggle = (id) => setExpanded(prev => prev === id ? null : id);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {sections.map((section, idx) => {
        const cfg = TILE_CONFIG[section.id] || { color: '#2D2A26', icon: Brain, label: section.title };
        const Icon = cfg.icon;
        const { signal, mainTraits, counterTraits, note } = extractTileSignal(section);
        const isExp = expanded === section.id;
        const isDark = section.id === 'shadow';

        return (
          <div key={section.id}
            className={`rounded-2xl transition-all duration-300 overflow-hidden ${
              isDark ? 'bg-[#2D2A26]' : 'bg-[#FAF8F4] border border-[#EAE5DD]'
            } ${isExp ? 'lg:col-span-1' : ''}`}>

            {/* Tile header */}
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: cfg.color + (isDark ? '30' : '15') }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[7px] font-mono uppercase tracking-[0.25em]"
                      style={{ color: isDark ? cfg.color + 'CC' : cfg.color }}>
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <p className="text-[9px] font-mono text-[#8C8882]" style={{ color: isDark ? '#8C8882' : '#8C8882' }}>
                      {cfg.label}
                    </p>
                  </div>
                </div>
                <button onClick={() => toggle(section.id)}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-colors flex-shrink-0 focus:outline-none"
                  style={{ backgroundColor: cfg.color + '15', color: cfg.color }}>
                  {isExp ? <Minus className="w-2.5 h-2.5" strokeWidth={2.5} /> : <Plus className="w-2.5 h-2.5" strokeWidth={2.5} />}
                </button>
              </div>

              {/* Primary signal */}
              {signal && (
                <p className={`text-sm font-medium leading-snug mb-3 ${isDark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'}`}
                  style={{ fontFamily: "'Playfair Display', serif" }}>
                  {signal.length > 80 ? signal.slice(0, 80) + '…' : signal}
                </p>
              )}

              {/* Main trait chips */}
              {mainTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {mainTraits.map((t, i) => (
                    <span key={i} className="text-[9px] font-mono px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: cfg.color + '12', color: cfg.color }}>
                      {t.length > 32 ? t.slice(0, 32) + '…' : t}
                    </span>
                  ))}
                </div>
              )}

              {/* Counter trait chips (detaches / dislikes / repelled) */}
              {counterTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {counterTraits.map((t, i) => (
                    <span key={i} className="text-[9px] font-mono px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: '#EAE5DD', color: '#5C5852' }}>
                      {t.length > 32 ? t.slice(0, 32) + '…' : t}
                    </span>
                  ))}
                </div>
              )}

              {/* Note */}
              {!isExp && note && (
                <p className={`text-[10px] italic mt-3 leading-relaxed border-t pt-2 ${
                  isDark ? 'text-[#FAF8F4]/40 border-[#FAF8F4]/10' : 'text-[#8C8882] border-[#EAE5DD]'
                }`}>
                  {note.length > 80 ? note.slice(0, 80) + '…' : note}
                </p>
              )}
            </div>

            {/* Expanded detail */}
            {isExp && (
              <div className={`px-5 pb-5 pt-2 border-t animate-fade-in ${
                isDark ? 'border-[#FAF8F4]/10' : 'border-[#EAE5DD]'
              }`}>
                <ExpandedTileContent section={section} isDark={isDark} color={cfg.color} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Expanded tile content (full section detail) ───────────────────────────────
function ExpandedTileContent({ section, isDark, color }) {
  const textPrimary = isDark ? 'text-[#FAF8F4]/80' : 'text-[#2D2A26]';
  const textSecondary = isDark ? 'text-[#FAF8F4]/50' : 'text-[#5C5852]';
  const labelColor = isDark ? color + 'CC' : color;

  const SubLabel = ({ children }) => (
    <p className="text-[7px] font-mono uppercase tracking-[0.25em] mt-4 mb-1.5" style={{ color: labelColor }}>{children}</p>
  );
  const Item = ({ text }) => (
    <p className={`text-[11px] mb-1 leading-relaxed ${textSecondary}`}>· {text}</p>
  );

  const listFields = [
    ['patterns', 'Patterns'], ['prefers', 'Prefers'], ['dislikes', 'Dislikes'],
    ['bonds_through', 'Bonds through'], ['detaches_when', 'Detaches when'],
    ['escalates_when', 'Escalates when'], ['default_response', 'Default response'],
    ['tied_to', 'Tied to'], ['attracted_to', 'Drawn to'], ['repelled_by', 'Repelled by'],
    ['best_as', 'Excels as'], ['struggles_when', 'Struggles when'],
    ['calm_requires', 'Calm requires'], ['capacity', 'Capacity'],
    ['when_hurt', 'When hurt'], ['fears', 'Fears'],
    ['under_stress', 'Under stress'],
  ];

  return (
    <div className="space-y-0.5">
      {section.headline && !['cognitive','attachment'].includes(section.id) && (
        <p className={`text-[11px] leading-relaxed mb-3 ${textSecondary} italic`}>{section.headline}</p>
      )}
      {section.strength && section.id === 'core_strength' && (
        <p className={`text-sm font-light leading-relaxed mb-3 ${textPrimary}`}
          style={{ fontFamily: "'Playfair Display', serif" }}>{section.strength}</p>
      )}
      {section.detail && <p className={`text-[11px] leading-relaxed mb-3 ${textSecondary}`}>{section.detail}</p>}
      {listFields.map(([field, label]) => section[field]?.length > 0 && (
        <div key={field}>
          <SubLabel>{label}</SubLabel>
          {section[field].map((x, i) => <Item key={i} text={x} />)}
        </div>
      ))}
      {section.note && <p className={`text-[10px] italic mt-3 ${textSecondary}`}>{section.note}</p>}
      {section.pattern && <p className={`text-[10px] italic mt-3 ${textSecondary}`}>{section.pattern}</p>}
      {section.does_not && <p className={`text-[11px] mt-2 ${textSecondary}`}>Does not {section.does_not}.</p>}
      {section.would_rather && <p className={`text-[11px] mt-2 ${textSecondary}`}>Would rather {section.would_rather}.</p>}
      {section.risk && <p className={`text-[10px] italic mt-2 ${textSecondary}`}>{section.risk}</p>}
      {section.growth_edge && (
        <div className={`border-l-2 pl-3 mt-3 ${isDark ? 'border-[#FAF8F4]/20' : 'border-[#EAE5DD]'}`}>
          <SubLabel>Growth edge</SubLabel>
          <p className={`text-[11px] ${textPrimary}`}>{section.growth_edge}</p>
        </div>
      )}
      {/* nervous_system special layout */}
      {section.threat && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[['Threat', section.threat], ['Chaos', section.chaos], ['Pressure', section.pressure]].map(([l, v]) => (
            <div key={l} className={`rounded-lg p-2 ${isDark ? 'bg-[#FAF8F4]/5' : 'bg-[#F6F3ED]'}`}>
              <p className="text-[7px] font-mono uppercase" style={{ color: labelColor }}>{l}</p>
              <p className={`text-[10px] mt-0.5 ${textSecondary}`}>{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ── Planet system ────────────────────────────────────────────────────────────
const PLANET_COLORS = {
  Sun: '#E40303', Moon: '#FF8C00', Mars: '#FF5A00',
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

// ── Intelligence layer (fix: outline-none on focus) ──────────────────────────
function ReadingCard({ section, index }) {
  const [open, setOpen] = useState(false);

  const SubLabel = ({ children, color = '#8C8882' }) => (
    <div className="flex items-center gap-2 mt-4 mb-2">
      <span className="w-3 h-px" style={{ backgroundColor: color + '60' }} />
      <p className="text-[8px] font-mono uppercase tracking-[0.25em]" style={{ color }}>{children}</p>
    </div>
  );

  const renderBody = () => {
    if (section.id === 'core_os') return (
      <div className="grid grid-cols-3 gap-6 pt-1">
        <div><SubLabel color="#2D9B2D">Thrives</SubLabel>{section.thrives?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {x}</p>)}</div>
        <div><SubLabel color="#E40303">Struggles</SubLabel>{section.struggles?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {x}</p>)}</div>
        <div><SubLabel color="#1E7FCB">Needs</SubLabel>{section.needs?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {x}</p>)}</div>
      </div>
    );
    if (section.id === 'shadow') return (
      <div className="space-y-4 pt-1">
        <SubLabel>Under stress</SubLabel>
        {section.under_stress?.map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {x}</p>)}
        {section.internal_narrative && (
          <div className="bg-[#F4EFE7] rounded-xl p-4 mt-3">
            <SubLabel>Internal narrative</SubLabel>
            <p className="text-sm text-[#2D2A26] italic">{section.internal_narrative}</p>
          </div>
        )}
        {section.growth_edge && (
          <div className="border-l-2 border-[#2D2A26] pl-4 mt-3">
            <SubLabel>Growth edge</SubLabel>
            <p className="text-sm text-[#2D2A26]">{section.growth_edge}</p>
          </div>
        )}
      </div>
    );
    if (section.id === 'core_strength') return (
      <div className="pt-1">
        <p className="text-xl font-light text-[#2D2A26] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{section.strength}</p>
        <p className="text-sm text-[#5C5852] leading-relaxed">{section.detail}</p>
      </div>
    );

    const listFields = ['patterns', 'prefers', 'dislikes', 'bonds_through', 'detaches_when',
      'escalates_when', 'default_response', 'tied_to', 'attracted_to', 'repelled_by',
      'best_as', 'struggles_when', 'calm_requires', 'capacity', 'when_hurt', 'fears'];
    const FIELD_COLORS = {
      patterns: '#2D2A26', prefers: '#2D9B2D', dislikes: '#E40303',
      bonds_through: '#1E7FCB', detaches_when: '#FF5A00', escalates_when: '#FF5A00',
      when_hurt: '#E40303', fears: '#FF5A00', capacity: '#2D9B2D',
    };
    return (
      <div className="pt-1">
        {section.headline && <p className="text-sm font-medium text-[#2D2A26] mb-3">{section.headline}</p>}
        {section.primary && <p className="text-sm font-medium text-[#2D2A26] mb-3">{section.primary}</p>}
        {section.style && <p className="text-sm font-medium text-[#2D2A26] mb-3">{section.style}</p>}
        {listFields.map(f => section[f]?.length > 0 && (
          <div key={f}>
            <SubLabel color={FIELD_COLORS[f] || '#8C8882'}>{f.replace(/_/g, ' ')}</SubLabel>
            {section[f].map((x, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {x}</p>)}
          </div>
        ))}
        {section.note && <blockquote className="text-sm text-[#5C5852] italic border-l-2 border-[#EAE5DD] pl-4 mt-4">{section.note}</blockquote>}
        {section.pattern && <p className="text-sm text-[#5C5852] italic mt-3">{section.pattern}</p>}
        {section.does_not && <p className="text-sm text-[#2D2A26] mt-3">Does not {section.does_not}</p>}
        {section.growth_edge && <div className="border-l-2 border-[#2D2A26] pl-4 mt-4"><p className="text-sm text-[#2D2A26]">{section.growth_edge}</p></div>}
        {section.risk && <p className="text-xs text-[#8C8882] italic mt-3">{section.risk}</p>}
        {section.strength && section.id !== 'core_strength' && <p className="text-sm font-medium text-[#2D2A26] mt-3">{section.strength}</p>}
      </div>
    );
  };

  return (
    <div className="border-t border-[#EAE5DD]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between py-5 text-left group focus:outline-none focus-visible:outline-none"
        data-testid={`dash-reading-${section.id}`}>
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-mono text-[#C0B8B0]">{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-lg font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform duration-200"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            {section.title}
          </h3>
        </div>
        {open
          ? <ChevronUp className="w-4 h-4 text-[#C0B8B0] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
          : <ChevronDown className="w-4 h-4 text-[#C0B8B0] mt-0.5 flex-shrink-0" strokeWidth={1.5} />}
      </button>
      {open && (
        <div className="pb-8 -mt-1 animate-fade-in">{renderBody()}</div>
      )}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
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

  // ── Data ──
  const domPlanet = reading?.dominant_planet || 'Venus';
  const domColor = PLANET_COLORS[domPlanet] || '#1E7FCB';
  const domLabel = reading?.dominant_label || PLANET_LABELS[domPlanet] || '';
  const oneLine = reading?.one_line_truth || '';
  const firstName = user?.display_name?.split(' ')[0] || user?.name?.split(' ')[0] || 'You';

  const coreOS = reading?.sections?.find(s => s.id === 'core_os');
  const shadowSection = reading?.sections?.find(s => s.id === 'shadow');
  const coreStrength = reading?.sections?.find(s => s.id === 'core_strength');
  const journalSections = reading?.sections?.filter(s => !['core_os'].includes(s.id)) || [];

  const rawForces = forces || {};
  const sortedForces = PLANETS.map(p => ({
    planet: p, label: PLANET_LABELS[p],
    score: rawForces[p] || 0, color: PLANET_COLORS[p],
  }));
  const topForces = [...sortedForces].sort((a, b) => b.score - a.score).slice(0, 3);
  const maxForce = Math.max(...sortedForces.map(f => f.score), 1);

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />

      {/* ══ 1. HERO — above fold with snapshot panel ══ */}
      <section className="relative overflow-hidden border-b border-[#EAE5DD]"
        data-testid="dashboard-hero"
        style={{ background: `radial-gradient(ellipse 60% 90% at 85% 30%, ${domColor}14 0%, transparent 65%), #F6F3ED` }}>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-14 grid md:grid-cols-[1fr_320px] gap-10 items-center">

          {/* Left — editorial heading */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">{firstName}</span>
              <span className="h-px w-8 bg-[#EAE5DD]" />
              {domLabel && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-mono uppercase tracking-wider"
                  style={{ borderColor: domColor + '50', color: domColor, backgroundColor: domColor + '12' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: domColor }} />
                  {domLabel}
                </span>
              )}
            </div>

            {oneLine ? (
              <h1 className="text-4xl md:text-5xl font-light leading-[1.1] text-[#2D2A26] mb-7 max-w-2xl"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {oneLine.split('. ').map((s, i, arr) => (
                  <span key={i}>{i === arr.length - 1 ? s : <>{s}. </>}</span>
                ))}
              </h1>
            ) : (
              <h1 className="text-4xl md:text-5xl font-light text-[#2D2A26] mb-7"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {t('dashboard.welcome', { name: firstName })}
              </h1>
            )}

            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/discover')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D2A26] text-[#FAF8F4] text-xs hover:bg-[#2D2A26]/90 transition-colors">
                <Compass className="w-3.5 h-3.5" strokeWidth={1.5} /> Explore your field
              </button>
            </div>
          </div>

          {/* Right — Snapshot Panel (the "above fold" data) */}
          {topForces.some(f => f.score > 0) && (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 space-y-5">
              <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#8C8882]">Current Signal</p>

              {/* Dominant force — big */}
              <div className="flex items-end justify-between pb-4 border-b border-[#EAE5DD]">
                <div>
                  <p className="text-[8px] font-mono text-[#8C8882] mb-0.5 uppercase tracking-wider">Dominant</p>
                  <p className="text-sm font-medium text-[#2D2A26]">{domLabel}</p>
                </div>
                <p className="text-3xl font-mono font-light" style={{ color: domColor }}>
                  {Math.round(rawForces[domPlanet] || 0)}
                </p>
              </div>

              {/* Top 3 forces */}
              <div className="space-y-3">
                {topForces.map(f => (
                  <div key={f.planet}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-mono text-[#8C8882]">{f.label}</span>
                      <span className="text-[9px] font-mono" style={{ color: f.color }}>{Math.round(f.score)}</span>
                    </div>
                    <div className="h-0.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${f.score}%`, backgroundColor: f.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ambient glow */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] pointer-events-none"
          style={{ background: `radial-gradient(circle, ${domColor}08 0%, transparent 70%)` }} />
      </section>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

        {/* ══ 2. THREE BIG CARDS — cockpit signals ══ */}
        {(coreStrength || shadowSection) && (
          <section className="py-10 border-b border-[#EAE5DD]" data-testid="cockpit-cards">
            <div className="grid md:grid-cols-3 gap-5">

              {/* Core Strength */}
              {coreStrength && (
                <div className="border border-[#EAE5DD] rounded-2xl p-6 bg-[#FAF8F4] flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2D9B2D]" />
                    <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#2D9B2D]">Core Strength</p>
                  </div>
                  <p className="text-base font-light text-[#2D2A26] leading-snug flex-1"
                    style={{ fontFamily: "'Playfair Display', serif" }}>
                    {coreStrength.strength}
                  </p>
                  {coreStrength.detail && (
                    <p className="text-[11px] text-[#8C8882] leading-relaxed mt-3 border-t border-[#EAE5DD] pt-3">
                      {coreStrength.detail.slice(0, 140)}{coreStrength.detail.length > 140 ? '…' : ''}
                    </p>
                  )}
                </div>
              )}

              {/* Shadow / Under Stress */}
              {shadowSection && (
                <div className="bg-[#2D2A26] rounded-2xl p-6 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A00]" />
                    <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#FAF8F4]/40">Under Stress</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {shadowSection.under_stress?.slice(0, 3).map((x, i) => (
                      <p key={i} className="text-[11px] text-[#FAF8F4]/65 leading-relaxed">· {x}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Growth Edge */}
              {shadowSection?.growth_edge && (
                <div className="rounded-2xl p-6 flex flex-col"
                  style={{ background: domColor + '08', border: `1px solid ${domColor}30` }}>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: domColor }} />
                    <p className="text-[8px] font-mono uppercase tracking-[0.3em]" style={{ color: domColor }}>Growth Edge</p>
                  </div>
                  <p className="text-sm text-[#2D2A26] leading-relaxed flex-1">{shadowSection.growth_edge}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══ 3. SIGNAL STRENGTH — moved up, fixed colors ══ */}
        {sortedForces.some(f => f.score > 0) && (
          <section className="py-10 border-b border-[#EAE5DD]" data-testid="planet-forces">
            <div className="flex items-end justify-between mb-8">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">Signal Strength</p>
              <p className="text-[9px] font-mono text-[#8C8882]">Planetary forces 0–100</p>
            </div>
            <div className="flex items-end gap-2 md:gap-3 h-44">
              {sortedForces.map(f => {
                const h = Math.max((f.score / 100) * 160, f.score > 0 ? 6 : 0);
                const isTop = f.score === maxForce;
                return (
                  <div key={f.planet} className="flex-1 flex flex-col items-center gap-2 group cursor-default"
                    title={`${f.label}: ${Math.round(f.score)}`}>
                    <div className="relative flex-1 flex items-end w-full">
                      {/* All bars at full color — no pastel fade */}
                      <div className="w-full rounded-t-sm transition-all duration-700"
                        style={{
                          height: h,
                          backgroundColor: f.color,
                          opacity: f.score > 0 ? 1 : 0,
                          boxShadow: isTop ? `0 0 12px ${f.color}60` : 'none',
                        }} />
                      {isTop && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-mono whitespace-nowrap font-medium"
                          style={{ color: f.color }}>
                          {Math.round(f.score)}
                        </div>
                      )}
                    </div>
                    <p className="text-[7px] md:text-[8px] font-mono uppercase text-center leading-tight transition-colors"
                      style={{ color: isTop ? f.color : '#8C8882' }}>
                      {f.planet}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Dominant force labels */}
            <div className="mt-5 flex flex-wrap gap-2">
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

        {/* ══ 4. CORE ARCHITECTURE ══ */}
        {coreOS && (
          <section className="py-10 border-b border-[#EAE5DD]" data-testid="core-architecture">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-8">Core Architecture</p>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DD] border border-[#EAE5DD] rounded-2xl overflow-hidden">
              {[
                { label: 'Thrives on', items: coreOS.thrives, color: '#2D9B2D', bg: '#2D9B2D06' },
                { label: 'Struggles with', items: coreOS.struggles, color: '#E40303', bg: '#E4030306' },
                { label: 'Needs', items: coreOS.needs, color: '#1E7FCB', bg: '#1E7FCB06' },
              ].map(col => (
                <div key={col.label} className="p-7" style={{ backgroundColor: col.bg }}>
                  <p className="text-[8px] font-mono uppercase tracking-[0.3em] mb-5" style={{ color: col.color }}>{col.label}</p>
                  <div className="space-y-2.5">
                    {col.items?.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: col.color }} />
                        <p className="text-sm text-[#2D2A26] leading-snug">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {coreOS.note && (
              <p className="text-sm text-[#5C5852] italic mt-5 pl-4 border-l-2" style={{ borderColor: domColor }}>
                {coreOS.note}
              </p>
            )}
          </section>
        )}

        {/* ══ 5. PLANETARY PLACEMENTS ══ */}
        {chart?.planets?.length > 0 && (
          <section className="py-10 border-b border-[#EAE5DD]" data-testid="jyotish-chart">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Your Chart</p>
                <h2 className="text-2xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Planetary Placements
                </h2>
              </div>
              <div className="text-right">
                <p className="text-[8px] font-mono text-[#8C8882] uppercase tracking-wider">Rising</p>
                <p className="text-sm font-medium text-[#2D2A26]">{chart.lagna_name}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {chart.planets.map(p => {
                const pColor = PLANET_COLORS[p.planet] || '#2D2A26';
                const dignityColor = p.dignity === 'exalted' ? '#2D9B2D' : p.dignity === 'own' ? '#1E7FCB' : p.dignity === 'enemy' ? '#E40303' : '#8C8882';
                const dignityLabel = { exalted: 'Exalted', own: 'Own sign', friendly: 'Friendly', enemy: 'Enemy', neutral: 'Neutral' }[p.dignity] || p.dignity;
                return (
                  <div key={p.planet} className="border border-[#EAE5DD] rounded-xl p-4 bg-[#FAF8F4] hover:border-[#2D2A26]/15 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: pColor + '15' }}>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: pColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="text-sm font-medium text-[#2D2A26]">{p.planet}</span>
                          <span className="text-[9px] text-[#8C8882]">—</span>
                          <span className="text-[9px] font-mono text-[#8C8882]">{p.label}</span>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#2D2A26]">{p.sign_name} · H{p.house}</span>
                          <span className="text-[8px] font-mono text-[#8C8882]">{p.degree}°</span>
                          {p.dignity && (
                            <span className="text-[8px] font-mono uppercase px-1.5 py-0.5 rounded"
                              style={{ color: dignityColor, backgroundColor: dignityColor + '15' }}>{dignityLabel}</span>
                          )}
                          {p.retrograde && (
                            <span className="text-[8px] font-mono text-[#FF5A00] px-1.5 py-0.5 rounded bg-[#FF5A00]/10">℞ Retro</span>
                          )}
                        </div>
                        {p.interpretation && <p className="text-sm text-[#5C5852] leading-relaxed">{p.interpretation}</p>}
                      </div>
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
              <p className="text-[9px] text-[#8C8882] font-mono mt-3">* Houses approximate without exact birth time.</p>
            )}
          </section>
        )}

        {/* ══ 6. PROFILE MOSAIC — 01-11 intelligence layers, visual tiles ══ */}
        {journalSections.length > 0 && (
          <section className="py-10 border-b border-[#EAE5DD]" data-testid="reading-journal">
            <div className="flex items-end justify-between mb-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">Intelligence Layers</p>
              <p className="text-[9px] text-[#8C8882] font-mono">{journalSections.length} layers · tap to expand</p>
            </div>
            <p className="text-xs text-[#8C8882] mb-8">Your behavioral architecture at a glance.</p>
            <ProfileMosaic sections={journalSections} />
          </section>
        )}

        {/* ══ 7. YOUR FIELD ══ */}
        <section className="py-12" data-testid="your-field">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Your Field</p>
              <h2 className="text-2xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>Who complements you</h2>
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
                <PrismCard key={match.user_id} match={match}
                  onClick={() => navigate(`/match/${match.user_id}`)} rank={i}
                  data-testid={`field-match-${match.user_id}`} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
