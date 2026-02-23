import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import PersonCard from '../components/PersonCard';
import PrismCard from '../components/PrismCard';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Compass, Users, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [dailyMatches, setDailyMatches] = useState([]);
  const [dailyPicks, setDailyPicks] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCelebs, setShowCelebs] = useState(false);

  const loadData = async (celebToggle) => {
    try {
      const [prof, matches, pend, daily] = await Promise.all([
        api.getMyProfile(),
        api.discover({ mode: user?.primary_mode || 'intimacy', limit: 6, show_celebrities: celebToggle || false }),
        api.getPendingConnections(),
        api.getDailyMatches().catch(() => ({ picks: [] }))
      ]);
      setProfile(prof);
      setDailyMatches(matches);
      setPending(pend);
      setDailyPicks(daily.picks || []);
    } catch (e) {
      if (e.message?.includes('onboarding')) navigate('/onboarding');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.onboarded) loadData(showCelebs);
    else if (user && !user.onboarded) navigate('/onboarding');
  }, [user, navigate, showCelebs]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="dashboard-page">
      <Navigation />
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10 animate-fade-in">
          <div>
            <h1 className="text-4xl md:text-5xl font-light text-[#2D2A26] tracking-tight">
              {t('dashboard.welcome', { name: user?.display_name?.split(' ')[0] || '' })}
            </h1>
            <p className="text-[#5C5852] mt-2">{t('dashboard.subtitle')}</p>
          </div>
          {pending.length > 0 && (
            <Button data-testid="pending-connections-btn" variant="outline" onClick={() => navigate('/connections?tab=pending')} className="border-[#EAE5DD] rounded-lg gap-2 text-xs">
              {pending.length} Pending Request{pending.length > 1 ? 's' : ''}
            </Button>
          )}
          <Button variant="outline" onClick={async () => {
            try {
              const r = await api.createSignatureShare();
              const url = `${window.location.origin}/s/${r.share_id}`;
              await navigator.clipboard.writeText(url);
              toast.success('Signature link copied — share it!');
            } catch (e) { toast.error(e.message); }
          }} className="border-[#EAE5DD] rounded-lg gap-2 text-xs" data-testid="share-signature-btn">
            {t('dashboard.share_signature')}
          </Button>
        </div>

        {/* PersonCard */}
        {profile && (
          <div className="mb-12 animate-fade-in-delay-1">
            <PersonCard profile={profile} user={user} />
          </div>
        )}

        {/* Today's Picks */}
        {dailyPicks.length > 0 && (
          <div className="mb-10 animate-fade-in-delay-1">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[#C9A830]" strokeWidth={1.5} />
              <h2 className="text-xl font-normal text-[#2D2A26]">  {t('dashboard.todays_picks')}</h2>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] ml-2">{t('dashboard.refreshes_daily')}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {dailyPicks.map(pick => (
                <button key={pick.user_id} onClick={() => navigate(`/match/${pick.user_id}`)}
                  data-testid={`daily-pick-${pick.user_id}`}
                  className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 text-left hover:-translate-y-0.5 hover:shadow-md transition-all prism-shadow">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                      {pick.picture ? <img src={pick.picture} alt="" className="w-full h-full object-cover" /> : pick.display_name?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#2D2A26] truncate">{pick.display_name}</p>
                      {pick.city && <p className="text-[10px] text-[#8C8882] truncate">{pick.city}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ArchetypeSymbol type={pick.match_type} size={14} />
                    <span className="text-[10px] text-[#5C5852] truncate">{pick.match_type}</span>
                  </div>
                  <div className="mt-1.5 text-lg font-mono font-medium text-[#2D2A26]">{pick.score}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* People Near You */}
        <div className="animate-fade-in-delay-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-normal text-[#2D2A26]">
                {t('dashboard.people_near_you')}
              </h2>
              <p className="text-sm text-[#5C5852]">
                {dailyMatches.length === 0 && !showCelebs ? t('dashboard.connect_to_see') : t('dashboard.sorted_by_connect')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCelebs(!showCelebs)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all border ${
                  showCelebs ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30'
                }`}
              >
                {showCelebs ? t('dashboard.celebrities_on') : t('dashboard.explore_celebrities')}
              </button>
              <Button
                data-testid="discover-btn"
                variant="outline"
                onClick={() => navigate('/discover')}
                className="border-[#EAE5DD] rounded-lg gap-2"
              >
                <Compass className="w-4 h-4" strokeWidth={1.5} /> {t('dashboard.discover_all')}
              </Button>
            </div>
          </div>

          {dailyMatches.length === 0 ? (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
              <Users className="w-10 h-10 text-[#8C8882] mx-auto mb-4" strokeWidth={1.5} />
              <h3 className="text-xl font-medium text-[#2D2A26] mb-2">
                {showCelebs ? 'No celebrity matches yet' : 'Your circle starts here'}
              </h3>
              <p className="text-sm text-[#5C5852] mb-4">
                {showCelebs
                  ? 'Celebrity profiles will appear here when you toggle them on.'
                  : 'Connect with people to see your dynamics. Or explore celebrity profiles to see Prism in action.'}
              </p>
              <div className="flex items-center justify-center gap-3">
                {!showCelebs && (
                  <Button onClick={() => setShowCelebs(true)} variant="outline" className="border-[#EAE5DD] rounded-lg">
                    {t('dashboard.explore_celebrities')}
                  </Button>
                )}
                <Button onClick={() => navigate('/discover')} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">
                  Discover People
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {dailyMatches.map(match => (
                <PrismCard
                  key={match.user_id}
                  match={match}
                  matchInfo={match.match_info || {}}
                  onClick={() => navigate(`/match/${match.user_id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
