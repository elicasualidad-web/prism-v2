import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { ArrowRight, Shield, Trash2, CheckCircle } from 'lucide-react';

const API = process.env.REACT_APP_BACKEND_URL;

export default function SharedView() {
  const { shareId } = useParams();
  const { login } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/invite/${shareId}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setData)
      .catch(() => setData({ status: 'not_found' }))
      .finally(() => setLoading(false));
  }, [shareId]);

  const handleConsent = async () => {
    setActing(true);
    try {
      await fetch(`${API}/api/invite/${shareId}/consent`, { method: 'POST' });
      setResult('consented');
    } catch { setResult('error'); }
    finally { setActing(false); }
  };

  const handleDelete = async () => {
    setActing(true);
    try {
      await fetch(`${API}/api/invite/${shareId}/delete`, { method: 'POST' });
      setResult('deleted');
    } catch { setResult('error'); }
    finally { setActing(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // Already resolved
  if (result || (data && data.status !== 'pending')) {
    const status = result || data?.status;
    return (
      <div className="min-h-screen bg-[#F6F3ED]">
        <InviteNav login={login} />
        <main className="max-w-lg mx-auto px-6 py-16 text-center">
          {status === 'claimed' && (
            <div>
              <CheckCircle className="w-12 h-12 text-[#2D9B2D] mx-auto mb-4" strokeWidth={1.5} />
              <h1 className="text-2xl font-light text-[#2D2A26] mb-2">Profile claimed</h1>
              <p className="text-sm text-[#5C5852]">You're now on Prism. Complete your profile to see your full dynamics.</p>
            </div>
          )}
          {status === 'consented' && (
            <div>
              <Shield className="w-12 h-12 text-[#1E7FCB] mx-auto mb-4" strokeWidth={1.5} />
              <h1 className="text-2xl font-light text-[#2D2A26] mb-2">Consent recorded</h1>
              <p className="text-sm text-[#5C5852]">{data?.inviter_name || 'Your friend'} can keep your profile in their compass. You can change this anytime.</p>
            </div>
          )}
          {status === 'deleted' && (
            <div>
              <Trash2 className="w-12 h-12 text-[#8C8882] mx-auto mb-4" strokeWidth={1.5} />
              <h1 className="text-2xl font-light text-[#2D2A26] mb-2">Profile deleted</h1>
              <p className="text-sm text-[#5C5852]">Your ghost profile has been removed. The person who created it will be notified.</p>
            </div>
          )}
          {status === 'expired' && (
            <div>
              <p className="text-[#5C5852]">This invite has expired. Ask {data?.ghost_name ? `the person who invited ${data.ghost_name}` : 'them'} to send a new one.</p>
            </div>
          )}
          {(status === 'not_found' || status === 'error') && (
            <div>
              <p className="text-[#5C5852]">This invite is no longer available.</p>
            </div>
          )}
        </main>
      </div>
    );
  }

  const report = data?.mini_report;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="invite-page">
      <InviteNav login={login} />
      <main className="max-w-lg mx-auto px-6 py-10">
        {/* Who invited you */}
        <div className="text-center mb-8 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">You've been invited to Prism</p>
          <div className="flex items-center justify-center gap-3 mb-3">
            {data.inviter_picture && (
              <img src={data.inviter_picture} alt="" className="w-12 h-12 rounded-full border-2 border-[#EAE5DD]" />
            )}
            <div className="text-left">
              <p className="text-lg font-medium text-[#2D2A26]">{data.inviter_name}</p>
              <p className="text-xs text-[#8C8882]">added you to their compass as <span className="text-[#2D2A26] font-medium capitalize">{data.ghost_role}</span></p>
            </div>
          </div>
          <p className="text-sm text-[#5C5852]">
            They created a profile for <span className="font-medium text-[#2D2A26]">{data.ghost_name}</span> — and that's you.
          </p>
        </div>

        {/* Mini synastry report */}
        {report && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-8 animate-fade-in" data-testid="mini-report">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Your dynamic with {data.inviter_name}</p>
            <div className="flex items-center gap-2 mb-2">
              <ArchetypeSymbol type={report.match_type} size={22} />
              <span className="text-lg font-medium text-[#2D2A26]">{report.match_type}</span>
            </div>
            {report.tagline && <p className="text-sm text-[#5C5852] italic mb-4">"{report.tagline}"</p>}

            {/* Polarity bar */}
            <div className="py-2 px-3 rounded-lg bg-[#F6F3ED] mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[8px] font-mono uppercase text-[#E40303]">Pull {report.attraction}</span>
                <span className="text-[8px] font-mono uppercase text-[#FF8C00]">Friction {report.friction}</span>
                <span className="text-[8px] font-mono uppercase text-[#2D9B2D]">Ground {report.stability}</span>
              </div>
              <div className="flex gap-0.5 h-2">
                <div className="flex-1 bg-[#EAE5DD] rounded-l-full overflow-hidden">
                  <div className="h-full rounded-l-full" style={{ width: `${report.attraction}%`, background: 'linear-gradient(90deg, #E40303, #E4030360)' }} />
                </div>
                <div className="flex-1 bg-[#EAE5DD] overflow-hidden">
                  <div className="h-full" style={{ width: `${report.friction}%`, background: 'linear-gradient(90deg, #FF8C00, #FF8C0060)' }} />
                </div>
                <div className="flex-1 bg-[#EAE5DD] rounded-r-full overflow-hidden">
                  <div className="h-full rounded-r-full" style={{ width: `${report.stability}%`, background: 'linear-gradient(90deg, #2D9B2D, #2D9B2D60)' }} />
                </div>
              </div>
            </div>

            {!report.has_birth_time && (
              <p className="text-[9px] text-[#8C8882] italic">Approximate — your birth time wasn't provided. Claim your profile to verify and get full accuracy.</p>
            )}
          </div>
        )}

        {/* What's stored */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-4 mb-8 text-sm text-[#5C5852]">
          <p className="font-medium text-[#2D2A26] mb-1">What {data.inviter_name} stored about you:</p>
          <ul className="space-y-1 text-xs">
            <li>Name: {data.ghost_name}</li>
            <li>Role: {data.ghost_role}</li>
            {report && <li>Birth date provided (used for compatibility — not shown to others)</li>}
            {!report && <li>No birth data provided</li>}
          </ul>
          <p className="text-[10px] text-[#8C8882] mt-2">No raw birth data is ever shared publicly. Only derived patterns are visible.</p>
        </div>

        {/* Three choices */}
        <div className="space-y-3 mb-8">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] text-center mb-2">What do you want to do?</p>

          {/* Option A: Claim */}
          <button onClick={login} data-testid="invite-claim"
            className="w-full p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4] text-left hover:bg-[#2D2A26]/90 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-sm font-medium">Claim & join Prism</span>
              <span className="ml-auto text-[10px] text-[#FAF8F4]/50">Recommended</span>
            </div>
            <p className="text-xs text-[#FAF8F4]/70 ml-8">Create your own account, verify your birth data, and take control of your profile. The ghost profile is replaced with your real one.</p>
          </button>

          {/* Option B: Consent */}
          <button onClick={handleConsent} disabled={acting} data-testid="invite-consent"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#2D2A26]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Shield className="w-5 h-5 text-[#1E7FCB]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">Let them keep it</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Give consent for {data.inviter_name} to keep your profile in their compass. You can revoke this anytime later.</p>
          </button>

          {/* Option C: Delete */}
          <button onClick={handleDelete} disabled={acting} data-testid="invite-delete"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#E40303]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Trash2 className="w-5 h-5 text-[#8C8882]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">Delete completely</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Remove your ghost profile entirely. {data.inviter_name} will see "Deleted by contact" — no details shared.</p>
          </button>
        </div>

        {/* Consent footer */}
        <div className="text-center">
          <p className="text-[10px] text-[#8C8882] leading-relaxed max-w-sm mx-auto">
            Prism is consent-first. This profile exists because {data.inviter_name} cares about understanding the relationship better — you control what happens next.
          </p>
        </div>
      </main>
    </div>
  );
}

function InviteNav({ login }) {
  return (
    <nav className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
      <div className="max-w-lg mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/j67l1qzq_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
          <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
        </div>
      </div>
    </nav>
  );
}
