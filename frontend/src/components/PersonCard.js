import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import NatalChart from './NatalChart';
import LensExplorer from './LensExplorer';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
const PLANET_COLORS = { Sun: '#E40303', Moon: '#FF8C00', Mars: '#FF8C00', Mercury: '#FFD400', Jupiter: '#2D9B2D', Venus: '#1E7FCB', Saturn: '#6B3FA0', Rahu: '#D63384', Ketu: '#E40303' };

// Human-first names, planet as secondary ID
const PLANET_HUMAN = {
  Sun: 'Direction & Authority',
  Moon: 'Emotional Processing',
  Mars: 'Activation & Desire',
  Mercury: 'Articulation & Analysis',
  Jupiter: 'Expansion & Meaning',
  Venus: 'Bonding & Attraction',
  Saturn: 'Structure & Discipline',
  Rahu: 'Intensity & Obsession',
  Ketu: 'Detachment & Release',
};

function getStressMove(traits) {
  if (!traits) return 'Pattern unclear at this resolution.';
  const t = traits;
  if ((t.AvoidanceDrive || 0) >= 60) return 'Under pressure, space-seeking increases. Contact reduces. Processing tends to go internal.';
  if ((t.ConfrontationDrive || 0) >= 60) return 'Under pressure, directness increases. Confrontation accelerates toward resolution.';
  if ((t.ExclusivityNeed || 0) >= 60) return 'Under pressure, reassurance-seeking increases. Emotional monitoring intensifies.';
  if ((t.StructureNeed || 0) >= 60) return 'Under pressure, structure-seeking increases. Ambiguity tolerance drops.';
  return 'At baseline, regulation tends to hold. Processing stays internal. Re-engagement follows cooldown.';
}

export default function PersonCard({ profile, user }) {
  const { t } = useI18n();
  const [showDetails, setShowDetails] = useState(false);

  if (!profile?.forces || !profile?.pillars) return null;

  const forces = profile.forces;
  const pillars = profile.pillars;
  const chartMeta = profile.chart_meta;
  const timeAccuracy = profile.time_accuracy || 'exact';

  const PLANET_HUMAN = {
    Sun: t('person_card.planets.Sun'),
    Moon: t('person_card.planets.Moon'),
    Mars: t('person_card.planets.Mars'),
    Mercury: t('person_card.planets.Mercury'),
    Jupiter: t('person_card.planets.Jupiter'),
    Venus: t('person_card.planets.Venus'),
    Saturn: t('person_card.planets.Saturn'),
    Rahu: t('person_card.planets.Rahu'),
    Ketu: t('person_card.planets.Ketu'),
  };

  const getStressMove = (tr) => {
    if (!tr) return t('person_card.stress_unclear');
    if ((tr.AvoidanceDrive || 0) >= 60) return t('person_card.stress_avoidance');
    if ((tr.ConfrontationDrive || 0) >= 60) return t('person_card.stress_confrontation');
    if ((tr.ExclusivityNeed || 0) >= 60) return t('person_card.stress_exclusivity');
    if ((tr.StructureNeed || 0) >= 60) return t('person_card.stress_structure');
    return t('person_card.stress_baseline');
  };

  const SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  // Compute top 3 forces and top 2 risks (lowest)
  const forceEntries = PLANETS.map(p => ({ planet: p, value: Math.round(forces[p] || 0) }));
  const sorted = [...forceEntries].sort((a, b) => b.value - a.value);
  const top3 = sorted.slice(0, 3);
  const bottom2 = [...forceEntries].sort((a, b) => a.value - b.value).slice(0, 2);

  // Compute traits for stress move (simplified inline)
  const pf = forces;
  const P = pillars;
  const traits = {
    AvoidanceDrive: Math.min(100, 0.45 * (pf.Rahu || 0) + 0.35 * (pf.Saturn || 0) + 0.20 * (100 - (P.intimacy_index || 0))),
    ConfrontationDrive: Math.min(100, 0.60 * (pf.Mars || 0) + 0.20 * (pf.Sun || 0) + 0.20 * (P.collaboration_index || 0)),
    ExclusivityNeed: Math.min(100, 0.55 * (P.intimacy_index || 0) + 0.25 * (pf.Saturn || 0) + 0.20 * (pf.Ketu || 0)),
    StructureNeed: Math.min(100, 0.60 * (pf.Saturn || 0) + 0.25 * (P.friendship_index || 0) + 0.15 * (pf.Jupiter || 0)),
  };
  const stressMove = getStressMove(traits);

  const pillarLabel = (name, val) => {
    if (val >= 60) return t('person_card.high_demand');
    if (val >= 40) return t('person_card.moderate');
    if (val >= 25) return t('person_card.low_demand');
    return t('person_card.minimal');
  };

  const pillarData = [
    { name: 'Closeness', value: Math.round(pillars.intimacy_index || 0), color: '#E40303', label: pillarLabel('intimacy', pillars.intimacy_index || 0) },
    { name: 'Friendship pace', value: Math.round(pillars.friendship_index || 0), color: '#1E7FCB', label: pillarLabel('friendship', pillars.friendship_index || 0) },
    { name: 'Build together', value: Math.round(pillars.collaboration_index || 0), color: '#2D9B2D', label: pillarLabel('collaboration', pillars.collaboration_index || 0) },
  ];

  const TIME_LABELS = {
    exact: { label: t('person_card.exact_birth'), sub: t('person_card.exact_birth_sub'), color: '#2D9B2D' },
    estimated: { label: t('person_card.estimated_birth'), sub: t('person_card.estimated_birth_sub'), color: '#FFD400' },
    unknown: { label: t('person_card.unknown_birth'), sub: t('person_card.unknown_birth_sub'), color: '#E40303' },
  };
  const timeBadge = TIME_LABELS[timeAccuracy];

  const looksEncrypted = (v) => {
    if (typeof v !== 'string') return false;
    const t = v.trim();
    return /^gAAAAA[A-Za-z0-9_\-+/=]+$/.test(t);
  };

  const safeBirthDate = (() => {
    const v = profile?.birth_info?.birth_date;
    if (!v || looksEncrypted(v)) return '';
    const d = new Date(`${v}T12:00:00`);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  })();
  const safeBirthTime = (() => {
    const v = profile?.birth_info?.birth_time;
    if (!v || looksEncrypted(v) || String(v).toLowerCase().includes('invalid')) return '';
    return String(v);
  })();
  const safeBirthCity = (() => {
    const v = profile?.birth_info?.city;
    if (!v || looksEncrypted(v) || String(v).toLowerCase().includes('invalid')) return '';
    return String(v);
  })();

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow" data-testid="person-card">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#EAE5DD]">
            {user?.picture ? (
              <img src={user.picture} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xl text-[#8C8882]">
                {user?.display_name?.charAt(0) || user?.name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-medium text-[#2D2A26]">{user?.display_name || user?.name}</h2>
            {/* Time accuracy — trust state, not shame */}
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: timeBadge.color }} />
              <span className="text-xs text-[#5C5852]">{timeBadge.label}</span>
            </div>
            {/* Birth info — always visible */}
            {profile.birth_info && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1.5">
                {safeBirthDate && (
                  <span className="text-[11px] text-[#8C8882] font-mono">{safeBirthDate}</span>
                )}
                {safeBirthTime && (
                  <span className="text-[11px] text-[#8C8882] font-mono">{safeBirthTime}</span>
                )}
                {safeBirthCity && (
                  <span className="text-[11px] text-[#8C8882]">{safeBirthCity}</span>
                )}
              </div>
            )}
          </div>
        </div>
        {/* Chart details toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-[#8C8882] hover:text-[#2D2A26] flex items-center gap-1 transition-colors"
          data-testid="toggle-chart-details"
        >
          {showDetails ? t('person_card.hide_chart') : t('person_card.show_chart')}
          {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Chart details (hidden by default) */}
      {/* Chart details + Natal Chart */}
      {showDetails && chartMeta && (
        <div className="mb-6 animate-fade-in">
          <div className="p-4 bg-[#F4EFE7] rounded-xl text-xs text-[#5C5852] space-y-1 mb-4">
            <p className="font-mono uppercase tracking-wider text-[#8C8882] text-[10px] mb-2">{t('person_card.chart_reference')}</p>
            <p>Sun: {SIGN_NAMES[chartMeta.sun_sign]} · Moon: {SIGN_NAMES[chartMeta.moon_sign]} · Lagna: {SIGN_NAMES[chartMeta.lagna_sign]}</p>
            <p>Ayanamsa: Lahiri · Houses: Whole Sign · Engine: v{chartMeta.chart_math_version}</p>
          </div>
          <ChartLoader userId={user?.user_id} />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Top Forces + Risks + Stress */}
        <div className="space-y-5">
          {/* Top 3 Drivers */}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{t('person_card.strongest_signals')}</p>
            <div className="space-y-2.5">
              {top3.map(f => (
                <div key={f.planet}>
                  <div className="flex justify-between items-baseline mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PLANET_COLORS[f.planet] }} />
                      <span className="text-sm font-medium text-[#2D2A26]">{PLANET_HUMAN[f.planet]}</span>
                      <span className="text-[10px] text-[#8C8882]">({f.planet})</span>
                    </div>
                    <span className="text-sm font-mono text-[#2D2A26]">{f.value}</span>
                  </div>
                  <div className="h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${f.value}%`, backgroundColor: PLANET_COLORS[f.planet] }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top 2 Risks (lowest forces) */}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{t('person_card.quiet_areas')}</p>
            <div className="space-y-2">
              {bottom2.map(f => (
                <div key={f.planet} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#EAE5DD]" />
                    <span className="text-sm text-[#5C5852]">{f.planet}</span>
                  </div>
                  <span className="text-sm font-mono text-[#8C8882]">{f.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Default Stress Move */}
          <div className="bg-[#F4EFE7] rounded-xl p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('person_card.under_pressure')}</p>
            <p className="text-sm text-[#2D2A26]">{stressMove}</p>
          </div>

          {/* Best match insight */}
          <div className="bg-[#00C2D1]/10 border border-[#00C2D1]/30 rounded-xl p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('person_card.best_match_pattern')}</p>
            <p className="text-sm text-[#2D2A26]">
              {top3[0]?.value > 60
                ? t('person_card.best_match_high', { planet: PLANET_HUMAN[top3[0]?.planet]?.split(' ')[0]?.toLowerCase() })
                : t('person_card.best_match_balanced')}
            </p>
          </div>
        </div>

        {/* Right: Interactive Lens Explorer */}
        <div className="space-y-5">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{t('person_card.how_you_show_up')}</p>
            <LensExplorer
              scores={{
                closeness: pillars.intimacy_index || 0,
                friendship: pillars.friendship_index || 0,
                build: pillars.collaboration_index || 0,
              }}
              forces={forces}
            />
          </div>

          {/* All 9 forces grid (compact) */}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{t('person_card.force_profile')}</p>
            <div className="grid grid-cols-3 gap-2">
              {PLANETS.map(p => (
                <div key={p} className="text-center px-2 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                  <div className="text-xs text-[#8C8882]">{p}</div>
                  <div className="text-sm font-mono font-medium text-[#2D2A26]">{Math.round(forces[p] || 0)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartLoader({ userId }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForce, setShowForce] = useState(false);

  useEffect(() => {
    if (!userId) return;
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/chart/${userId}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(setChartData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div className="flex justify-center py-8"><div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;
  if (!chartData) return <p className="text-xs text-[#8C8882] text-center py-4">Chart data unavailable. (userId: {userId || 'none'})</p>;

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Natal Chart</p>
        <label className="flex items-center gap-1 text-[10px] text-[#8C8882] cursor-pointer">
          <input type="checkbox" checked={showForce} onChange={e => setShowForce(e.target.checked)} className="w-3 h-3" />
          Force overlay
        </label>
      </div>
      <NatalChart chartData={chartData} size={580} showForceOverlay={showForce} />
    </div>
  );
}

