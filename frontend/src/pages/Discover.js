import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import PrismCard from '../components/PrismCard';
import LensDial from '../components/LensDial';
import { LENS_DATA } from '../components/LensExplorer';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import { Search, SlidersHorizontal } from 'lucide-react';

const MODE_MAP = { closeness: 'intimacy', friendship: 'friendship', build: 'collaboration' };
const REVERSE_MAP = { intimacy: 'closeness', friendship: 'friendship', collaboration: 'build' };

export default function Discover() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lensKey, setLensKey] = useState(REVERSE_MAP[user?.primary_mode] || 'closeness');
  const [city, setCity] = useState('');
  const [minScore, setMinScore] = useState([0]);
  const [sortBy, setSortBy] = useState('overall');
  const [showFilters, setShowFilters] = useState(false);
  const [showCelebrities, setShowCelebrities] = useState(false);
  const [profile, setProfile] = useState(null);

  const mode = MODE_MAP[lensKey];
  const lens = LENS_DATA[lensKey];

  useEffect(() => {
    api.getMyProfile().then(setProfile).catch(() => {});
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const params = { mode, limit: 40, min_score: minScore[0], show_celebrities: showCelebrities };
      if (city.trim()) params.city = city.trim();
      const data = await api.discover(params);
      setMatches(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMatches(); }, [mode, minScore, showCelebrities]);

  const handleCitySearch = (e) => {
    e.preventDefault();
    loadMatches();
  };

  const scores = profile?.pillars ? {
    closeness: profile.pillars.intimacy_index || 0,
    friendship: profile.pillars.friendship_index || 0,
    build: profile.pillars.collaboration_index || 0,
  } : null;

  const forces = profile?.forces || null;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="discover-page">
      <Navigation />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight">Discover</h1>
            <p className="text-[#5C5852] mt-1">People ranked by how well you move together.</p>
          </div>
          <button data-testid="toggle-filters-btn" onClick={() => setShowFilters(!showFilters)}
            className="p-3 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] hover:bg-[#F4EFE7] transition-colors">
            <SlidersHorizontal className="w-5 h-5 text-[#2D2A26]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Lens Dial + Filters side by side */}
        <div className="grid md:grid-cols-[240px_1fr] gap-6 mb-6">
          {/* Left — Lens Dial */}
          <div className="animate-fade-in-delay-1">
            <LensDial
              active={lensKey}
              onChange={setLensKey}
              scores={scores}
              forces={forces}
              showPanel={false}
            />
            {/* Sorting indicator */}
            <div className="mt-3 text-center">
              <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">Sorting Discover by</p>
              <p className="text-sm font-medium transition-colors duration-300" style={{ color: lens.color }} data-testid="sorting-indicator">
                {lens.name}{lens.subtitle ? ` ${lens.subtitle}` : ''}
              </p>
              <p className="text-[10px] text-[#8C8882] italic mt-0.5">"{lens.usedFor}"</p>
            </div>
          </div>

          {/* Right — Results area */}
          <div>
            {/* Filters (collapsible) */}
            {showFilters && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 mb-5 prism-shadow animate-fade-in">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">City</Label>
                    <form onSubmit={handleCitySearch} className="relative">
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

            {/* Sort + Celebrity toggles */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mr-1">Sort</p>
              {[
                { key: 'overall', label: 'Best Overall' },
                { key: 'chemistry', label: 'High Chemistry' },
                { key: 'low_friction', label: 'Lowest Friction' },
                { key: 'best_repair', label: 'Best Repair' },
              ].map(s => (
                <button key={s.key} data-testid={`sort-${s.key}`} onClick={() => setSortBy(s.key)}
                  className={`px-3 py-1 rounded-full text-xs transition-all border ${sortBy === s.key ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] bg-[#FAF8F4] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
                  {s.label}
                </button>
              ))}
              <span className="text-[#EAE5DD] mx-1">|</span>
              <button data-testid="toggle-celebrities" onClick={() => setShowCelebrities(!showCelebrities)}
                className={`px-3 py-1 rounded-full text-xs transition-all border ${showCelebrities ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] bg-[#FAF8F4] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
                {showCelebrities ? 'Celebrities On' : 'Show Celebrities'}
              </button>
            </div>

            {/* Results */}
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : matches.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
                <p className="text-[#5C5852]">No matches found. Try adjusting filters.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5 animate-fade-in-delay-2">
                {[...matches].sort((a, b) => {
                  const ca = a.compatibility || {};
                  const cb = b.compatibility || {};
                  if (sortBy === 'chemistry') return (cb.attraction || 0) - (ca.attraction || 0);
                  if (sortBy === 'low_friction') return (ca.friction || 0) - (cb.friction || 0);
                  if (sortBy === 'best_repair') return (cb.repair || 0) - (ca.repair || 0);
                  return (b.pillar_score || 0) - (a.pillar_score || 0);
                }).map(match => (
                  <PrismCard key={match.user_id} match={match} matchInfo={match.match_info || {}} onClick={() => navigate(`/match/${match.user_id}`)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
