import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowRight, Shield, Trash2, CheckCircle, Fingerprint, RefreshCw, Heart, Scale, MapPin } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';

const API = process.env.REACT_APP_BACKEND_URL;

const LOOP_FLOWS = {
  pursuer_withdrawer: ['Seek closeness', 'Other pulls away', 'Distance grows', 'Pursuit intensifies', 'Cycle repeats'],
  volatility: ['Small trigger', 'Rapid escalation', 'High-intensity clash', 'Slow recovery', 'Tension rebuilds'],
  hot_cold: ['Intense connection', 'Sudden distance', 'Confusion', 'Pull back', 'Repeat'],
  high_harmony: ['Smooth flow', 'Comfort deepens', 'Edges soften', 'Avoidance hides', 'Autopilot risk'],
  power_strain: ['One leads', 'Other adapts', 'Resentment builds', 'Silent friction', 'Eruption or withdrawal'],
  mirror_amplification: ['Pattern activates', 'Both amplify', 'Blind spots align', 'No disruption', 'Pattern deepens'],
  over_structured: ['Routine forms', 'Safety increases', 'Spontaneity drops', 'Flatness grows', 'Duty replaces desire'],
  low_signal: ['Neutral state', 'Low activation', 'Neither pulls', 'Drift begins', 'Disconnection risk'],
};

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
    try { await fetch(`${API}/api/invite/${shareId}/consent`, { method: 'POST' }); setResult('consented'); } catch { setResult('error'); }
    finally { setActing(false); }
  };

  const handleDelete = async () => {
    setActing(true);
    try { await fetch(`${API}/api/invite/${shareId}/delete`, { method: 'POST' }); setResult('deleted'); } catch { setResult('error'); }
    finally { setActing(false); }
  };

  if (loading) return <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;

  // Resolved states
  if (result || (data && data.status !== 'pending')) {
    const status = result || data?.status;
    const msgs = {
      claimed: { icon: CheckCircle, color: '#7ED321', title: 'Profile claimed', desc: "You're now on Prism. Complete your profile to see your full dynamics." },
      consented: { icon: Shield, color: '#00C2D1', title: 'Consent recorded', desc: `${data?.inviter_name || 'Your friend'} can keep your profile. You can change this anytime.` },
      deleted: { icon: Trash2, color: '#8C8882', title: 'Profile deleted', desc: 'Your ghost profile has been removed.' },
    };
    const m = msgs[status] || { icon: Trash2, color: '#8C8882', title: 'Unavailable', desc: 'This invite is no longer available.' };
    const Icon = m.icon;
    return (
      <div className="min-h-screen bg-[#F6F3ED]">
        <InviteNav />
        <main className="max-w-lg mx-auto px-6 py-16 text-center">
          <Icon className="w-12 h-12 mx-auto mb-4" style={{ color: m.color }} strokeWidth={1.5} />
          <h1 className="text-2xl font-light text-[#2D2A26] mb-2">{m.title}</h1>
          <p className="text-sm text-[#5C5852]">{m.desc}</p>
        </main>
      </div>
    );
  }

  const r = data?.report;
  const idx = r?.indices || {};

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="invite-page">
      <InviteNav />
      <main className="max-w-2xl mx-auto px-6 py-10">
        {/* Hero */}
        <div className="text-center mb-6 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">You've been invited to Prism</p>
          <div className="flex items-center justify-center gap-3 mb-3">
            {data.inviter_picture && <img src={data.inviter_picture} alt="" className="w-12 h-12 rounded-full border-2 border-[#EAE5DD]" />}
            <div className="text-left">
              <p className="text-lg font-medium text-[#2D2A26]">{data.inviter_name}</p>
              <p className="text-xs text-[#8C8882]">added you as <span className="text-[#2D2A26] font-medium capitalize">{data.ghost_role}</span></p>
            </div>
          </div>
        </div>

        {/* Match type hero — like the report page */}
        {r && (
          <>
            <div className="text-center mb-2 animate-fade-in">
              <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight mb-1">
                {data.inviter_name} <span className="text-[#8C8882]">×</span> {data.ghost_name}
              </h1>
              <div className="flex items-center justify-center gap-2 mb-4">
                <ArchetypeSymbol type={r.match_type} size={20} />
                <span className="text-sm text-[#5C5852]">{r.match_type}</span>
              </div>
            </div>

            {/* Tagline as hero truth */}
            {r.tagline && (
              <div className="text-center mb-8 animate-fade-in">
                <p className="text-xl font-light text-[#2D2A26] leading-relaxed max-w-md mx-auto">"{r.tagline}"</p>
                <div className="w-12 h-px bg-[#2D2A26]/20 mx-auto mt-4" />
              </div>
            )}

            {/* Full polarity bar */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow mb-5 animate-fade-in">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">How you two move together</p>
              <div className="space-y-3">
                {[
                  { label: 'Attraction', val: idx.attraction, color: '#E10600' },
                  { label: 'Friction', val: idx.friction, color: '#FF5A00' },
                  { label: 'Stability', val: idx.stability, color: '#FFD400' },
                  { label: 'Reconnection', val: idx.repair, color: '#7ED321' },
                  { label: 'Similarity', val: idx.structural_similarity, color: '#00A651' },
                  { label: 'Balance', val: idx.power_imbalance, color: '#00C2D1' },
                  { label: 'Alignment', val: idx.alignment, color: '#2E5BFF' },
                  { label: 'Charge', val: idx.charge, color: '#6A00FF' },
                  { label: 'Resilience', val: idx.resilience, color: '#E10098' },
                ].map(i => (
                  <div key={i.label} className="flex items-center gap-2">
                    <span className="text-[10px] text-[#8C8882] w-20 text-right">{i.label}</span>
                    <div className="flex-1 h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${i.val || 0}%`, backgroundColor: i.color }} />
                    </div>
                    <span className="text-[10px] font-mono text-[#5C5852] w-6 text-right">{Math.round(i.val || 0)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Feels like + description */}
            {r.feels_like && (
              <div className="mb-5 animate-fade-in">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">What this feels like</p>
                <p className="text-sm text-[#2D2A26]">{r.feels_like}</p>
              </div>
            )}
            {r.description && (
              <div className="mb-5 animate-fade-in">
                <p className="text-sm text-[#5C5852] leading-relaxed">{r.description}</p>
              </div>
            )}

            {/* ═══ DEEPER PATTERN — engine view ═══ */}
            <div className="mb-5 animate-fade-in">
              <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-5">The Deeper Pattern</p>

              {/* Attachment with polarity */}
              <div className="mb-6">
                <div className="flex items-center gap-1.5 mb-3">
                  <Fingerprint className="w-3.5 h-3.5 text-[#6B3FA0]" strokeWidth={1.5} />
                  <span className="text-[9px] font-mono uppercase text-[#6B3FA0]">Attachment</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-[10px] text-[#8C8882]">{data.inviter_name}</p>
                    <p className="text-sm font-medium text-[#2D2A26]">{r.attachment_a?.label}</p>
                    <p className="text-[10px] text-[#5C5852]">{r.attachment_a?.desc}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#8C8882]">{data.ghost_name}</p>
                    <p className="text-sm font-medium text-[#2D2A26]">{r.attachment_b?.label}</p>
                    <p className="text-[10px] text-[#5C5852]">{r.attachment_b?.desc}</p>
                  </div>
                </div>
                {/* Polarity axis */}
                <div className="relative h-px bg-[#2D2A26]/15 mt-4 mb-1">
                  <span className="absolute left-0 -top-4 text-[8px] text-[#6B3FA0]">Closeness</span>
                  <span className="absolute right-0 -top-4 text-[8px] text-[#8C8882]">Space</span>
                  <div className="absolute -top-1 w-2.5 h-2.5 rounded-full bg-[#6B3FA0]" style={{ left: `${r.attachment_a?.raw === 'anxious_leaning' ? 18 : r.attachment_a?.raw === 'secure_leaning' ? 45 : 72}%` }} />
                  <div className="absolute -top-1 w-2.5 h-2.5 rounded-full border-2 border-[#6B3FA0] bg-[#F6F3ED]" style={{ left: `${r.attachment_b?.raw === 'anxious_leaning' ? 18 : r.attachment_b?.raw === 'secure_leaning' ? 45 : 72}%` }} />
                </div>
                {r.mechanics && (
                  <div className="flex gap-3 text-[8px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-2.5 py-1.5 mt-4">
                    <span>Gap <span className="text-[#2D2A26]">{r.mechanics.closeness_gap}</span></span>
                    <span>Autonomy <span className="text-[#2D2A26]">{r.mechanics.autonomy_gap}</span></span>
                  </div>
                )}
              </div>

              {/* Conflict loop with flow */}
              <div className="mb-6">
                <div className="flex items-center gap-1.5 mb-3">
                  <RefreshCw className="w-3.5 h-3.5 text-[#FF8C00]" strokeWidth={1.5} />
                  <span className="text-[9px] font-mono uppercase text-[#FF8C00]">Conflict Pattern</span>
                </div>
                <p className="text-lg font-light text-[#2D2A26] capitalize mb-2">{r.loop_type?.replace(/_/g, ' ')}</p>
                <p className="text-xs text-[#5C5852] mb-3">{r.loop_desc}</p>
                {/* Flow diagram */}
                <div className="flex items-center gap-0 mb-3 overflow-x-auto">
                  {(LOOP_FLOWS[r.loop_type] || LOOP_FLOWS.low_signal).map((step, i, arr) => (
                    <div key={i} className="flex items-center flex-shrink-0">
                      <span className="px-2 py-1 rounded text-[8px] bg-[#F4EFE7] text-[#2D2A26]">{step}</span>
                      {i < arr.length - 1 && <span className="text-[#8C8882] mx-0.5 text-[9px]">→</span>}
                    </div>
                  ))}
                </div>
                {r.mechanics && (
                  <div className="flex gap-3 text-[8px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-2.5 py-1.5">
                    <span>Friction <span className="text-[#FF8C00]">{r.mechanics.friction}</span></span>
                    <span>Repair delay <span className={r.mechanics.repair_delay === 'High' ? 'text-[#E40303]' : 'text-[#2D9B2D]'}>{r.mechanics.repair_delay}</span></span>
                    <span>Escalation <span className={r.mechanics.escalation_risk === 'High' ? 'text-[#E40303]' : 'text-[#2D9B2D]'}>{r.mechanics.escalation_risk}</span></span>
                  </div>
                )}
              </div>

              {/* Power dynamic */}
              {r.power_dynamic && (
                <div className="mb-6">
                  <div className="flex items-center gap-1.5 mb-3">
                    <Scale className="w-3.5 h-3.5 text-[#D63384]" strokeWidth={1.5} />
                    <span className="text-[9px] font-mono uppercase text-[#D63384]">Power Dynamic</span>
                  </div>
                  <p className="text-sm text-[#2D2A26] mb-3">{r.power_dynamic}</p>
                  <div className="relative h-px bg-[#2D2A26]/15 mb-1">
                    <span className="absolute left-0 -top-4 text-[8px] text-[#D63384]">{data.inviter_name}</span>
                    <span className="absolute right-0 -top-4 text-[8px] text-[#8C8882]">{data.ghost_name}</span>
                    <div className="absolute -top-1 w-2.5 h-2.5 rounded-full bg-[#D63384]" style={{ left: `${50 - (r.power_balance || 0) / 2}%` }} />
                  </div>
                </div>
              )}

              {/* Honest truth — system output */}
              {r.honest_truth && (
                <div className="py-5 border-t border-[#EAE5DD]">
                  <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882] text-center mb-3">System Read</p>
                  <p className="text-center text-lg font-light text-[#2D2A26] leading-relaxed max-w-sm mx-auto">{r.honest_truth}</p>
                  {r.mechanics && (
                    <div className="flex justify-center gap-4 text-[8px] font-mono text-[#8C8882] mt-3">
                      <span>Pull <span className="text-[#E40303]">{r.mechanics.attraction}</span></span>
                      <span>Friction <span className="text-[#FF8C00]">{r.mechanics.friction}</span></span>
                      <span>Ground <span className="text-[#2D9B2D]">{r.mechanics.stability}</span></span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Watch for + Try this */}
            {(r.struggles?.length > 0 || r.healthy?.length > 0) && (
              <div className="grid md:grid-cols-2 gap-0 mb-5 rounded-xl overflow-hidden border border-[#EAE5DD] animate-fade-in">
                {r.healthy?.length > 0 && (
                  <div className="p-4 bg-[#2D9B2D]/5">
                    <p className="text-[9px] font-mono uppercase text-[#2D9B2D] mb-2">What helps</p>
                    {r.healthy.map((h, i) => <p key={i} className="text-[11px] text-[#2D2A26] mb-1 flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 bg-[#2D9B2D] flex-shrink-0" />{h}</p>)}
                  </div>
                )}
                {r.struggles?.length > 0 && (
                  <div className="p-4 bg-[#E40303]/5 border-l border-[#EAE5DD]">
                    <p className="text-[9px] font-mono uppercase text-[#E40303] mb-2">Watch for</p>
                    {r.struggles.map((s, i) => <p key={i} className="text-[11px] text-[#2D2A26] mb-1 flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 bg-[#E40303] flex-shrink-0" />{s}</p>)}
                  </div>
                )}
              </div>
            )}

            {/* Emotional weather */}
            {r.emotional_weather && (
              <div className="mb-5 animate-fade-in">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Emotional weather</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-[#7ED321]/10 border border-[#7ED321]/20">
                    <p className="text-[9px] text-[#8C8882] mb-1">When it works</p>
                    <p className="text-sm text-[#2D2A26]">{r.emotional_weather.good_top?.map(e => e[0]).join(' + ')}</p>
                    {r.emotional_weather.good_dyads?.length > 0 && <p className="text-[10px] text-[#5C5852] mt-1">Feels like: {r.emotional_weather.good_dyads.map(d => d[0]).join(', ')}</p>}
                  </div>
                  <div className="p-3 rounded-lg bg-[#E10600]/10 border border-[#E10600]/20">
                    <p className="text-[9px] text-[#8C8882] mb-1">Under stress</p>
                    <p className="text-sm text-[#2D2A26]">{r.emotional_weather.stress_top?.map(e => e[0]).join(' + ')}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Confidence note */}
            {!r.has_birth_time && (
              <div className="bg-[#F5C518]/8 border border-[#F5C518]/20 rounded-lg px-4 py-3 mb-5 animate-fade-in">
                <p className="text-xs text-[#2D2A26]">This reading is approximate — your birth time wasn't provided.</p>
                <p className="text-[10px] text-[#5C5852] mt-0.5">Claim your profile and verify your birth time for a fully accurate chart.</p>
              </div>
            )}
          </>
        )}

        {/* Data transparency */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-4 mb-8 text-sm text-[#5C5852] animate-fade-in">
          <p className="font-medium text-[#2D2A26] mb-1">What {data.inviter_name} stored:</p>
          <p className="text-xs">Name: {data.ghost_name} · Role: {data.ghost_role}{r ? ' · Birth date provided' : ''}</p>
          <p className="text-[10px] text-[#8C8882] mt-1">No raw birth data is ever shared publicly.</p>
        </div>

        {/* Three choices */}
        <div className="space-y-3 mb-8 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] text-center mb-2">What do you want to do?</p>

          <button onClick={login} data-testid="invite-claim"
            className="w-full p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4] text-left hover:bg-[#2D2A26]/90 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-sm font-medium">Claim & join Prism</span>
              <span className="ml-auto text-[10px] text-[#FAF8F4]/50">Recommended</span>
            </div>
            <p className="text-xs text-[#FAF8F4]/70 ml-8">Create your account, verify your data, get full accuracy. The ghost becomes your real profile.</p>
          </button>

          <button onClick={handleConsent} disabled={acting} data-testid="invite-consent"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#2D2A26]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Shield className="w-5 h-5 text-[#1E7FCB]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">Let them keep it</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Consent for {data.inviter_name} to keep your profile. Revokable anytime.</p>
          </button>

          <button onClick={handleDelete} disabled={acting} data-testid="invite-delete"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#E40303]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Trash2 className="w-5 h-5 text-[#8C8882]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">Delete completely</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Remove your ghost profile. {data.inviter_name} sees "Deleted by contact."</p>
          </button>
        </div>

        <p className="text-center text-[10px] text-[#8C8882] leading-relaxed max-w-sm mx-auto">
          Prism is consent-first. This profile exists because {data.inviter_name} cares about understanding the relationship — you control what happens next.
        </p>
      </main>
    </div>
  );
}

function InviteNav() {
  return (
    <nav className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
      <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-2">
        <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
        <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
      </div>
    </nav>
  );
}
