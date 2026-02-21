import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Shield, UserCheck, Check, Clock } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ClaimProfile() {
  const { profileId } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [claimStatus, setClaimStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/profiles/${profileId}/public`).then(r => r.json()),
      fetch(`${API}/profiles/${profileId}/claim-status`).then(r => r.json()),
    ]).then(([prof, status]) => {
      setProfile(prof);
      setClaimStatus(status);
    }).finally(() => setLoading(false));
  }, [profileId]);

  // Handle OAuth return with session_id
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes('session_id=')) return;
    const sessionId = new URLSearchParams(hash.substring(1)).get('session_id');
    if (!sessionId) return;

    setClaiming(true);
    fetch(`${API}/profiles/${profileId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
      credentials: 'include',
    })
      .then(r => r.json())
      .then(data => {
        if (data.ok) {
          if (data.status === 'approved' && data.user) {
            setUser(data.user);
            navigate('/dashboard', { replace: true });
          } else {
            // Pending celebrity claim
            setClaimStatus({ ...claimStatus, claimable: false });
            setProfile(prev => ({ ...prev, pending: true }));
          }
        }
      })
      .catch(console.error)
      .finally(() => setClaiming(false));
  }, [profileId]);

  const handleClaim = () => {
    const redirectUrl = `${window.location.origin}/claim/${profileId}`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <p className="text-[#5C5852]">Profile not found.</p>
    </div>
  );

  const isClaimed = claimStatus?.is_claimed;
  const isCeleb = claimStatus?.is_celebrity;

  return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center px-4 py-12" data-testid="claim-page">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <img src="https://static.prod-images.emergentagent.com/jobs/bcdf8143-5b2d-4194-9920-54546f363977/images/ef99c5527ce1df72596d1b9f661868d1c03787facf079f26a3420785e31ce2f2.png" alt="Prism" className="h-8 w-8 object-contain" />
          <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
        </div>

        {/* Profile Card */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-4 text-2xl text-[#8C8882]">
            {profile.display_name?.charAt(0)}
          </div>
          <h2 className="text-2xl font-medium text-[#2D2A26] mb-1">{profile.display_name}</h2>
          {profile.city && <p className="text-sm text-[#8C8882] mb-4">{profile.city}</p>}

          {/* Pillars */}
          {profile.pillars && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Closeness', val: profile.pillars.closeness },
                { label: 'Friendship', val: profile.pillars.friendship_pace },
                { label: 'Build', val: profile.pillars.build_together },
              ].map(p => p.val != null && (
                <div key={p.label} className="text-center p-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                  <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(p.val)}</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{p.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Claim states */}
          {isClaimed ? (
            <div className="bg-[#F4EFE7] rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 text-[#5C5852]">
                <Check className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-sm">This profile has been claimed.</span>
              </div>
              <Button onClick={() => navigate('/')} className="mt-3 bg-[#2D2A26] text-[#FAF8F4] rounded-lg w-full">
                Explore Prism
              </Button>
            </div>
          ) : profile.pending ? (
            <div className="bg-[#F6E6A8]/15 border border-[#F6E6A8]/30 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 text-[#5C5852] mb-2">
                <Clock className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-sm font-medium">Claim submitted</span>
              </div>
              <p className="text-xs text-[#8C8882]">Celebrity profiles require admin approval. You'll be notified once reviewed.</p>
            </div>
          ) : claiming ? (
            <div className="flex items-center justify-center gap-2 py-4">
              <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-[#5C5852]">Setting up your account...</span>
            </div>
          ) : (
            <div>
              <p className="text-sm text-[#5C5852] mb-4">
                {isCeleb
                  ? 'This is a public figure profile. Claiming requires verification.'
                  : 'Someone created this profile for you. Claim it to make it yours.'}
              </p>
              <Button
                data-testid="claim-register-btn"
                onClick={handleClaim}
                className="w-full bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg py-5 gap-2"
              >
                {isCeleb ? (
                  <><Shield className="w-4 h-4" strokeWidth={1.5} /> This is me — verify & claim</>
                ) : (
                  <><UserCheck className="w-4 h-4" strokeWidth={1.5} /> This is me — create my account</>
                )}
              </Button>
              <p className="text-[10px] text-[#8C8882] mt-3">
                Sign in with Google to claim this profile. Your birth data remains private.
              </p>
            </div>
          )}
        </div>

        {/* What is Prism */}
        <div className="text-center mt-6">
          <p className="text-xs text-[#8C8882]">
            Prism maps how people move together — pull, tension, steadiness, and repair.
          </p>
          <button onClick={() => navigate('/')} className="text-xs text-[#5C5852] underline underline-offset-4 mt-2 hover:text-[#2D2A26]">
            Learn more about Prism
          </button>
        </div>
      </div>
    </div>
  );
}
