import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import PersonCard from '../components/PersonCard';
import MatchCard from '../components/MatchCard';
import { Button } from '../components/ui/button';
import { Compass, Users, Bell } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [dailyMatches, setDailyMatches] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [prof, matches, pend] = await Promise.all([
          api.getMyProfile(),
          api.discover({ mode: user?.primary_mode || 'intimacy', limit: 6 }),
          api.getPendingConnections()
        ]);
        setProfile(prof);
        setDailyMatches(matches);
        setPending(pend);
      } catch (e) {
        if (e.message?.includes('onboarding')) navigate('/onboarding');
      } finally {
        setLoading(false);
      }
    };
    if (user?.onboarded) load();
    else if (user && !user.onboarded) navigate('/onboarding');
  }, [user, navigate]);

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
            <h1 className="text-4xl md:text-5xl font-light text-[#2D2A26] tracking-tight" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Welcome back{user?.display_name ? `, ${user.display_name.split(' ')[0]}` : ''}
            </h1>
            <p className="text-[#5C5852] mt-2">Your behavioral intelligence at a glance.</p>
          </div>
          {pending.length > 0 && (
            <Button
              data-testid="pending-connections-btn"
              variant="outline"
              onClick={() => navigate('/connections?tab=pending')}
              className="border-[#EAE5DD] rounded-lg gap-2"
            >
              <Bell className="w-4 h-4" strokeWidth={1.5} />
              {pending.length} Pending
            </Button>
          )}
        </div>

        {/* PersonCard */}
        {profile && (
          <div className="mb-12 animate-fade-in-delay-1">
            <PersonCard profile={profile} user={user} />
          </div>
        )}

        {/* Daily Matches */}
        <div className="animate-fade-in-delay-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-normal text-[#2D2A26]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Today's Matches
              </h2>
              <p className="text-sm text-[#5C5852]">
                Ranked by {user?.primary_mode || 'intimacy'} compatibility
              </p>
            </div>
            <Button
              data-testid="discover-btn"
              variant="outline"
              onClick={() => navigate('/discover')}
              className="border-[#EAE5DD] rounded-lg gap-2"
            >
              <Compass className="w-4 h-4" strokeWidth={1.5} /> Discover All
            </Button>
          </div>

          {dailyMatches.length === 0 ? (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
              <Users className="w-10 h-10 text-[#8C8882] mx-auto mb-4" strokeWidth={1.5} />
              <h3 className="text-xl font-medium text-[#2D2A26] mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                No matches yet
              </h3>
              <p className="text-sm text-[#5C5852] mb-4">Other users need to complete onboarding for matches to appear.</p>
              <Button onClick={() => navigate('/discover')} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">
                Explore Discover
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dailyMatches.map(match => (
                <MatchCard
                  key={match.user_id}
                  match={match}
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
