import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import CompatibilityRadar from '../components/CompatibilityRadar';
import EmotionalWeather from '../components/EmotionalWeather';
import MatchTypeProfile from '../components/MatchTypeProfile';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import SynastryChart from '../components/SynastryChart';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { ArrowLeft, UserPlus, MessageCircle, AlertTriangle, Lightbulb, Star, Clock, CheckCircle, ShieldOff, Layers, Fingerprint, RefreshCw, Scale, Shield, Flame, Heart as HeartIcon } from 'lucide-react';
import { toast } from 'sonner';

const ACCENT_MAP = {
  blush: '#E10600', peach: '#FF5A00', butter: '#FFD400', sage: '#7ED321',
  sky: '#00C2D1', lavender: '#6A00FF', dusty_rose: '#E10098'
};

export default function MatchDetail() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [activeType, setActiveType] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const [showSynastry, setShowSynastry] = useState(false);
  const [synastryData, setSynastryData] = useState(null);
  const [showDeeper, setShowDeeper] = useState(false);

  useEffect(() => {
    api.getCompatibility(userId, lang).then(setData).catch(e => {
      toast.error('Failed to load compatibility');
      navigate('/discover');
    }).finally(() => setLoading(false));
  }, [userId, lang, navigate]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      await api.requestConnection(userId);
      toast.success('Connection request sent');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setConnecting(false);
    }
  };

  const handleBlock = async () => {
    if (blocked) {
      try {
        await api.unblockUser(userId);
        setBlocked(false);
        toast.success('User unblocked');
      } catch (e) { toast.error(e.message); }
    } else {
      try {
        await api.blockUser(userId);
        setBlocked(true);
        toast.success('User blocked');
      } catch (e) { toast.error(e.message); }
    }
  };

  const handleSynastry = async () => {
    if (showSynastry) { setShowSynastry(false); return; }
    try {
      const [myChart, theirChart] = await Promise.all([
        api.getChartData(user.user_id),
        api.getChartData(userId),
      ]);
      setSynastryData({ myChart, theirChart });
      setShowSynastry(true);
    } catch (e) { toast.error('Could not load chart data'); }
  };

  if (loading || !data) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { target_user, indices, match, match_info, secondary_info, explanations } = data;
  const matchColor = ACCENT_MAP[match_info?.color] || '#1E7FCB';

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="match-detail-page">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Back */}
        <button
          data-testid="match-back-btn"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> {t('match_detail.back')}
        </button>

        {/* Header Card */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow mb-6 animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#EAE5DD]">
                {target_user.picture ? (
                  <img src={target_user.picture} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882] text-xl">
                    {target_user.display_name?.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-normal text-[#2D2A26]">
                  {target_user.display_name}
                </h1>
                <div className="flex items-center gap-3 mt-1 text-sm text-[#5C5852]">
                  {target_user.sun_sign && <span>{target_user.sun_sign} {t('match_detail.sun_label')}</span>}
                  {target_user.moon_sign && <span>{target_user.moon_sign} {t('match_detail.moon_label')}</span>}
                  {target_user.city && <span>{target_user.city}</span>}
                </div>
                {/* Time accuracy badge */}
                {target_user.time_accuracy && target_user.time_accuracy !== 'exact' && (
                  <div className="flex items-center gap-1 mt-1" data-testid="match-time-accuracy">
                    {target_user.time_accuracy === 'unknown'
                      ? <AlertTriangle className="w-3 h-3 text-[#E10600]" strokeWidth={1.5} />
                      : <Clock className="w-3 h-3 text-[#FF5A00]" strokeWidth={1.5} />}
                    <span className="text-xs" style={{ color: target_user.time_accuracy === 'unknown' ? '#E40303' : '#FF8C00' }}>
                      {target_user.time_accuracy === 'unknown' ? t('match_detail.time_unknown') : t('match_detail.time_estimated')}
                    </span>
                  </div>
                )}
              </div>

              {/* Bio + interests */}
              {target_user.bio && <p className="text-sm text-[#5C5852] mt-2">{target_user.bio}</p>}
              {target_user.interests?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {target_user.interests.map((int, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852] border border-[#EAE5DD]">{int}</span>
                  ))}
                </div>
              )}

              {/* Photos */}
              {target_user.photos?.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {target_user.photos.map((p, i) => (
                    <div key={i} className="w-16 h-16 rounded-xl overflow-hidden border border-[#EAE5DD] flex-shrink-0">
                      <img src={p} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                data-testid="match-report-btn"
                variant="outline"
                onClick={() => navigate(`/report/${userId}`)}
                className="border-[#EAE5DD] rounded-lg gap-2"
              >
                <Star className="w-4 h-4" strokeWidth={1.5} /> {t('match_detail.full_report')}
              </Button>
              <Button
                data-testid="match-message-btn"
                variant="outline"
                onClick={() => navigate(`/connections?to=${userId}`)}
                className="border-[#EAE5DD] rounded-lg gap-2"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} /> {t('match_detail.message')}
              </Button>
              <Button
                data-testid="match-connect-btn"
                onClick={handleConnect}
                disabled={connecting}
                className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2"
              >
                <UserPlus className="w-4 h-4" strokeWidth={1.5} />
                {connecting ? t('match_detail.sending') : t('match_detail.connect')}
              </Button>
              <Button
                data-testid="match-block-btn"
                variant="outline"
                onClick={handleBlock}
                className={`rounded-lg gap-2 text-xs ${blocked ? 'border-[#E40303] text-[#E40303]' : 'border-[#EAE5DD] text-[#8C8882]'}`}
              >
                <ShieldOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                {blocked ? t('match_detail.unblock') : t('match_detail.block')}
              </Button>
            </div>
          </div>

          {/* Match Type Selector — primary/secondary/tertiary + shadow toggles */}
          {(() => {
            const allTypes = match.all_types || [];
            const selected = activeType || match.primary_match_type;
            const selectedInfo = data.all_match_info?.[selected] || match_info || {};
            const selectedColor = selectedInfo.accent || matchColor;
            const qualified = allTypes.filter(t => t.qualifies);
            const unqualified = allTypes.filter(t => !t.qualifies);

            return (
              <div className="mt-6">
                {/* Top 3 — Primary, Secondary, Tertiary */}
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  <TypePill name={match.primary_match_type} displayName={data.match_display} label="Primary" active={selected === match.primary_match_type}
                    color={matchColor} onClick={() => setActiveType(null)} />
                  {match.secondary_match_type && (
                    <TypePill name={match.secondary_match_type} displayName={data.secondary_display} label="Secondary" active={selected === match.secondary_match_type}
                      color={data.all_match_info?.[match.secondary_match_type]?.accent || '#EAE5DD'} onClick={() => setActiveType(match.secondary_match_type)} />
                  )}
                  {match.tertiary_match_type && (
                    <TypePill name={match.tertiary_match_type} displayName={data.tertiary_display} label="Third" active={selected === match.tertiary_match_type}
                      color={data.all_match_info?.[match.tertiary_match_type]?.accent || '#EAE5DD'} onClick={() => setActiveType(match.tertiary_match_type)} />
                  )}
                </div>
                {/* Shadow toggles — remaining types */}
                <div className="flex flex-wrap gap-1.5">
                  {allTypes.filter(t => t.type !== match.primary_match_type && t.type !== match.secondary_match_type && t.type !== match.tertiary_match_type).map(t => (
                    <button key={t.type} onClick={() => setActiveType(t.type)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] transition-all border ${
                        selected === t.type
                          ? 'border-[#2D2A26] bg-[#2D2A26] text-white'
                          : t.qualifies
                            ? 'border-[#EAE5DD] bg-[#FAF8F4] text-[#5C5852] hover:border-[#2D2A26]/40'
                            : 'border-[#EAE5DD] bg-transparent text-[#B0AAA2] hover:text-[#5C5852] hover:border-[#EAE5DD]'
                      }`}>
                      <ArchetypeSymbol type={t.type} size={11} />
                      {(data.match_types_display && data.match_types_display[t.type]) || t.type}
                    </button>
                  ))}
                </div>
                {/* Active type tagline */}
                {selectedInfo?.tagline && (
                  <p className="text-[#5C5852] mt-3 italic">"{selectedInfo.tagline}"</p>
                )}
              </div>
            );
          })()}

          {/* Emotional Weather — feeling language, no numbers */}
          {data.plutchik && (
            <div className="mt-4 pt-4 border-t border-[#EAE5DD]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('match_detail.emotional_weather')}</p>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[#5C5852]">
                    <span className="text-[#8C8882]">{t('match_detail.when_working')} </span>
                    {data.plutchik.good_state?.dyads?.[0]
                      ? `${t('emotions.feels_like')} ${t('emotions.dyads.' + data.plutchik.good_state.dyads[0][0], {defaultValue: data.plutchik.good_state.dyads[0][0]})} — ${t('emotions.grounded_in')} ${t('emotions.' + data.plutchik.good_state.top?.[0]?.[0], {defaultValue: data.plutchik.good_state.top?.[0]?.[0]})} ${t('emotions.and')} ${t('emotions.' + data.plutchik.good_state.top?.[1]?.[0], {defaultValue: data.plutchik.good_state.top?.[1]?.[0]})}.`
                      : `${t('emotions.' + data.plutchik.good_state?.top?.[0]?.[0], {defaultValue: data.plutchik.good_state?.top?.[0]?.[0]})} ${t('emotions.tends_to_rise')}${data.plutchik.good_state?.top?.[1]?.[0] ? `, ${t('emotions.alongside')} ${t('emotions.' + data.plutchik.good_state.top[1][0], {defaultValue: data.plutchik.good_state.top[1][0]})}` : ''}.`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5C5852]">
                    <span className="text-[#8C8882]">{t('match_detail.under_stress_label')} </span>
                    {data.plutchik.stress_state?.dyads?.[0]
                      ? `${t('emotions.shifts_toward')} ${t('emotions.dyads.' + data.plutchik.stress_state.dyads[0][0], {defaultValue: data.plutchik.stress_state.dyads[0][0]})} — ${t('emotions.driven_by')} ${t('emotions.' + data.plutchik.stress_state.top?.[0]?.[0], {defaultValue: data.plutchik.stress_state.top?.[0]?.[0]})}.`
                      : `${t('emotions.' + data.plutchik.stress_state?.top?.[0]?.[0], {defaultValue: data.plutchik.stress_state?.top?.[0]?.[0]})} ${t('emotions.tends_to_rise')}${data.plutchik.stress_state?.top?.[1]?.[0] ? `, ${t('emotions.alongside')} ${t('emotions.' + data.plutchik.stress_state.top[1][0], {defaultValue: data.plutchik.stress_state.top[1][0]})}` : ''}.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Match Type Full Profile Card — uses active type */}
        {(() => {
          const displayType = activeType || match.primary_match_type;
          // Use translated match_info for primary type, fall back to all_match_info for others
          const displayInfo = (!activeType || activeType === match.primary_match_type)
            ? (data.match_info || data.all_match_info?.[displayType] || match_info || {})
            : (data.all_match_info?.[displayType] || match_info || {});
          const displayName = data.match_types_display?.[displayType] || displayType;
          return displayInfo && (
            <div className="mb-6 animate-fade-in-delay-1">
              <MatchTypeProfile matchInfo={displayInfo} matchName={displayName} typeKey={displayType} />
            </div>
          );
        })()}

        {/* Compatibility Indices + Risk Anchor */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in-delay-1">
            <h3 className="text-xl font-normal text-[#2D2A26] mb-5">
              {t('match_detail.how_you_move')}
            </h3>
            <div className="space-y-3.5">
              {[
                { key: 'attraction', label: t('indices.attraction'), color: '#E10600', tip: 'How strong the pull is between you' },
                { key: 'stability', label: t('indices.stability'), color: '#FFD400', tip: 'How grounded the connection feels' },
                { key: 'repair', label: t('indices.reconnection'), color: '#7ED321', tip: 'How well you recover after friction' },
                { key: 'structural_similarity', label: t('indices.similarity'), color: '#00A651', tip: 'How alike your inner patterns are' },
                { key: 'friction', label: t('indices.friction'), color: '#FF5A00', tip: 'How easily you trigger each other' },
                { key: 'power_imbalance', label: t('indices.balance'), color: '#00C2D1', tip: 'Whether the dynamic feels equal' },
                { key: 'alignment', label: t('indices.alignment'), color: '#2E5BFF', tip: 'Do you want the same future?' },
                { key: 'charge', label: t('indices.charge'), color: '#6A00FF', tip: 'How much energetic charge ignites between you' },
                { key: 'resilience', label: t('indices.resilience'), color: '#E10098', tip: 'How much pressure this can hold before breaking' },
              ].map(idx => (
                <div key={idx.key} className="group relative">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[#2D2A26] font-medium cursor-help border-b border-dotted border-[#D8D3CB]">{idx.label}</span>
                    <span className="text-sm font-mono text-[#5C5852] ml-3 flex-shrink-0">{Math.round(indices[idx.key])}</span>
                  </div>
                  <div className="h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${indices[idx.key]}%`, backgroundColor: idx.color }} />
                  </div>
                  {/* Tooltip on hover */}
                  <div className="absolute left-0 -top-8 bg-[#2D2A26] text-[#FAF8F4] text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                    {idx.tip}
                  </div>
                </div>
              ))}
            </div>
            {/* Risk anchor — human interpretation */}
            <div className="mt-4 bg-[#F4EFE7] rounded-lg p-3">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">{t('match_detail.something_notice')}</p>
              <p className="text-xs text-[#5C5852]">
                {indices.structural_similarity > 70 && indices.friction < 30
                  ? t('match_detail.anchor_similarity')
                  : indices.attraction > 80 && indices.stability < 60
                  ? t('match_detail.anchor_intensity')
                  : indices.repair > 80 && indices.friction > 40
                  ? t('match_detail.anchor_repair')
                  : t('match_detail.anchor_default')}
              </p>
            </div>
            {/* Reflective prompt under indices */}
            <div className="mt-4 pt-3 border-t border-[#EAE5DD]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">{t('match_detail.reflect_together')}</p>
              <p className="text-xs text-[#5C5852] italic">{t('match_detail.reflect_prompt')}</p>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in-delay-2">
            <h3 className="text-xl font-normal text-[#2D2A26] mb-5">
              {t('match_detail.how_patterns_compare')}
            </h3>
            <CompatibilityRadar myForces={data.my_forces} theirForces={data.target_forces} />
          </div>
        </div>

        {/* Synastry Chart */}
        <div className="mb-6">
          <Button data-testid="synastry-toggle" variant="outline" onClick={handleSynastry}
            className="w-full border-[#EAE5DD] rounded-xl py-4 gap-2 text-sm mb-3">
            <Layers className="w-4 h-4" strokeWidth={1.5} />
            {showSynastry ? t('match_detail.hide_charts') : t('match_detail.synastry_toggle')}
          </Button>
          {showSynastry && synastryData && (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in">
              <h3 className="text-xl font-normal text-[#2D2A26] mb-4">{t("match_detail.synastry_title")}</h3>
              <p className="text-xs text-[#5C5852] mb-4">{t('match_detail.synastry_desc')}</p>
              <SynastryChart
                chartA={synastryData.myChart}
                chartB={synastryData.theirChart}
                nameA={user?.display_name?.split(' ')[0] || 'You'}
                nameB={target_user?.display_name?.split(' ')[0] || 'Them'}
                size={520}
              />
            </div>
          )}
        </div>

        {/* What This Might Spark Between You */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow mb-6 animate-fade-in-delay-3">
          <h3 className="text-xl font-normal text-[#2D2A26] mb-5">
            {t('match_detail.what_might_spark')}
          </h3>
          <div className="space-y-5">
            {/* What's working */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-[#FFD400]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">{t('match_detail.what_feels_steady')}</span>
              </div>
              <ul className="space-y-2">
                {explanations.reasons.map((r, i) => (
                  <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                    <span className="inline-block w-2 h-2 rounded-full mr-1 mt-1.5 flex-shrink-0" style={{ backgroundColor: '#2D9B2D' }} />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            {/* What to watch */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-[#FF5A00]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">{t('match_detail.where_tension')}</span>
              </div>
              <p className="text-sm text-[#5C5852] pl-6">{explanations.primary_risk}</p>
            </div>
            {/* What to do */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-[#00C2D1]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">{t('match_detail.what_helps')}</span>
              </div>
              <p className="text-sm text-[#5C5852] pl-6">{explanations.next_move}</p>
            </div>
          </div>
        </div>

        {/* About active type */}
        {(() => {
          const dt = activeType || match.primary_match_type;
          // Use translated match_info for primary type (description is translated by backend)
          const isPrimary = !activeType || activeType === match.primary_match_type;
          const di = isPrimary
            ? (data.match_info || data.all_match_info?.[dt] || match_info || {})
            : (data.all_match_info?.[dt] || match_info || {});
          // For secondary/tertiary types, get translated description if available
          const translatedDesc = isPrimary
            ? di.description
            : (data.all_match_info_translated?.[dt]?.description || di.description);
          return translatedDesc && (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow mb-6">
              <h3 className="text-xl font-normal text-[#2D2A26] mb-3">{t('match_detail.what_means', {name: data.match_types_display?.[dt] || dt})}</h3>
              <p className="text-[#5C5852] leading-relaxed">{translatedDesc}</p>
            </div>
          );
        })()}

        {/* Deeper Patterns — entry point */}
        {data.deeper_patterns && (
          <div className="mb-6">
            <button onClick={() => setShowDeeper(true)} data-testid="open-deeper"
              className="w-full bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow text-center hover:border-[#2D2A26]/20 transition-all group">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">{t('match_detail.deeper_pattern')}</p>
              <p className="text-lg font-light text-[#2D2A26] mb-2">
                {data.deeper_patterns.attachment_a?.label} {t('deeper.meets')} {data.deeper_patterns.attachment_b?.label}
              </p>
              <p className="text-xs text-[#5C5852] italic mb-4">
                {data.deeper_patterns.loop_type?.type !== 'low_signal'
                  ? `${t('deeper.loop_prefix')}: ${data.deeper_patterns.loop_type?.display || data.deeper_patterns.loop_type?.type?.replace(/_/g, ' ')}`
                  : data.deeper_patterns.power_dynamic?.split('.')[0]}
              </p>
              <span className="text-xs text-[#8C8882] group-hover:text-[#2D2A26] transition-colors">{t('match_detail.read_full')} →</span>
            </button>
          </div>
        )}

        {/* Deeper Pattern — fullscreen read mode */}
        {showDeeper && data.deeper_patterns && (
          <DeeperPatternReader
            dp={data.deeper_patterns}
            nameA={user?.display_name?.split(' ')[0] || 'You'}
            nameB={target_user?.display_name?.split(' ')[0] || 'Them'}
            onClose={() => setShowDeeper(false)}
          />
        )}

      </main>
    </div>
  );
}

function TypePill({ name, displayName, label, active, color, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2">
      <span className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</span>
      <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${active ? 'shadow-sm' : 'opacity-60 hover:opacity-100'}`}
        style={{ backgroundColor: active ? color + '30' : 'transparent', borderColor: color, color: '#2D2A26' }}>
        <ArchetypeSymbol type={name} color={active ? color : '#8C8882'} size={16} />
        {displayName || name}
      </span>
    </button>
  );
}


/* ═══ DEEPER PATTERN READER — engine mode ═══ */
function DeeperPatternReader({ dp, nameA, nameB, onClose }) {
  const { t } = useI18n();
  const [stress, setStress] = useState(false);
  const m = dp.mechanics || {};

  // Loop flow steps
  const LOOP_FLOWS = {
    pursuer_withdrawer: ['One seeks closeness', 'Other pulls away', 'Distance grows', 'Pursuit intensifies', 'Cycle repeats'],
    volatility: ['Small trigger', 'Rapid escalation', 'High-intensity clash', 'Slow recovery', 'Tension rebuilds'],
    hot_cold: ['Intense connection', 'Sudden distance', 'Confusion', 'Magnetic pull back', 'Repeat'],
    high_harmony: ['Smooth flow', 'Comfort deepens', 'Edges soften', 'Avoidance hides', 'Autopilot risk'],
    power_strain: ['One leads', 'Other adapts', 'Resentment builds', 'Silent friction', 'Eruption or withdrawal'],
    mirror_amplification: ['Shared pattern activates', 'Both amplify', 'Blind spots align', 'No one disrupts', 'Pattern deepens'],
    over_structured: ['Routine forms', 'Safety increases', 'Spontaneity drops', 'Flatness grows', 'Duty replaces desire'],
    low_signal: ['Neutral state', 'Low activation', 'Neither pulls', 'Drift begins', 'Disconnection risk'],
  };
  const flowSteps = dp.loop_type?.flow_steps || LOOP_FLOWS[dp.loop_type?.type] || LOOP_FLOWS.low_signal;

  const attachPos = (raw) => raw === 'anxious_leaning' ? 18 : raw === 'secure_leaning' ? 45 : raw === 'avoidant_leaning' ? 72 : 50;

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F3ED] overflow-auto" data-testid="deeper-reader">
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#F6F3ED]/90 backdrop-blur-sm border-b border-[#EAE5DD]">
        <div className="max-w-2xl mx-auto px-6 py-3 flex items-center justify-between">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">{t('deeper.title')} · {nameA} & {nameB}</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setStress(!stress)}
              className={`px-3 py-1 rounded-lg text-[10px] font-mono transition-all ${stress ? 'bg-[#E40303] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882]'}`}>
              {stress ? t('deeper.under_stress') : t('deeper.baseline')}
            </button>
            <button onClick={onClose} className="text-sm text-[#8C8882] hover:text-[#2D2A26]">{t('deeper.close')}</button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 pt-20 pb-16">
        {/* ─── ATTACHMENT ─── */}
        <div className="mb-16">
          <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#6B3FA0] mb-6">{t('deeper.attachment')}</p>
          <div className="grid grid-cols-2 gap-6 mb-4">
            <div>
              <p className="text-[10px] text-[#8C8882] mb-0.5">{nameA}</p>
              <p className="text-lg font-light text-[#2D2A26] mb-1">{dp.attachment_a?.label}</p>
              <p className="text-sm text-[#5C5852] leading-relaxed">{stress ? dp.attachment_a?.stress : dp.attachment_a?.description}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#8C8882] mb-0.5">{nameB}</p>
              <p className="text-lg font-light text-[#2D2A26] mb-1">{dp.attachment_b?.label}</p>
              <p className="text-sm text-[#5C5852] leading-relaxed">{stress ? dp.attachment_b?.stress : dp.attachment_b?.description}</p>
            </div>
          </div>
          {/* Polarity axis */}
          <div className="relative h-px bg-[#2D2A26]/15 mt-8 mb-2">
            <span className="absolute left-0 -top-5 text-[9px] text-[#6B3FA0]">{t('deeper.closeness')}</span>
            <span className="absolute right-0 -top-5 text-[9px] text-[#8C8882]">{t('deeper.space')}</span>
            <div className="absolute -top-1.5 w-3 h-3 rounded-full bg-[#6B3FA0] transition-all duration-500" style={{ left: `${attachPos(dp.attachment_a?.raw)}%` }} />
            <div className="absolute -top-1.5 w-3 h-3 rounded-full border-2 border-[#6B3FA0] bg-[#F6F3ED] transition-all duration-500" style={{ left: `${attachPos(dp.attachment_b?.raw)}%` }} />
          </div>
          <div className="flex justify-between text-[8px] text-[#8C8882] mb-4"><span>{nameA} ●</span><span>{nameB} ○</span></div>
          {/* Mechanics row */}
          <div className="flex gap-4 text-[9px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-3 py-2">
            <span>{t('deeper.closeness_gap')} <span className="text-[#2D2A26]">{m.closeness_gap}</span></span>
            <span>{t('deeper.autonomy_gap')} <span className="text-[#2D2A26]">{m.autonomy_gap}</span></span>
            <span>{t('deeper.repair_capacity')} <span className="text-[#2D2A26]">{m.repair_capacity?.[0]}</span> / <span className="text-[#2D2A26]">{m.repair_capacity?.[1]}</span></span>
          </div>
        </div>

        {/* ─── CONFLICT LOOP ─── */}
        <div className="mb-16">
          <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#FF8C00] mb-4">{t('deeper.conflict_pattern')}</p>
          <p className="text-2xl font-light text-[#2D2A26] mb-3 capitalize">{dp.loop_type?.display || dp.loop_type?.type?.replace(/_/g, ' ')}</p>
          <p className="text-sm text-[#5C5852] leading-relaxed mb-6">{stress ? dp.loop_type?.stress : dp.loop_type?.description}</p>
          {/* Loop flow diagram */}
          <div className="flex items-center gap-0 mb-4 overflow-x-auto">
            {flowSteps.map((step, i) => (
              <div key={i} className="flex items-center flex-shrink-0">
                <div className={`px-3 py-1.5 rounded-lg text-[9px] text-center ${stress && i >= 2 ? 'bg-[#FF8C00]/10 text-[#FF8C00] border border-[#FF8C00]/20' : 'bg-[#F4EFE7] text-[#2D2A26]'}`}>
                  {step}
                </div>
                {i < flowSteps.length - 1 && <span className="text-[#8C8882] mx-1 text-xs flex-shrink-0">→</span>}
              </div>
            ))}
          </div>
          {/* Mechanics row */}
          <div className="flex gap-4 text-[9px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-3 py-2">
            <span>{t('deeper.friction')} <span className="text-[#FF8C00]">{m.friction}</span></span>
            <span>{t('deeper.repair_delay')} <span className={m.repair_delay === 'High' ? 'text-[#E40303]' : m.repair_delay === 'Moderate' ? 'text-[#FF8C00]' : 'text-[#2D9B2D]'}>{m.repair_delay}</span></span>
            <span>{t('deeper.escalation_risk')} <span className={m.escalation_risk === 'High' ? 'text-[#E40303]' : m.escalation_risk === 'Moderate' ? 'text-[#FF8C00]' : 'text-[#2D9B2D]'}>{m.escalation_risk}</span></span>
          </div>
        </div>

        {/* ─── POWER DYNAMIC ─── */}
        <div className="mb-16">
          <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#D63384] mb-4">{t('deeper.power_dynamic')}</p>
          <p className="text-lg font-light text-[#2D2A26] leading-relaxed mb-4">{dp.power_dynamic}</p>
          {/* Power axis */}
          <div className="relative h-px bg-[#2D2A26]/15 mt-6 mb-2">
            <span className="absolute left-0 -top-5 text-[9px] text-[#D63384]">{nameA} {t('deeper.leads')}</span>
            <span className="absolute right-0 -top-5 text-[9px] text-[#8C8882]">{nameB} {t('deeper.leads')}</span>
            <div className="absolute -top-1.5 w-3 h-3 rounded-full bg-[#D63384] transition-all duration-500" style={{ left: `${50 - (dp.power_balance || 0) / 2}%` }} />
          </div>
          {/* Mechanics */}
          <div className="flex gap-4 text-[9px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-3 py-2 mt-6">
            <span>{t('deeper.balance')} <span className="text-[#2D2A26]">{m.balance}</span></span>
            <span>{t('deeper.structure_gap')} <span className="text-[#2D2A26]">{m.structure_gap}</span></span>
            <span>{t('deeper.confrontation')} <span className="text-[#2D2A26]">{m.confrontation?.[0]}</span> / <span className="text-[#2D2A26]">{m.confrontation?.[1]}</span></span>
          </div>
        </div>

        {/* ─── STRENGTHS / RISKS side by side ─── */}
        <div className="grid grid-cols-2 gap-0 mb-16 rounded-xl overflow-hidden border border-[#EAE5DD]">
          <div className="p-5 bg-[#2D9B2D]/5">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#2D9B2D] mb-3">{t('deeper.what_holds')}</p>
            {dp.what_strengthens?.map((s, i) => (
              <p key={i} className="text-sm text-[#2D2A26] mb-2 flex items-start gap-2"><span className="w-1 h-1 rounded-full mt-2 bg-[#2D9B2D] flex-shrink-0" />{s}</p>
            ))}
          </div>
          <div className="p-5 bg-[#E40303]/5 border-l border-[#EAE5DD]">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#E40303] mb-3">{t('deeper.what_breaks')}</p>
            {dp.what_weakens?.map((s, i) => (
              <p key={i} className="text-sm text-[#2D2A26] mb-2 flex items-start gap-2"><span className="w-1 h-1 rounded-full mt-2 bg-[#E40303] flex-shrink-0" />{s}</p>
            ))}
          </div>
        </div>

        {/* ─── HONEST TRUTH — system output ─── */}
        <div className="mb-16">
          <div className="w-full h-px bg-[#2D2A26]/10 mb-8" />
          <p className="text-[8px] font-mono uppercase tracking-[0.4em] text-[#8C8882] text-center mb-4">{t('deeper.system_read')}</p>
          <p className="text-center text-2xl font-light text-[#2D2A26] leading-relaxed max-w-md mx-auto mb-6">
            {dp.honest_truth}
          </p>
          {/* Compact signal row */}
          <div className="flex justify-center flex-wrap gap-4 text-[9px] font-mono text-[#8C8882]">
            <span>{t('deeper.pull')} <span style={{color:'#E10600'}}>{m.attraction}</span></span>
            <span>{t('deeper.friction')} <span style={{color:'#FF5A00'}}>{m.friction}</span></span>
            <span>{t('deeper.ground')} <span style={{color:'#FFD400'}}>{m.stability}</span></span>
            <span>{t('deeper.repair')} <span style={{color:'#00C2D1'}}>{m.repair}</span></span>
            <span>{t('deeper.align')} <span style={{color:'#FFD400'}}>{m.alignment}</span></span>
            <span>{t('deeper.charge')} <span style={{color:'#6A00FF'}}>{m.charge}</span></span>
            <span>{t('deeper.resil')} <span style={{color:'#E10098'}}>{m.resilience}</span></span>
          </div>
          <div className="w-full h-px bg-[#2D2A26]/10 mt-8" />
        </div>

        <div className="text-center pb-8">
          <button onClick={onClose} className="text-sm text-[#8C8882] hover:text-[#2D2A26] transition-colors">{t('deeper.back_to')} {nameA} × {nameB}</button>
        </div>
      </div>
    </div>
  );
}
