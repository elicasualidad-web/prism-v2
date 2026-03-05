import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import PrismCard from '../components/PrismCard';
import LensDial from '../components/LensDial';
import { LENS_DATA } from '../components/LensExplorer';
import { SkeletonCard } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { handleError } from '../lib/errorHandler';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import { Search, SlidersHorizontal, Compass } from 'lucide-react';

const MODE_MAP = { closeness: 'intimacy', friendship: 'friendship', build: 'collaboration' };
const REVERSE_MAP = { intimacy: 'closeness', friendship: 'friendship', collaboration: 'build' };

const SORT_OPTIONS_KEYS = [
  { key: 'overall', labelKey: 'discover.best_overall' },
  { key: 'chemistry', labelKey: 'discover.high_chemistry' },
  { key: 'low_friction', labelKey: 'discover.lowest_friction' },
  { key: 'best_repair', labelKey: 'discover.best_repair' },
];

export default function Discover() {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lensKey, setLensKey] = useState(() => {
    // Use active_mode from user (set on dashboard) if available
    const saved = user?.active_mode;
    if (saved && REVERSE_MAP[saved] === undefined && MODE_MAP[saved]) return saved;
    return REVERSE_MAP[user?.primary_mode] || REVERSE_MAP[user?.active_mode] || 'closeness';
  });
  const [city, setCity] = useState('');
  const [minScore, setMinScore] = useState([0]);
  const [sortBy, setSortBy] = useState('overall');
  const [showFilters, setShowFilters] = useState(false);
  const [showCelebrities, setShowCelebrities] = useState(false);
  const [profile, setProfile] = useState(null);
  const [animating, setAnimating] = useState(false);

  const mode = MODE_MAP[lensKey];
  const lens = LENS_DATA[lensKey];

  useEffect(() => {
    api.getMyProfile().then(setProfile).catch(() => {});
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const params = { mode, limit: 40, min_score: minScore[0], show_celebrities: showCelebrities, lang };
      if (city.trim()) params.city = city.trim();
      setMatches(await api.discover(params));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadMatches(); }, [mode, minScore, showCelebrities, lang]);

  const handleSort = (key) => {
    setAnimating(true);
    setSortBy(key);
    setTimeout(() => setAnimating(false), 400);
  };

  const scores = profile?.pillars ? {
    closeness: profile.pillars.intimacy_index || 0,
    friendship: profile.pillars.friendship_index || 0,
    build: profile.pillars.collaboration_index || 0,
  } : null;

  const sorted = [...matches].sort((a, b) => {
    const ca = a.compatibility || a.teaser || {};
    const cb = b.compatibility || b.teaser || {};
    if (sortBy === 'chemistry') return (cb.attraction || 0) - (ca.attraction || 0);
    if (sortBy === 'low_friction') return (ca.friction || 100) - (cb.friction || 100);
    if (sortBy === 'best_repair') return (cb.repair || 0) - (ca.repair || 0);
    return (b.pillar_score || 0) - (a.pillar_score || 0);
  });

  const activeSortInfo = SORT_OPTIONS_KEYS.find(s => s.key === sortBy);

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="discover-page">
      <Navigation />
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight">
              {t('discover.title')}
            </h1>
            <p className="text-[#5C5852] mt-1">{t('discover.subtitle')}</p>
          </div>
          <button data-testid="toggle-filters-btn" onClick={() => setShowFilters(!showFilters)}
            className="p-3 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] hover:bg-[#F4EFE7] transition-colors">
            <SlidersHorizontal className="w-5 h-5 text-[#2D2A26]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Filters (collapsible) */}
        {showFilters && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 mb-6 prism-shadow animate-fade-in">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">City</Label>
                <form onSubmit={e => { e.preventDefault(); loadMatches(); }} className="relative">
                  <Input data-testid="discover-city-input" value={city} onChange={e => setCity(e.target.value)} placeholder="Any city"
                    className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg pr-10" />
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Search className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
                  </button>
                </form>
              </div>
              <div>
                <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Min Score: {minScore[0]}</Label>
                <Slider data-testid="discover-min-score" value={minScore} onValueChange={setMinScore} max={100} step={5} className="mt-3" />
              </div>
            </div>
          </div>
        )}

        {/* Lens + Sort + Results */}
        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          {/* Left sidebar — Lens + Sort */}
          <div className="space-y-5 animate-fade-in-delay-1">
            {/* Triangle dial — nudged left */}
            <div className="-ml-2">
              <LensDial active={lensKey} onChange={setLensKey} scores={scores} showPanel={false} />
            </div>
            <div className="text-center">
              <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{t('discover.sorting_by')}</p>
              <p className="text-sm font-medium transition-colors duration-300" style={{ color: lens.color }}>
                {lens.name}{lens.subtitle ? ` ${lens.subtitle}` : ''}
              </p>
            </div>

            {/* Sort options */}
            <div className="space-y-1.5">
              {SORT_OPTIONS_KEYS.map(s => (
                <button key={s.key} data-testid={`sort-${s.key}`} onClick={() => handleSort(s.key)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all duration-200 ${
                    sortBy === s.key
                      ? 'bg-[#2D2A26] text-[#FAF8F4]'
                      : 'text-[#5C5852] hover:bg-[#F4EFE7]'
                  }`}>
                  {t(s.labelKey)}
                </button>
              ))}
            </div>

            {/* Celebrity toggle */}
            <button data-testid="toggle-celebrities" onClick={() => setShowCelebrities(!showCelebrities)}
              className={`w-full px-3 py-2 rounded-lg text-xs transition-all border ${showCelebrities ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
              {showCelebrities ? 'Celebrities On' : 'Show Celebrities'}
            </button>
          </div>

          {/* Right — Results */}
          <div>
            {/* Active sort description */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs text-[#8C8882]">{sorted.length} {t('discover.people')}</span>
              <span className="text-[#EAE5DD]">·</span>
              <span className="text-xs text-[#5C5852]">{activeSortInfo?.labelKey ? t(activeSortInfo.labelKey) : ''}</span>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 gap-5">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : sorted.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No matches found"
                description="Try adjusting your filters or check back later."
              />
            ) : (
              <div className={`grid md:grid-cols-2 gap-5 transition-opacity duration-300 ${animating ? 'opacity-50' : 'opacity-100'}`}>
                {sorted.map((match, i) => (
                  <PrismCard
                    key={match.user_id}
                    match={match}
                    matchInfo={match.match_info || {}}
                    onClick={() => navigate(`/match/${match.user_id}`)}
                    rank={i}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
