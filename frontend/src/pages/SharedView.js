import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowRight, Shield, Trash2, CheckCircle, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import LanguagePicker from '../components/LanguagePicker';
import { useI18n } from '../contexts/I18nContext';

const API = process.env.REACT_APP_BACKEND_URL;

// ── Inline FusionSignature (same as MatchDetail) ──────────────────────────────
const MODE_DIAMOND_SV = {
  default: { color: '#8B5CF6', beamA: '#E40303', beamB: '#8B5CF6', beamC: '#FF5A00', glowMult: 1.2 },
};
function FusionSignatureSV({ indices }) {
  const at = indices?.attraction || 50, st = indices?.stability || 50;
  const fr = indices?.friction || 50, ch = indices?.charge || 40;
  const mc = MODE_DIAMOND_SV.default;
  const diamondColor = fr > 60 ? '#FF5A00' : at > 70 ? '#8B5CF6' : st > 65 ? '#4ADE80' : '#FAF8F4';
  const glowR = (2 + (ch / 100) * 4) * mc.glowMult;
  return (
    <svg viewBox="-4 -4 328 88" className="w-full" style={{ maxHeight: 84 }}>
      <defs>
        <filter id="sv-glow"><feGaussianBlur stdDeviation={glowR} result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="sv-dia" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={diamondColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={diamondColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="10" y1="40" x2="310" y2="40" stroke="#E40303" strokeWidth={0.8 + at / 120} strokeOpacity="0.35" />
      <line x1="10" y1="22" x2="310" y2="58" stroke="#4ADE80" strokeWidth={0.6 + st / 130} strokeOpacity="0.25" />
      <line x1="10" y1="58" x2="310" y2="22" stroke="#FF5A00" strokeWidth={0.6 + fr / 130} strokeOpacity="0.25" />
      <path d="M0,0 L135,40 L0,80 Z" fill="#8B5CF620" stroke="#8B5CF6" strokeWidth="1.5" strokeOpacity="0.55" strokeLinejoin="round" />
      <path d="M320,0 L185,40 L320,80 Z" fill="#F59E0B20" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.55" strokeLinejoin="round" />
      <path d="M135,40 L160,16 L185,40 L160,64 Z" fill="url(#sv-dia)" stroke={diamondColor} strokeWidth="1.8" filter="url(#sv-glow)" strokeLinejoin="round" />
      <circle cx="160" cy="40" r="3.5" fill={diamondColor} filter="url(#sv-glow)" />
    </svg>
  );
}

// ── PairSection accordion (same style as MatchDetail) ─────────────────────────
const SECTION_ACCENT_SV = {
  pure_mechanics: '#2D2A26', core_mechanics: '#2D2A26', psychological: '#8B5CF6',
  attachment: '#F59E0B', power: '#2D9B2D', where_works: '#2D9B2D',
  biggest_risk: '#E40303', emotional_undercurrent: '#8B5CF6',
};

function PairSectionSV({ section, index }) {
  const [open, setOpen] = useState(index < 2);
  const accent = SECTION_ACCENT_SV[section.id] || '#2D2A26';

  const Trait = ({ text }) => (
    <div className="flex items-start gap-2 py-0.5">
      <span className="w-1 h-1 rounded-full bg-[#2D2A26]/30 mt-2 flex-shrink-0" />
      <p className="text-sm text-[#2D2A26] leading-relaxed">{text}</p>
    </div>
  );

  const body = (() => {
    switch (section.id) {
      case 'pure_mechanics': case 'core_mechanics':
        return (
          <div className="grid md:grid-cols-2 gap-8 pt-2">
            {[section.person_a, section.person_b].map((p, i) => p && (
              <div key={i}>
                <p className="text-xs font-medium text-[#2D2A26] mb-3 pb-2 border-b border-[#EAE5DD]">{p.name}</p>
                <div className="space-y-1">{(p.stabilizes || p.traits || []).map((t, j) => <Trait key={j} text={t} />)}</div>
              </div>
            ))}
            {section.difference_note && <blockquote className="col-span-2 border-l-2 border-[#EAE5DD] pl-4 italic text-sm text-[#5C5852]">{section.difference_note}</blockquote>}
            {section.dynamic && <div className="col-span-2 bg-[#2D2A26] rounded-2xl p-5"><p className="text-sm font-medium text-[#FAF8F4] mb-2">{section.dynamic.headline}</p><p className="text-[11px] text-[#FAF8F4]/55 italic">{section.dynamic.consequence}</p></div>}
          </div>
        );
      case 'psychological':
        return (
          <div className="space-y-5 pt-2">
            {[section.a_perceives_b, section.b_perceives_a].map((b, i) => b && (
              <div key={i} className="grid md:grid-cols-[160px_1fr] gap-4">
                <p className="text-[8px] font-mono text-[#8C8882] leading-relaxed">{b.label}</p>
                <div className="space-y-1">{b.items?.slice(0, 3).map((item, j) => <Trait key={j} text={item} />)}</div>
              </div>
            ))}
            {section.note && <p className="text-sm text-[#5C5852] italic border-l-2 border-[#EAE5DD] pl-4">{section.note}</p>}
          </div>
        );
      case 'attachment':
        return (
          <div className="space-y-5 pt-2">
            {section.headline && <p className="text-base font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{section.headline}</p>}
            <div className="grid md:grid-cols-2 gap-8">
              {[section.person_a, section.person_b].map((p, i) => p && (
                <div key={i}>
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-[#EAE5DD]">
                    <p className="text-xs font-medium text-[#2D2A26]">{p.name}</p>
                    <span className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#8C8882]">{p.style}</span>
                  </div>
                  <div className="space-y-1">{p.traits?.map((t, j) => <Trait key={j} text={t} />)}</div>
                </div>
              ))}
            </div>
            {(section.friction || section.direction) && (
              <div className="border-l-2 border-[#EAE5DD] pl-4 space-y-1">
                {section.friction && <p className="text-sm text-[#2D2A26]">{section.friction}</p>}
                {section.direction && <p className="text-sm text-[#5C5852] italic">{section.direction}</p>}
              </div>
            )}
          </div>
        );
      case 'power':
        return (
          <div className="space-y-4 pt-2">
            {section.setup && <p className="text-sm font-medium text-[#2D2A26]">{section.setup}</p>}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-[#2D9B2D]/20 bg-[#2D9B2D]/[0.03]"><p className="text-[8px] font-mono text-[#2D9B2D] mb-2 uppercase tracking-wide">Works when</p><p className="text-sm text-[#2D2A26]">{section.works_when}</p></div>
              <div className="p-4 rounded-2xl border border-[#E40303]/15 bg-[#E40303]/[0.03]"><p className="text-[8px] font-mono text-[#E40303] mb-2 uppercase tracking-wide">Breaks when</p><p className="text-sm text-[#2D2A26]">{section.breaks_when}</p></div>
            </div>
          </div>
        );
      case 'where_works':
        return (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">{section.items?.map((item, i) => <div key={i} className="flex items-start gap-3"><span className="text-[8px] font-mono text-[#2D9B2D] mt-1.5">{String(i+1).padStart(2,'0')}</span><p className="text-sm text-[#2D2A26]">{item}</p></div>)}</div>
            {section.condition && <blockquote className="border-l-2 border-[#2D9B2D]/40 pl-4 text-sm italic text-[#5C5852]">{section.condition}</blockquote>}
          </div>
        );
      case 'biggest_risk':
        return (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">{section.risks?.map((r, i) => <div key={i} className="flex items-start gap-3"><span className="w-1 h-1 rounded-full bg-[#E40303]/40 mt-2 flex-shrink-0" /><p className="text-sm text-[#2D2A26]">{r}</p></div>)}</div>
            {section.core_risk && section.core_risk !== section.risks?.[0] && <blockquote className="border-l-2 border-[#E40303]/30 pl-4 text-sm italic text-[#2D2A26]">{section.core_risk}</blockquote>}
          </div>
        );
      case 'emotional_undercurrent':
        return (
          <div className="bg-[#1E1C1A] rounded-2xl px-8 py-10 mt-2">
            <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-5">Emotional Undercurrent</p>
            <p className="text-xl font-light text-[#FAF8F4] leading-relaxed" style={{ fontFamily: "'Playfair Display', serif" }}>{section.text}</p>
          </div>
        );
      default: return null;
    }
  })();

  if (!body || section.id === 'one_line_truth') return null;

  return (
    <div className="border-t border-[#EAE5DD]">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-5 text-left group focus:outline-none">
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-mono text-[#C0B8B0]">{String(index+1).padStart(2,'0')}</span>
          <h3 className="text-xl font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform" style={{ fontFamily: "'Playfair Display', serif" }}>{section.title}</h3>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent + '70' }} />
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5} /> : <ChevronDown className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5} />}
      </button>
      {open && <div className="pb-8 -mt-1 animate-fade-in">{body}</div>}
    </div>
  );
}

export default function SharedView() {
  const { shareId } = useParams();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { t, lang, setLang } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('individual');
  const [acting, setActing] = useState(false);
  const [showRegForm, setShowRegForm] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regBirthDate, setRegBirthDate] = useState('');
  const [regBirthTime, setRegBirthTime] = useState('');
  const [regLocation, setRegLocation] = useState(null);
  const [showLocPicker, setShowLocPicker] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [regError, setRegError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const urlLang = searchParams.get('lang');
    if (urlLang && urlLang !== lang) setLang(urlLang);
  }, []); // eslint-disable-line

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/api/invite/${shareId}?lang=${lang}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setData)
      .catch(() => setData({ status: 'not_found' }))
      .finally(() => setLoading(false));
  }, [shareId, lang]); // eslint-disable-line

  const handleConsent = async () => { setActing(true); try { await fetch(`${API}/api/invite/${shareId}/consent`, { method: 'POST' }); setResult('consented'); } catch { setResult('error'); } finally { setActing(false); } };
  const navigate = useNavigate();
  const handleClaim = async () => {
    setRegError(''); setClaiming(true);
    try {
      const resp = await fetch(`${API}/api/invite/${shareId}/claim`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword, name: regName || data?.ghost_name, birth_date: regBirthDate || null, birth_time: regBirthTime || null, latitude: regLocation?.latitude, longitude: regLocation?.longitude, city: regLocation?.city || '', timezone: regLocation?.timezone || 'UTC' }) });
      const d = await resp.json();
      if (!resp.ok) { setRegError(d.detail || 'Registration failed'); return; }
      setResult('claimed');
      setTimeout(() => navigate(d.onboarded ? '/dashboard' : '/onboarding'), 1500);
    } catch { setRegError('Something went wrong.'); } finally { setClaiming(false); }
  };
  const handleDelete = async () => { setActing(true); try { await fetch(`${API}/api/invite/${shareId}/delete`, { method: 'POST' }); setResult('deleted'); } catch { setResult('error'); } finally { setActing(false); } };

  if (loading) return <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;

  if (result || (data && data.status !== 'pending')) {
    const status = result || data?.status;
    const msgs = { claimed: { icon: CheckCircle, color: '#7ED321', title: 'Profile claimed', desc: "You're now on Prism." }, consented: { icon: Shield, color: '#00C2D1', title: 'Consent recorded', desc: `${data?.inviter_name || 'Your friend'} can keep your profile.` }, deleted: { icon: Trash2, color: '#8C8882', title: 'Profile deleted', desc: 'Your ghost profile has been removed.' } };
    const m = msgs[status] || { icon: Trash2, color: '#8C8882', title: 'Unavailable', desc: 'This invite is no longer available.' };
    const Icon = m.icon;
    return <div className="min-h-screen bg-[#F6F3ED]"><InviteNav /><main className="max-w-lg mx-auto px-6 py-16 text-center"><Icon className="w-12 h-12 mx-auto mb-4" style={{ color: m.color }} strokeWidth={1.5} /><h1 className="text-2xl font-light text-[#2D2A26] mb-2">{m.title}</h1><p className="text-sm text-[#5C5852]">{m.desc}</p></main></div>;
  }

  const r = data?.report;
  const ind = data?.individual;
  const idx = r?.indices || {};
  const pairReading = r?.pair_reading;
  const effectiveTab = !ind ? 'pair' : tab;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="invite-page">
      <InviteNav />
      <main className="max-w-4xl mx-auto px-6 py-10">

        {/* Hero header */}
        <div className="text-center mb-6 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">{t('invite.invited_to_prism')}</p>
          <div className="flex items-center justify-center gap-3 mb-1">
            {data.inviter_picture && <img src={data.inviter_picture} alt="" className="w-10 h-10 rounded-full border-2 border-[#EAE5DD]" />}
            <div className="text-left">
              <p className="text-base font-medium text-[#2D2A26]">{data.inviter_name}</p>
              <p className="text-xs text-[#8C8882]">{t('invite.added_as')} <span className="text-[#2D2A26] font-medium capitalize">{data.ghost_role}</span></p>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        {r && ind && (
          <div className="flex items-center gap-2 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-1 mb-8 max-w-sm mx-auto">
            <button onClick={() => setTab('individual')} className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${effectiveTab === 'individual' ? 'bg-[#2D2A26] text-[#FAF8F4] shadow-sm' : 'text-[#5C5852]'}`}>Your Reading</button>
            <button onClick={() => setTab('pair')} className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${effectiveTab === 'pair' ? 'bg-[#2D2A26] text-[#FAF8F4] shadow-sm' : 'text-[#5C5852]'}`}>You × {data.inviter_name}</button>
          </div>
        )}

        {/* INDIVIDUAL TAB */}
        {effectiveTab === 'individual' && ind && (
          <div className="space-y-4 animate-fade-in max-w-2xl mx-auto">
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 text-center">
              <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">Prism's reading of you</p>
              <h2 className="text-2xl font-light text-[#2D2A26] mb-1">{data.ghost_name}</h2>
              <p className="text-sm text-[#5C5852]">Based on your birth data, here's how you show up.</p>
            </div>
            {ind.top_forces?.length > 0 && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-4">Strongest Signals</p>
                <div className="space-y-3">
                  {ind.top_forces.map(f => (
                    <div key={f.planet} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: f.color || '#2D2A26' }} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5"><p className="text-xs font-medium text-[#2D2A26]">{f.label}</p><span className="text-[10px] font-mono text-[#5C5852]">{f.score}</span></div>
                        <div className="h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${f.score}%`, backgroundColor: f.color || '#2D2A26' }} /></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {ind.attachment && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#6B3FA0] mb-2">How you bond</p>
                <p className="text-sm font-medium text-[#2D2A26] mb-1">{ind.attachment.label}</p>
                <p className="text-sm text-[#5C5852]">{ind.attachment.description}</p>
              </div>
            )}
          </div>
        )}

        {/* PAIR TAB — matches MatchDetail format */}
        {(effectiveTab === 'pair' || !ind) && r && (
          <div className="animate-fade-in">

            {/* ── Hero: two profiles + FusionSignature ── */}
            <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-8 items-start mb-6">
              {/* Left: inviter */}
              <div className="flex flex-col items-start gap-2">
                <div className="w-12 h-14 rounded-[14px] overflow-hidden border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 flex-shrink-0">
                  {data.inviter_picture ? <img src={data.inviter_picture} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg font-light text-[#8B5CF6]/70">{data.inviter_name?.charAt(0)}</div>}
                </div>
                <p className="text-xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{data.inviter_name}</p>
              </div>

              {/* Center: geometry + scores + dynamic card */}
              <div>
                {/* Score comparison */}
                <div className="flex items-center justify-center gap-4 mb-3">
                  <div className="flex items-center gap-1.5"><span className="text-[9px] font-mono text-[#8C8882]">{data.inviter_name}</span><span className="text-xl font-mono" style={{ color: '#8B5CF6' }}>{Math.round(idx.attraction || 0)}</span></div>
                  <div className="text-center"><p className="text-[7px] font-mono uppercase tracking-wider text-[#8C8882]">Attraction</p></div>
                  <div className="flex items-center gap-1.5"><span className="text-xl font-mono" style={{ color: '#F59E0B' }}>{Math.round(idx.stability || 0)}</span><span className="text-[9px] font-mono text-[#8C8882]">{data.ghost_name}</span></div>
                </div>

                {/* FusionSignature */}
                <FusionSignatureSV indices={idx} />

                {/* Dynamic card */}
                <div className="mt-4 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] px-4 py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <ArchetypeSymbol type={r.match_type} size={12} />
                      <p className="text-base font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{r.match_type_display || r.match_type}</p>
                    </div>
                    <span className="text-[7px] font-mono text-[#8C8882] border border-[#EAE5DD] px-1.5 py-0.5 rounded-full mt-0.5">Primary</span>
                  </div>
                  {r.tagline && <p className="text-sm font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{r.tagline}</p>}
                  {r.feels_like && <p className="text-[11px] text-[#5C5852] italic">{r.feels_like}</p>}
                  {r.description && <p className="text-[11px] text-[#8C8882] leading-relaxed">{r.description}</p>}
                  {/* 3 key bars */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EAE5DD]">
                    {[{ k:'attraction',l:'Pull',c:'#E40303'},{k:'stability',l:'Ground',c:'#FFD400'},{k:'friction',l:'Tension',c:'#FF5A00'}].map(b=>(
                      <div key={b.k}><div className="flex items-center justify-between mb-1"><span className="text-[7px] font-mono text-[#8C8882] uppercase">{b.l}</span><span className="text-[8px] font-mono text-[#2D2A26]">{Math.round(idx[b.k]||0)}</span></div><div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{width:`${idx[b.k]||0}%`,backgroundColor:b.c}}/></div></div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: ghost (viewer) */}
              <div className="flex flex-col items-end gap-2">
                <div className="w-12 h-14 rounded-[14px] border border-[#F59E0B]/30 bg-[#F59E0B]/10 flex-shrink-0 flex items-center justify-center text-lg font-light" style={{ color: '#F59E0B70' }}>
                  {data.ghost_name?.charAt(0)}
                </div>
                <p className="text-xl font-light text-[#2D2A26] text-right" style={{ fontFamily: "'Playfair Display', serif" }}>{data.ghost_name}</p>
              </div>
            </div>

            {/* ── Pair Reading Sections (same as MatchDetail) ── */}
            {pairReading?.sections?.filter(s => s.id !== 'one_line_truth').map((section, i) => (
              <PairSectionSV key={section.id} section={section} index={i} />
            ))}

            {/* One-line truth footer */}
            {(r.honest_truth || pairReading?.sections?.find(s => s.id === 'one_line_truth')?.text) && (
              <div className="bg-[#2D2A26] rounded-2xl p-8 text-center my-8">
                <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-4">One-Line Truth</p>
                <p className="text-lg font-light text-[#FAF8F4] leading-relaxed max-w-sm mx-auto" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {pairReading?.sections?.find(s => s.id === 'one_line_truth')?.text || r.honest_truth}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Data transparency */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-4 mb-8 text-sm text-[#5C5852] mt-8">
          <p className="font-medium text-[#2D2A26] mb-1">{t('invite.what_stored', { name: data.inviter_name })}</p>
          <p className="text-xs">Name: {data.ghost_name} · {t('invite.role_label')}{data.ghost_role}</p>
          <p className="text-[10px] text-[#8C8882] mt-1">{t('invite.no_raw_shared')}</p>
        </div>

        {/* Actions */}
        <div className="space-y-3 mb-8 max-w-2xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] text-center mb-2">{t('invite.what_do_you_want')}</p>
          {!showRegForm ? (
            <button onClick={() => setShowRegForm(true)} data-testid="invite-claim" className="w-full p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4] text-left hover:bg-[#2D2A26]/90 transition-colors">
              <div className="flex items-center gap-3 mb-1"><ArrowRight className="w-5 h-5" strokeWidth={1.5} /><span className="text-sm font-medium">{t('invite.claim_join')}</span><span className="ml-auto text-[10px] text-[#FAF8F4]/50">{t('invite.recommended')}</span></div>
              <p className="text-xs text-[#FAF8F4]/70 ml-8">{t('invite.claim_desc')}</p>
            </button>
          ) : (
            <div className="p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#FAF8F4]" data-testid="claim-form">
              <p className="text-sm font-medium text-[#2D2A26] mb-4">{t('invite.create_account')}</p>
              <div className="space-y-3">
                <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.username_label')}</Label><div className="flex items-center gap-2"><span className="text-sm text-[#8C8882]">@</span><Input value={regUsername} onChange={e => setRegUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} placeholder="your_username" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm flex-1" maxLength={20} /></div></div>
                <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.email_label')}</Label><Input type="email" value={regEmail} onChange={e=>setRegEmail(e.target.value)} placeholder="you@email.com" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" /></div>
                <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.password_label')}</Label><Input type="password" value={regPassword} onChange={e=>setRegPassword(e.target.value)} placeholder="Min 6 characters" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" /></div>
                <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.name_label')}</Label><Input value={regName} onChange={e=>setRegName(e.target.value)} placeholder={data?.ghost_name||'Your name'} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_date_label')}</Label><Input type="date" value={regBirthDate} onChange={e=>setRegBirthDate(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" /></div>
                  <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_time_label')}</Label><Input type="time" value={regBirthTime} onChange={e=>setRegBirthTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" /></div>
                </div>
                <button onClick={()=>setShowLocPicker(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-sm"><MapPin className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />{regLocation?.city?<span className="text-[#2D2A26]">{regLocation.city}</span>:<span className="text-[#8C8882]">{t('invite.birth_location')}</span>}</button>
                {regError && <p className="text-xs text-[#E10600]">{regError}</p>}
                <Button onClick={handleClaim} disabled={claiming} className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg py-3">{claiming?'Creating account...':'Claim & join Prism'}</Button>
              </div>
            </div>
          )}
          <button onClick={handleConsent} disabled={acting} data-testid="invite-consent" className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#2D2A26]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1"><Shield className="w-5 h-5 text-[#1E7FCB]" strokeWidth={1.5} /><span className="text-sm font-medium text-[#2D2A26]">{t('invite.let_keep')}</span></div>
            <p className="text-xs text-[#5C5852] ml-8">Consent for {data.inviter_name} to keep your profile. Revokable anytime.</p>
          </button>
          <button onClick={handleDelete} disabled={acting} data-testid="invite-delete" className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#E10600]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1"><Trash2 className="w-5 h-5 text-[#8C8882]" strokeWidth={1.5} /><span className="text-sm font-medium text-[#2D2A26]">{t('invite.delete_completely')}</span></div>
            <p className="text-xs text-[#5C5852] ml-8">Remove your ghost profile. {data.inviter_name} sees "Deleted by contact."</p>
          </button>
        </div>

        {showLocPicker && <LocationPicker value={regLocation} onChange={loc=>{setRegLocation(loc);setShowLocPicker(false);}} onClose={()=>setShowLocPicker(false)} />}
        <p className="text-center text-[10px] text-[#8C8882] leading-relaxed max-w-sm mx-auto">Prism is consent-first. This profile exists because {data.inviter_name} cares about understanding the relationship — you control what happens next.</p>
      </main>
    </div>
  );
}

function InviteNav() {
  return (
    <nav className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
          <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
        </div>
        <LanguagePicker />
      </div>
    </nav>
  );
}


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
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { t, lang, setLang, tRaw } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('individual'); // default — switches to 'pair' if no individual data
  const [acting, setActing] = useState(false);
  const [showRegForm, setShowRegForm] = useState(false);
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regBirthDate, setRegBirthDate] = useState("");
  const [regBirthTime, setRegBirthTime] = useState("");
  const [regLocation, setRegLocation] = useState(null);
  const [showLocPicker, setShowLocPicker] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [regError, setRegError] = useState("");
  const [result, setResult] = useState(null);

  // If URL has ?lang=, apply it to the language picker on first load
  useEffect(() => {
    const urlLang = searchParams.get('lang');
    if (urlLang && urlLang !== lang) setLang(urlLang);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-fetch when lang changes (via picker or URL) 
  useEffect(() => {
    setLoading(true);
    fetch(`${API}/api/invite/${shareId}?lang=${lang}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setData)
      .catch(() => setData({ status: 'not_found' }))
      .finally(() => setLoading(false));
  }, [shareId, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConsent = async () => {
    setActing(true);
    try { await fetch(`${API}/api/invite/${shareId}/consent`, { method: 'POST' }); setResult('consented'); } catch { setResult('error'); }
    finally { setActing(false); }
  };

  const navigate = useNavigate();
  const handleClaim = async () => {
    setRegError("");
    setClaiming(true);
    try {
      const resp = await fetch(`${API}/api/invite/${shareId}/claim`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          username: regUsername, email: regEmail, password: regPassword,
          name: regName || data?.ghost_name,
          birth_date: regBirthDate || null, birth_time: regBirthTime || null,
          latitude: regLocation?.latitude, longitude: regLocation?.longitude,
          city: regLocation?.city || "", timezone: regLocation?.timezone || "UTC",
        }),
      });
      const d = await resp.json();
      if (!resp.ok) { setRegError(d.detail || "Registration failed"); return; }
      setResult("claimed");
      if (d.onboarded) { setTimeout(() => navigate("/dashboard"), 1500); }
      else { setTimeout(() => navigate("/onboarding"), 1500); }
    } catch (e) { setRegError("Something went wrong."); }
    finally { setClaiming(false); }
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
  const ind = data?.individual;
  const idx = r?.indices || {};
  // Effective tab: if no individual data, always show pair
  const effectiveTab = !ind ? 'pair' : tab;

  const PLANET_COLORS = { Sun: '#E40303', Moon: '#FF8C00', Mars: '#FF8C00', Mercury: '#FFD400', Jupiter: '#2D9B2D', Venus: '#1E7FCB', Saturn: '#6B3FA0', Rahu: '#D63384', Ketu: '#E40303' };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="invite-page">
      <InviteNav />
      <main className="max-w-2xl mx-auto px-6 py-10">

        {/* Hero header */}
        <div className="text-center mb-6 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">{t('invite.invited_to_prism')}</p>
          <div className="flex items-center justify-center gap-3 mb-1">
            {data.inviter_picture && <img src={data.inviter_picture} alt="" className="w-10 h-10 rounded-full border-2 border-[#EAE5DD]" />}
            <div className="text-left">
              <p className="text-base font-medium text-[#2D2A26]">{data.inviter_name}</p>
              <p className="text-xs text-[#8C8882]">{t('invite.added_as')} <span className="text-[#2D2A26] font-medium capitalize">{data.ghost_role}</span></p>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        {r && ind && (
          <div className="flex items-center gap-2 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-1 mb-6">
            <button onClick={() => setTab('individual')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${effectiveTab === 'individual' ? 'bg-[#2D2A26] text-[#FAF8F4] shadow-sm' : 'text-[#5C5852] hover:text-[#2D2A26]'}`}>
              Your Reading
            </button>
            <button onClick={() => setTab('pair')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${effectiveTab === 'pair' ? 'bg-[#2D2A26] text-[#FAF8F4] shadow-sm' : 'text-[#5C5852] hover:text-[#2D2A26]'}`}>
              You × {data.inviter_name}
            </button>
          </div>
        )}

        {/* INDIVIDUAL READING TAB */}
        {(effectiveTab === 'individual' && ind) && (
          <div className="space-y-4 animate-fade-in">
            {/* Hero: who you are */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow text-center">
              <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">Prism's reading of you</p>
              <h2 className="text-2xl font-light text-[#2D2A26] mb-1">{data.ghost_name}</h2>
              <p className="text-sm text-[#5C5852]">
                Based on your birth data, here's how you show up.
              </p>
            </div>

            {/* Strongest forces */}
            {ind.top_forces?.length > 0 && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-4">Strongest Signals</p>
                <div className="space-y-3">
                  {ind.top_forces.map((f, i) => (
                    <div key={f.planet} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PLANET_COLORS[f.planet] || '#2D2A26' }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <p className="text-xs font-medium text-[#2D2A26]">{f.label} <span className="text-[10px] text-[#8C8882] font-normal">({f.planet})</span></p>
                          <span className="text-[10px] font-mono text-[#5C5852]">{f.score}</span>
                        </div>
                        <div className="h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${f.score}%`, backgroundColor: PLANET_COLORS[f.planet] || '#2D2A26' }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attachment style */}
            {ind.attachment && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#6B3FA0] mb-2">How you bond</p>
                <p className="text-sm font-medium text-[#2D2A26] mb-1">{ind.attachment.label}</p>
                <p className="text-sm text-[#5C5852] mb-3">{ind.attachment.description}</p>
                <div className="bg-[#F4EFE7] rounded-xl p-3">
                  <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Under pressure</p>
                  <p className="text-xs text-[#5C5852]">{ind.attachment.stress}</p>
                </div>
              </div>
            )}

            {/* How you show up — lenses */}
            {ind.pillars && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-4">How You Show Up</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'closeness', label: 'Closeness', color: '#E40303' },
                    { key: 'friendship', label: 'Friendship', color: '#1E7FCB' },
                    { key: 'build', label: 'Build', color: '#2D9B2D' },
                  ].map(p => (
                    <div key={p.key} className="text-center p-3 rounded-xl bg-[#F4EFE7]">
                      <div className="text-lg font-mono font-medium mb-0.5" style={{ color: p.color }}>{Math.round(ind.pillars[p.key])}</div>
                      <div className="text-[9px] text-[#8C8882]">{p.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Under pressure */}
            {ind.stress_move && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Under Pressure</p>
                <p className="text-sm text-[#2D2A26]">{ind.stress_move}</p>
              </div>
            )}

            {/* Best match pattern */}
            {ind.best_match && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Best Match Pattern</p>
                <p className="text-sm text-[#2D2A26]">{ind.best_match}</p>
              </div>
            )}

            {!ind.has_birth_time && (
              <div className="bg-[#FFF8E7] border border-[#FFD400]/30 rounded-xl p-3 flex items-start gap-2">
                <p className="text-[10px] text-[#8C8882]">{t('invite.reading_approx')} {t('invite.verify_birth')}</p>
              </div>
            )}
          </div>
        )}

        {/* PAIR DYNAMIC TAB (also shown if no individual data) */}
        {(effectiveTab === 'pair' || !ind) && r && (
          <>
            {/* pair content starts here */}
            <div className="text-center mb-2 animate-fade-in">
              <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight mb-1">
                {data.inviter_name} <span className="text-[#8C8882]">×</span> {data.ghost_name}
              </h1>
              <div className="flex items-center justify-center gap-2 mb-4">
                <ArchetypeSymbol type={r.match_type} size={20} />
                <span className="text-sm text-[#5C5852]">{r.match_type_display || r.match_type}</span>
              </div>
            </div>

            {r.tagline && (
              <div className="text-center mb-8 animate-fade-in">
                <p className="text-xl font-light text-[#2D2A26] leading-relaxed max-w-md mx-auto">"{r.tagline}"</p>
                <div className="w-12 h-px bg-[#2D2A26]/20 mx-auto mt-4" />
              </div>
            )}

            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow mb-5 animate-fade-in">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{t('invite.how_you_move')}</p>
              <div className="space-y-3">
                {[
                  { label: t('indices.attraction'), val: idx.attraction, color: '#E10600' },
                  { label: t('indices.friction'), val: idx.friction, color: '#FF5A00' },
                  { label: t('indices.stability'), val: idx.stability, color: '#FFD400' },
                  { label: t('indices.reconnection'), val: idx.repair, color: '#7ED321' },
                  { label: t('indices.similarity'), val: idx.structural_similarity, color: '#00A651' },
                  { label: t('indices.balance'), val: idx.power_imbalance, color: '#00C2D1' },
                  { label: t('indices.alignment'), val: idx.alignment, color: '#2E5BFF' },
                  { label: t('indices.charge'), val: idx.charge, color: '#6A00FF' },
                  { label: t('indices.resilience'), val: idx.resilience, color: '#E10098' },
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
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">{t('invite.what_feels_like')}</p>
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
              <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-5">{t('invite.deeper_pattern')}</p>

              {/* Attachment with polarity */}
              <div className="mb-6">
                <div className="flex items-center gap-1.5 mb-3">
                  <Fingerprint className="w-3.5 h-3.5 text-[#6B3FA0]" strokeWidth={1.5} />
                  <span className="text-[9px] font-mono uppercase text-[#6B3FA0]">{t('deeper.attachment')}</span>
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
                  <span className="absolute left-0 -top-4 text-[8px] text-[#6B3FA0]">{t('deeper.closeness')}</span>
                  <span className="absolute right-0 -top-4 text-[8px] text-[#8C8882]">{t('deeper.space')}</span>
                  <div className="absolute -top-1 w-2.5 h-2.5 rounded-full bg-[#6B3FA0]" style={{ left: `${r.attachment_a?.raw === 'anxious_leaning' ? 18 : r.attachment_a?.raw === 'secure_leaning' ? 45 : 72}%` }} />
                  <div className="absolute -top-1 w-2.5 h-2.5 rounded-full border-2 border-[#6B3FA0] bg-[#F6F3ED]" style={{ left: `${r.attachment_b?.raw === 'anxious_leaning' ? 18 : r.attachment_b?.raw === 'secure_leaning' ? 45 : 72}%` }} />
                </div>
                {r.mechanics && (
                  <div className="flex gap-3 text-[8px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-2.5 py-1.5 mt-4">
                    <span>{t('invite.gap_label')} <span className="text-[#2D2A26]">{r.mechanics.closeness_gap}</span></span>
                    <span>{t('invite.autonomy_label')} <span className="text-[#2D2A26]">{r.mechanics.autonomy_gap}</span></span>
                  </div>
                )}
              </div>

              {/* Conflict loop with flow */}
              <div className="mb-6">
                <div className="flex items-center gap-1.5 mb-3">
                  <RefreshCw className="w-3.5 h-3.5 text-[#FF8C00]" strokeWidth={1.5} />
                  <span className="text-[9px] font-mono uppercase text-[#FF8C00]">{t('invite.conflict_pattern')}</span>
                </div>
                <p className="text-lg font-light text-[#2D2A26] capitalize mb-2">{r.loop_type_display || r.loop_type?.replace(/_/g, ' ')}</p>
                <p className="text-xs text-[#5C5852] mb-3">{r.loop_desc}</p>
                {/* Flow diagram */}
                <div className="flex items-center gap-0 mb-3 overflow-x-auto">
                  {(r.flow_steps || LOOP_FLOWS[r.loop_type] || LOOP_FLOWS.low_signal).map((step, i, arr) => (
                    <div key={i} className="flex items-center flex-shrink-0">
                      <span className="px-2 py-1 rounded text-[8px] bg-[#F4EFE7] text-[#2D2A26]">{step}</span>
                      {i < arr.length - 1 && <span className="text-[#8C8882] mx-0.5 text-[9px]">→</span>}
                    </div>
                  ))}
                </div>
                {r.mechanics && (
                  <div className="flex gap-3 text-[8px] font-mono text-[#8C8882] bg-[#F4EFE7] rounded-lg px-2.5 py-1.5">
                    <span>{t('invite.friction_label')} <span className="text-[#FF8C00]">{r.mechanics.friction}</span></span>
                    <span>{t('invite.repair_delay_label')} <span className={r.mechanics.repair_delay === 'High' || r.mechanics.repair_delay === 'Alto' ? 'text-[#E40303]' : 'text-[#2D9B2D]'}>{r.mechanics.repair_delay}</span></span>
                    <span>{t('invite.escalation_label')} <span className={r.mechanics.escalation_risk === 'High' || r.mechanics.escalation_risk === 'Alto' ? 'text-[#E40303]' : 'text-[#2D9B2D]'}>{r.mechanics.escalation_risk}</span></span>
                  </div>
                )}
              </div>

              {/* Power dynamic */}
              {r.power_dynamic && (
                <div className="mb-6">
                  <div className="flex items-center gap-1.5 mb-3">
                    <Scale className="w-3.5 h-3.5 text-[#D63384]" strokeWidth={1.5} />
                    <span className="text-[9px] font-mono uppercase text-[#D63384]">{t('invite.power_dynamic')}</span>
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
                  <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882] text-center mb-3">{t('invite.system_read')}</p>
                  <p className="text-center text-lg font-light text-[#2D2A26] leading-relaxed max-w-sm mx-auto">{r.honest_truth}</p>
                  {r.mechanics && (
                    <div className="flex justify-center gap-4 text-[8px] font-mono text-[#8C8882] mt-3">
                      <span>{t('invite.pull_label')} <span className="text-[#E40303]">{r.mechanics.attraction}</span></span>
                      <span>{t('invite.friction_label')} <span className="text-[#FF8C00]">{r.mechanics.friction}</span></span>
                      <span>{t('invite.ground_label')} <span className="text-[#2D9B2D]">{r.mechanics.stability}</span></span>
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
                    <p className="text-[9px] font-mono uppercase text-[#2D9B2D] mb-2">{t('invite.what_helps')}</p>
                    {r.healthy.map((h, i) => <p key={i} className="text-[11px] text-[#2D2A26] mb-1 flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 bg-[#2D9B2D] flex-shrink-0" />{h}</p>)}
                  </div>
                )}
                {r.struggles?.length > 0 && (
                  <div className="p-4 bg-[#E40303]/5 border-l border-[#EAE5DD]">
                    <p className="text-[9px] font-mono uppercase text-[#E40303] mb-2">{t('invite.watch_for')}</p>
                    {r.struggles.map((s, i) => <p key={i} className="text-[11px] text-[#2D2A26] mb-1 flex items-start gap-1.5"><span className="w-1 h-1 rounded-full mt-1.5 bg-[#E40303] flex-shrink-0" />{s}</p>)}
                  </div>
                )}
              </div>
            )}

            {/* Emotional weather */}
            {r.emotional_weather && (
              <div className="mb-5 animate-fade-in">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('invite.emotional_weather')}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-[#7ED321]/10 border border-[#7ED321]/20">
                    <p className="text-[9px] text-[#8C8882] mb-1">{t('invite.when_it_works')}</p>
                    <p className="text-sm text-[#2D2A26]">{r.emotional_weather.good_top?.map(e => e[0]).join(' + ')}</p>
                    {r.emotional_weather.good_dyads?.length > 0 && <p className="text-[10px] text-[#5C5852] mt-1">{t('invite.feels_like_label')} {r.emotional_weather.good_dyads.map(d => d[0]).join(', ')}</p>}
                  </div>
                  <div className="p-3 rounded-lg bg-[#E10600]/10 border border-[#E10600]/20">
                    <p className="text-[9px] text-[#8C8882] mb-1">{t('invite.under_stress')}</p>
                    <p className="text-sm text-[#2D2A26]">{r.emotional_weather.stress_top?.map(e => e[0]).join(' + ')}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Confidence note */}
            {!r.has_birth_time && (
              <div className="bg-[#F5C518]/8 border border-[#F5C518]/20 rounded-lg px-4 py-3 mb-5 animate-fade-in">
                <p className="text-xs text-[#2D2A26]">{t('invite.reading_approx')}</p>
                <p className="text-[10px] text-[#5C5852] mt-0.5">{t('invite.verify_birth')}</p>
              </div>
            )}
          </>
        )}
        {/* End pair tab */}

        {/* Data transparency */}
        <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-4 mb-8 text-sm text-[#5C5852] animate-fade-in">
          <p className="font-medium text-[#2D2A26] mb-1">{t('invite.what_stored', { name: data.inviter_name })}</p>
          <p className="text-xs">Name: {data.ghost_name} · {t('invite.role_label')}{data.ghost_role}{r ? ` · ${t('invite.birth_provided')}` : ''}</p>
          <p className="text-[10px] text-[#8C8882] mt-1">{t('invite.no_raw_shared')}</p>
        </div>

        {/* Three choices */}
        <div className="space-y-3 mb-8 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] text-center mb-2">{t('invite.what_do_you_want')}</p>

          {!showRegForm ? (
            <button onClick={() => setShowRegForm(true)} data-testid="invite-claim"
              className="w-full p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4] text-left hover:bg-[#2D2A26]/90 transition-colors">
              <div className="flex items-center gap-3 mb-1">
                <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-sm font-medium">{t('invite.claim_join')}</span>
                <span className="ml-auto text-[10px] text-[#FAF8F4]/50">{t('invite.recommended')}</span>
              </div>
              <p className="text-xs text-[#FAF8F4]/70 ml-8">{t('invite.claim_desc')}</p>
            </button>
          ) : (
            <div className="p-5 rounded-2xl border-2 border-[#2D2A26] bg-[#FAF8F4] animate-fade-in" data-testid="claim-form">
              <p className="text-sm font-medium text-[#2D2A26] mb-4">{t('invite.create_account')}</p>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.username_label')}</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#8C8882]">@</span>
                    <Input value={regUsername} onChange={e => setRegUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} placeholder="your_username" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm flex-1" maxLength={20} />
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.email_label')}</Label>
                  <Input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="you@email.com" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                </div>
                <div>
                  <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.password_label')}</Label>
                  <Input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="Min 6 characters" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                </div>
                <div>
                  <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.name_label')}</Label>
                  <Input value={regName} onChange={e => setRegName(e.target.value)} placeholder={data?.ghost_name || "Your name"} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_date_label')}</Label>
                    <Input type="date" value={regBirthDate} onChange={e => setRegBirthDate(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_time_label')}</Label>
                    <Input type="time" value={regBirthTime} onChange={e => setRegBirthTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                    <p className="text-[8px] text-[#8C8882] mt-0.5">{t('invite.birth_time_accuracy')}</p>
                  </div>
                </div>
                <div>
                  <button onClick={() => setShowLocPicker(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-left text-sm">
                    <MapPin className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
                    {regLocation?.city ? <span className="text-[#2D2A26]">{regLocation.city}</span> : <span className="text-[#8C8882]">{t('invite.birth_location')}</span>}
                  </button>
                </div>
                {regError && <p className="text-xs text-[#E10600]">{regError}</p>}
                <Button onClick={handleClaim} disabled={claiming} className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg py-3">
                  {claiming ? 'Creating account...' : 'Claim & join Prism'}
                </Button>
              </div>
            </div>
          )}

          <button onClick={handleConsent} disabled={acting} data-testid="invite-consent"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#2D2A26]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Shield className="w-5 h-5 text-[#1E7FCB]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">{t('invite.let_keep')}</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Consent for {data.inviter_name} to keep your profile. Revokable anytime.</p>
          </button>

          <button onClick={handleDelete} disabled={acting} data-testid="invite-delete"
            className="w-full p-5 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] text-left hover:border-[#E10600]/30 transition-colors">
            <div className="flex items-center gap-3 mb-1">
              <Trash2 className="w-5 h-5 text-[#8C8882]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#2D2A26]">{t('invite.delete_completely')}</span>
            </div>
            <p className="text-xs text-[#5C5852] ml-8">Remove your ghost profile. {data.inviter_name} sees "Deleted by contact."</p>
          </button>
        </div>

        {showLocPicker && <LocationPicker value={regLocation} onChange={loc => { setRegLocation(loc); setShowLocPicker(false); }} onClose={() => setShowLocPicker(false)} />}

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
      <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
          <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
        </div>
        <LanguagePicker />
      </div>
    </nav>
  );
}
