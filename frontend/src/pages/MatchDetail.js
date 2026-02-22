import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import CompatibilityRadar from '../components/CompatibilityRadar';
import EmotionalWeather from '../components/EmotionalWeather';
import MatchTypeProfile from '../components/MatchTypeProfile';
import ClaimButton from '../components/ClaimButton';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import SynastryChart from '../components/SynastryChart';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { ArrowLeft, UserPlus, MessageCircle, AlertTriangle, Lightbulb, Star, Share2, Clock, CheckCircle, Copy, ShieldOff, Layers, Fingerprint, RefreshCw, Scale, Shield, Flame, Heart as HeartIcon } from 'lucide-react';
import { toast } from 'sonner';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5'
};

export default function MatchDetail() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [activeType, setActiveType] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const [showSynastry, setShowSynastry] = useState(false);
  const [synastryData, setSynastryData] = useState(null);

  useEffect(() => {
    api.getCompatibility(userId).then(setData).catch(e => {
      toast.error('Failed to load compatibility');
      navigate('/discover');
    }).finally(() => setLoading(false));
  }, [userId, navigate]);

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

  const handleShare = async () => {
    try {
      const result = await api.createSnapshot(userId);
      const url = `${window.location.origin}/snapshot/${result.snapshot_id}`;
      await navigator.clipboard.writeText(url);
      toast.success('Snapshot link copied to clipboard');
    } catch (e) {
      toast.error(e.message || 'Failed to create snapshot');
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
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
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
                  {target_user.sun_sign && <span>{target_user.sun_sign} Sun</span>}
                  {target_user.moon_sign && <span>{target_user.moon_sign} Moon</span>}
                  {target_user.city && <span>{target_user.city}</span>}
                </div>
                {/* Time accuracy badge */}
                {target_user.time_accuracy && target_user.time_accuracy !== 'exact' && (
                  <div className="flex items-center gap-1 mt-1" data-testid="match-time-accuracy">
                    {target_user.time_accuracy === 'unknown'
                      ? <AlertTriangle className="w-3 h-3 text-[#F4B6B6]" strokeWidth={1.5} />
                      : <Clock className="w-3 h-3 text-[#F6C8A8]" strokeWidth={1.5} />}
                    <span className="text-xs" style={{ color: target_user.time_accuracy === 'unknown' ? '#E40303' : '#FF8C00' }}>
                      {target_user.time_accuracy === 'unknown' ? 'Unknown birth time — readings are approximate' : 'Estimated birth time — slight variation possible'}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ClaimButton profileUserId={userId} />
              <Button
                data-testid="match-report-btn"
                variant="outline"
                onClick={() => navigate(`/report/${userId}`)}
                className="border-[#EAE5DD] rounded-lg gap-2"
              >
                <Star className="w-4 h-4" strokeWidth={1.5} /> Full Report
              </Button>
              <Button
                data-testid="match-share-btn"
                variant="outline"
                onClick={handleShare}
                className="border-[#EAE5DD] rounded-lg gap-2"
              >
                <Share2 className="w-4 h-4" strokeWidth={1.5} /> Share
              </Button>
              <Button
                data-testid="match-connect-btn"
                onClick={handleConnect}
                disabled={connecting}
                className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2"
              >
                <UserPlus className="w-4 h-4" strokeWidth={1.5} />
                {connecting ? 'Sending...' : 'Connect'}
              </Button>
              <Button
                data-testid="match-block-btn"
                variant="outline"
                onClick={handleBlock}
                className={`rounded-lg gap-2 text-xs ${blocked ? 'border-[#E40303] text-[#E40303]' : 'border-[#EAE5DD] text-[#8C8882]'}`}
              >
                <ShieldOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                {blocked ? 'Unblock' : 'Block'}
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
                  <TypePill name={match.primary_match_type} label="Primary" active={selected === match.primary_match_type}
                    color={matchColor} onClick={() => setActiveType(null)} />
                  {match.secondary_match_type && (
                    <TypePill name={match.secondary_match_type} label="Secondary" active={selected === match.secondary_match_type}
                      color={data.all_match_info?.[match.secondary_match_type]?.accent || '#EAE5DD'} onClick={() => setActiveType(match.secondary_match_type)} />
                  )}
                  {match.tertiary_match_type && (
                    <TypePill name={match.tertiary_match_type} label="Third" active={selected === match.tertiary_match_type}
                      color={data.all_match_info?.[match.tertiary_match_type]?.accent || '#EAE5DD'} onClick={() => setActiveType(match.tertiary_match_type)} />
                  )}
                </div>
                {/* Shadow toggles — remaining types */}
                <div className="flex flex-wrap gap-1.5">
                  {allTypes.filter(t => t.type !== match.primary_match_type && t.type !== match.secondary_match_type && t.type !== match.tertiary_match_type).map(t => (
                    <button key={t.type} onClick={() => setActiveType(t.type)}
                      className={`px-2.5 py-1 rounded-full text-[10px] transition-all border ${
                        selected === t.type
                          ? 'border-[#2D2A26] bg-[#2D2A26] text-white'
                          : t.qualifies
                            ? 'border-[#EAE5DD] bg-[#FAF8F4] text-[#5C5852] hover:border-[#2D2A26]/40'
                            : 'border-[#EAE5DD] bg-transparent text-[#B0AAA2] hover:text-[#5C5852] hover:border-[#EAE5DD]'
                      }`}>
                      {t.type}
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
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Emotional Weather</p>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[#5C5852]">
                    <span className="text-[#8C8882]">When it's working: </span>
                    {data.plutchik.good_state?.dyads?.[0]
                      ? `Feels like ${data.plutchik.good_state.dyads[0][0]} — grounded in ${data.plutchik.good_state.top?.[0]?.[0]} and ${data.plutchik.good_state.top?.[1]?.[0]}.`
                      : `Dominant feeling: ${data.plutchik.good_state?.top?.[0]?.[0]} and ${data.plutchik.good_state?.top?.[1]?.[0]}.`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5C5852]">
                    <span className="text-[#8C8882]">Under stress: </span>
                    {data.plutchik.stress_state?.dyads?.[0]
                      ? `Shifts toward ${data.plutchik.stress_state.dyads[0][0]} — driven by ${data.plutchik.stress_state.top?.[0]?.[0]}.`
                      : `${data.plutchik.stress_state?.top?.[0]?.[0]} tends to rise${data.plutchik.stress_state?.top?.[1]?.[0] ? `, alongside ${data.plutchik.stress_state.top[1][0]}` : ''}.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Match Type Full Profile Card — uses active type */}
        {(() => {
          const displayType = activeType || match.primary_match_type;
          const displayInfo = data.all_match_info?.[displayType] || match_info || {};
          return displayInfo && (
            <div className="mb-6 animate-fade-in-delay-1">
              <MatchTypeProfile matchInfo={displayInfo} matchName={displayType} />
            </div>
          );
        })()}

        {/* Compatibility Indices + Risk Anchor */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in-delay-1">
            <h3 className="text-xl font-normal text-[#2D2A26] mb-5">
              How You Move Together
            </h3>
            <div className="space-y-3.5">
              {[
                { key: 'attraction', label: 'Attraction', color: '#E40303', tip: 'How strong the pull is between you' },
                { key: 'stability', label: 'Stability', color: '#2D9B2D', tip: 'How grounded the connection feels' },
                { key: 'repair', label: 'Reconnection', color: '#1E7FCB', tip: 'How well you recover after friction' },
                { key: 'structural_similarity', label: 'Similarity', color: '#6B3FA0', tip: 'How alike your inner patterns are' },
                { key: 'friction', label: 'Friction', color: '#FF8C00', tip: 'How easily you trigger each other' },
                { key: 'power_imbalance', label: 'Power Balance', color: '#D63384', tip: 'Whether the dynamic feels equal' },
                { key: 'alignment', label: 'Alignment', color: '#F5C518', tip: 'Do you want the same future?' },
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
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Something to Notice</p>
              <p className="text-xs text-[#5C5852]">
                {indices.structural_similarity > 70 && indices.friction < 30
                  ? 'Similarity is high. What feels easy now can quietly amplify avoidance. Deliberate novelty keeps this alive.'
                  : indices.attraction > 80 && indices.stability < 60
                  ? 'The pull is strong but the ground is still forming. Without pacing, intensity tends to cycle.'
                  : indices.repair > 80 && indices.friction > 40
                  ? 'Recovery is strong — but relying on repair alone can mask recurring patterns. Prevention matters here.'
                  : 'The foundation is solid. Stay attentive and it holds.'}
              </p>
            </div>
            {/* Reflective prompt under indices */}
            <div className="mt-4 pt-3 border-t border-[#EAE5DD]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Reflect together</p>
              <p className="text-xs text-[#5C5852] italic">Do these feel accurate? Where do you feel tension most? What helps you repair?</p>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in-delay-2">
            <h3 className="text-xl font-normal text-[#2D2A26] mb-5">
              How Your Patterns Compare
            </h3>
            <CompatibilityRadar myForces={data.my_forces} theirForces={data.target_forces} />
          </div>
        </div>

        {/* Synastry Chart */}
        <div className="mb-6">
          <Button data-testid="synastry-toggle" variant="outline" onClick={handleSynastry}
            className="w-full border-[#EAE5DD] rounded-xl py-4 gap-2 text-sm mb-3">
            <Layers className="w-4 h-4" strokeWidth={1.5} />
            {showSynastry ? 'Hide Charts' : 'View Charts Together'} — Synastry Overlay
          </Button>
          {showSynastry && synastryData && (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in">
              <h3 className="text-xl font-normal text-[#2D2A26] mb-4">Synastry — Your Charts Overlaid</h3>
              <p className="text-xs text-[#5C5852] mb-4">Both birth charts on one wheel. Conjunctions (same planet within 10°) are highlighted.</p>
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
            What This Might Spark Between You
          </h3>
          <div className="space-y-5">
            {/* What's working */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-[#F6E6A8]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">What Feels Steady</span>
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
                <AlertTriangle className="w-4 h-4 text-[#F6C8A8]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">Where You Might Feel Tension</span>
              </div>
              <p className="text-sm text-[#5C5852] pl-6">{explanations.primary_risk}</p>
            </div>
            {/* What to do */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-[#B7D3F2]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">What Helps You Reconnect</span>
              </div>
              <p className="text-sm text-[#5C5852] pl-6">{explanations.next_move}</p>
            </div>
          </div>
        </div>

        {/* About active type */}
        {(() => {
          const dt = activeType || match.primary_match_type;
          const di = data.all_match_info?.[dt] || match_info || {};
          return di?.description && (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow mb-6">
              <h3 className="text-xl font-normal text-[#2D2A26] mb-3">What "{dt}" means</h3>
              <p className="text-[#5C5852] leading-relaxed">{di.description}</p>
            </div>
          );
        })()}

        {/* Deeper Patterns */}
        {data.deeper_patterns && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow mb-6 animate-fade-in" data-testid="deeper-patterns">
            <h3 className="text-xl font-normal text-[#2D2A26] mb-6">The Deeper Pattern</h3>

            {/* Attachment Styles */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Fingerprint className="w-4 h-4 text-[#6B3FA0]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">Attachment Style</span>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#F6F3ED] border border-[#EAE5DD]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">{user?.display_name?.split(' ')[0] || 'You'}</p>
                  <p className="text-sm font-medium text-[#2D2A26] mb-1">{data.deeper_patterns.attachment_a?.label}</p>
                  <p className="text-xs text-[#5C5852]">{data.deeper_patterns.attachment_a?.description}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F6F3ED] border border-[#EAE5DD]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">{target_user?.display_name?.split(' ')[0] || 'Them'}</p>
                  <p className="text-sm font-medium text-[#2D2A26] mb-1">{data.deeper_patterns.attachment_b?.label}</p>
                  <p className="text-xs text-[#5C5852]">{data.deeper_patterns.attachment_b?.description}</p>
                </div>
              </div>
            </div>

            {/* Conflict Loop */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <RefreshCw className="w-4 h-4 text-[#FF8C00]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">Conflict Pattern</span>
              </div>
              <div className="p-4 rounded-xl bg-[#FF8C00]/5 border border-[#FF8C00]/15">
                <p className="text-sm font-medium text-[#2D2A26] mb-1 capitalize">{data.deeper_patterns.loop_type?.type?.replace(/_/g, ' ')}</p>
                <p className="text-xs text-[#5C5852]">{data.deeper_patterns.loop_type?.description}</p>
              </div>
            </div>

            {/* Power Dynamic */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Scale className="w-4 h-4 text-[#D63384]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">Power Dynamic</span>
              </div>
              <p className="text-sm text-[#5C5852] pl-1">{data.deeper_patterns.power_dynamic}</p>
            </div>

            {/* What Strengthens / Weakens */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-[#2D9B2D]" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">What Strengthens It</span>
                </div>
                <ul className="space-y-2">
                  {data.deeper_patterns.what_strengthens?.map((s, i) => (
                    <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#2D9B2D]" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Flame className="w-4 h-4 text-[#E40303]" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-[#2D2A26] uppercase tracking-wide font-mono">What Weakens It</span>
                </div>
                <ul className="space-y-2">
                  {data.deeper_patterns.what_weakens?.map((s, i) => (
                    <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#E40303]" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* The Honest Truth */}
            <div className="p-5 rounded-xl bg-[#2D2A26] text-[#FAF8F4]" data-testid="honest-truth">
              <div className="flex items-center gap-2 mb-2">
                <HeartIcon className="w-4 h-4 text-[#F6E6A8]" strokeWidth={1.5} />
                <span className="text-sm font-medium uppercase tracking-wide font-mono">The Honest Truth</span>
              </div>
              <p className="text-sm leading-relaxed opacity-90">{data.deeper_patterns.honest_truth}</p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

function TypePill({ name, label, active, color, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2">
      <span className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</span>
      <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${active ? 'shadow-sm' : 'opacity-60 hover:opacity-100'}`}
        style={{ backgroundColor: active ? color + '30' : 'transparent', borderColor: color, color: '#2D2A26' }}>
        <ArchetypeSymbol type={name} color={active ? color : '#8C8882'} size={16} />
        {name}
      </span>
    </button>
  );
}
