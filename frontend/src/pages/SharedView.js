import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowRight, Shield, Trash2, CheckCircle, MapPin, ChevronDown, ChevronUp, Heart, Users, Layers, Zap, ZapOff } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import LanguagePicker from '../components/LanguagePicker';
import { useI18n } from '../contexts/I18nContext';

const API = process.env.REACT_APP_BACKEND_URL;

// ── Mode config (inline for SharedView) ──────────────────────────────────────

const SV_MODE_META = {
  closeness:  { label: 'Intimacy',  Icon: Heart,  color: '#E40303', pillarKey: 'intimacy_index',      desc: 'How each person bonds intimately' },
  friendship: { label: 'Friendship', Icon: Users,  color: '#1E7FCB', pillarKey: 'friendship_index',    desc: 'How each person shows up as a friend' },
  build:      { label: 'Collab',    Icon: Layers, color: '#2D9B2D', pillarKey: 'collaboration_index', desc: 'How each person works and creates' },
};
const SV_SIGNALS = {
  closeness: [
    { key: 'attraction', label: 'Pull',    color: '#E40303' },
    { key: 'charge',     label: 'Charge',  color: '#6A00FF' },
    { key: 'resilience', label: 'Repair',  color: '#E10098' },
    { key: 'stability',  label: 'Ground',  color: '#FFD400' },
    { key: 'friction',   label: 'Gap',     color: '#FF5A00' },
  ],
  friendship: [
    { key: 'stability',             label: 'Rhythm',  color: '#1E7FCB' },
    { key: 'alignment',             label: 'Values',  color: '#2E5BFF' },
    { key: 'structural_similarity', label: 'Pace',    color: '#00C2D1' },
    { key: 'friction',              label: 'Tension', color: '#FF5A00' },
    { key: 'resilience',            label: 'Loyalty', color: '#4ADE80' },
  ],
  build: [
    { key: 'alignment',             label: 'Authority', color: '#FFD400' },
    { key: 'structural_similarity', label: 'Structure', color: '#F59E0B' },
    { key: 'stability',             label: 'Execution', color: '#2D9B2D' },
    { key: 'friction',              label: 'Tension',   color: '#FF5A00' },
    { key: 'power_imbalance',       label: 'Balance',   color: '#00C2D1' },
  ],
};
const MODE_DIAMOND_SV = {
  closeness:  { color: '#E40303', beamA: '#E40303', beamB: '#E10098', beamC: '#FF5A00', glowMult: 1.6 },
  friendship: { color: '#1E7FCB', beamA: '#1E7FCB', beamB: '#4ADE80', beamC: '#2E5BFF', glowMult: 1.0 },
  build:      { color: '#2D9B2D', beamA: '#2D9B2D', beamB: '#FFD400', beamC: '#00C2D1', glowMult: 1.2 },
};
function FusionSignatureSV({ indices, mode = 'closeness' }) {
  const at = indices?.attraction || 50, st = indices?.stability || 50;
  const fr = indices?.friction || 50, ch = indices?.charge || 40;
  const mc = MODE_DIAMOND_SV[mode] || MODE_DIAMOND_SV.closeness;
  const diamondColor = mc.color;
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
      <line x1="10" y1="40" x2="310" y2="40" stroke={mc.beamA} strokeWidth={0.8 + at / 120} strokeOpacity="0.35" />
      <line x1="10" y1="22" x2="310" y2="58" stroke={mc.beamB} strokeWidth={0.6 + st / 130} strokeOpacity="0.25" />
      <line x1="10" y1="58" x2="310" y2="22" stroke={mc.beamC} strokeWidth={0.6 + fr / 130} strokeOpacity="0.25" />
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

function ChipSV({ text, color = '#2D2A26' }) {
  return (
    <span className="inline-flex items-center text-[10px] px-2.5 py-1 rounded-full leading-snug"
      style={{ border: `1px solid ${color}30`, backgroundColor: color + '0A', color: '#2D2A26' }}>
      {text}
    </span>
  );
}

function PairSectionSV({ section, index }) {
  const [open, setOpen] = useState(true); // all sections open by default on invite
  const accent = SECTION_ACCENT_SV[section.id] || '#2D2A26';
  const COLOR_A_SV = '#8B5CF6', COLOR_B_SV = '#F59E0B';

  const body = (() => {
    switch (section.id) {
      case 'pure_mechanics':
        return (
          <div className="grid md:grid-cols-2 gap-6">
            {[section.person_a, section.person_b].map((p, i) => p && (
              <div key={i}>
                {p.dominant && <p className="text-[9px] font-mono text-[#8C8882] italic mb-2">{p.dominant}</p>}
                <div className="flex flex-wrap gap-1.5">
                  {(p.stabilizes||p.traits||[]).map((t,j)=><ChipSV key={j} text={t} color={i===0?COLOR_A_SV:COLOR_B_SV}/>)}
                </div>
              </div>
            ))}
            {section.difference_note && <blockquote className="col-span-2 border-l-2 border-[#EAE5DD] pl-4 italic text-sm text-[#5C5852]">{section.difference_note}</blockquote>}
            {section.dynamic && (
              <div className="col-span-2 bg-[#2D2A26] rounded-2xl p-5">
                <p className="text-sm font-medium text-[#FAF8F4] mb-2">{section.dynamic.headline}</p>
                <p className="text-[11px] text-[#FAF8F4]/55 italic">{section.dynamic.consequence}</p>
              </div>
            )}
          </div>
        );
      case 'core_mechanics':
        return (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              {[section.person_a, section.person_b].map((p,i)=>p&&(
                <div key={i} className="flex flex-wrap gap-1.5">
                  {(p.traits||[]).map((t,j)=><ChipSV key={j} text={t} color={i===0?COLOR_A_SV:COLOR_B_SV}/>)}
                </div>
              ))}
            </div>
            {section.dynamic && (
              <div className="bg-[#2D2A26] rounded-2xl p-5">
                <p className="text-sm font-medium text-[#FAF8F4] mb-2">{section.dynamic.headline}</p>
                <p className="text-[11px] text-[#FAF8F4]/55 italic">{section.dynamic.consequence}</p>
              </div>
            )}
          </div>
        );
      case 'psychological':
        return (
          <div className="space-y-5">
            {[section.a_perceives_b, section.b_perceives_a].map((b,i)=>b&&(
              <div key={i} className="grid md:grid-cols-[150px_1fr] gap-3 items-start">
                <p className="text-[8px] font-mono text-[#8C8882] leading-relaxed">{b.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {b.items?.slice(0,3).map((t,j)=><ChipSV key={j} text={t} color={i===0?COLOR_A_SV:COLOR_B_SV}/>)}
                </div>
              </div>
            ))}
            {section.note && <p className="text-sm text-[#5C5852] italic border-l-2 border-[#EAE5DD] pl-4">{section.note}</p>}
          </div>
        );
      case 'attachment':
        return (
          <div className="space-y-4">
            {section.headline && <p className="text-base font-light text-[#2D2A26]" style={{ fontFamily:"'Playfair Display',serif" }}>{section.headline}</p>}
            <div className="grid md:grid-cols-2 gap-6">
              {[section.person_a, section.person_b].map((p,i)=>p&&(
                <div key={i} className="space-y-2">
                  <span className="inline-block text-[9px] font-mono px-2.5 py-1 rounded-full border border-[#EAE5DD] text-[#5C5852]">{p.style}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.traits?.map((t,j)=><ChipSV key={j} text={t} color={i===0?COLOR_A_SV:COLOR_B_SV}/>)}
                  </div>
                </div>
              ))}
            </div>
            {(section.friction||section.direction) && (
              <div className="border-l-2 border-[#EAE5DD] pl-4">
                {section.friction&&<p className="text-sm text-[#2D2A26] mb-1">{section.friction}</p>}
                {section.direction&&<p className="text-sm text-[#5C5852] italic">{section.direction}</p>}
              </div>
            )}
          </div>
        );
      case 'power':
        return (
          <div className="space-y-4">
            {section.setup && <p className="text-sm font-medium text-[#2D2A26]">{section.setup}</p>}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-[#2D9B2D]/20 bg-[#2D9B2D]/[0.03]">
                <div className="flex items-center gap-2 mb-2"><span className="w-2 h-2 rounded-full bg-[#2D9B2D]"/><p className="text-[8px] font-mono uppercase tracking-wide text-[#2D9B2D]">Works when</p></div>
                <p className="text-sm text-[#2D2A26]">{section.works_when}</p>
              </div>
              <div className="p-4 rounded-2xl border border-[#E40303]/15 bg-[#E40303]/[0.03]">
                <div className="flex items-center gap-2 mb-2"><span className="w-2 h-2 rounded-full bg-[#E40303]"/><p className="text-[8px] font-mono uppercase tracking-wide text-[#E40303]">Breaks when</p></div>
                <p className="text-sm text-[#2D2A26]">{section.breaks_when}</p>
              </div>
            </div>
          </div>
        );
      case 'where_works':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {section.items?.map((item,i)=>(
                <div key={i} className="flex items-start gap-2 bg-[#F6F3ED] border border-[#EAE5DD] rounded-xl px-3 py-2 flex-1 min-w-[160px]">
                  <span className="text-[8px] font-mono text-[#2D9B2D] flex-shrink-0 mt-0.5">{String(i+1).padStart(2,'0')}</span>
                  <p className="text-[11px] text-[#2D2A26] leading-snug">{item}</p>
                </div>
              ))}
            </div>
            {section.condition && <blockquote className="border-l-2 border-[#2D9B2D]/40 pl-4"><p className="text-sm text-[#5C5852] italic">{section.condition}</p></blockquote>}
          </div>
        );
      case 'biggest_risk':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {section.risks?.map((r,i)=>(
                <div key={i} className="flex items-start gap-2 bg-[#E40303]/[0.04] border border-[#E40303]/15 rounded-xl px-3 py-2 flex-1 min-w-[160px]">
                  <span className="w-1 h-1 rounded-full bg-[#E40303]/50 mt-1.5 flex-shrink-0"/>
                  <p className="text-[11px] text-[#2D2A26] leading-snug">{r}</p>
                </div>
              ))}
            </div>
            {section.core_risk && section.core_risk !== section.risks?.[0] && <blockquote className="border-l-2 border-[#E40303]/30 pl-4"><p className="text-sm text-[#2D2A26] italic">{section.core_risk}</p></blockquote>}
          </div>
        );
      case 'emotional_undercurrent':
        return (
          <div className="bg-[#1E1C1A] rounded-2xl px-8 py-10 mt-2">
            <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-5">Emotional Undercurrent</p>
            <p className="text-xl font-light text-[#FAF8F4] leading-relaxed" style={{ fontFamily:"'Playfair Display',serif" }}>{section.text}</p>
          </div>
        );
      // ═══ ENHANCEMENTS v1.1 ═══
      case 'confidence_qualifiers':
        return (
          <div className="space-y-3">
            {section.indices && Object.entries(section.indices).map(([key, data]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-[#EAE5DD] last:border-0">
                <span className="text-sm text-[#5C5852] capitalize">{key}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#2D2A26]">{data.score}</span>
                  <span className="text-xs text-[#8C8882] italic">{data.confidence}</span>
                </div>
              </div>
            ))}
          </div>
        );
      case 'catch_it_early':
        return section.moment ? (
          <div className="p-4 rounded-xl bg-[#FF5A00]/5 border-l-2 border-[#FF5A00]">
            <p className="text-sm text-[#2D2A26] font-medium">{section.moment}</p>
          </div>
        ) : null;
      case 'you_both':
        return section.comparison ? (
          <p className="text-sm text-[#2D2A26] leading-relaxed">{section.comparison}</p>
        ) : null;
      case 'temporal_framing':
        return section.prefix ? (
          <p className="text-sm text-[#5C5852] italic">{section.prefix}</p>
        ) : null;
      case 'expanded_capstone':
        return section.capstone ? (
          <div className="p-5 rounded-xl bg-[#6B3FA0]/5 border border-[#6B3FA0]/20">
            <p className="text-sm text-[#2D2A26] leading-relaxed">{section.capstone}</p>
          </div>
        ) : null;
      case 'combo_traits':
        return (
          <div className="space-y-3">
            {section.persona_a?.trait && (
              <div className="p-4 rounded-xl bg-[#F6F3ED]">
                <p className="text-xs text-[#8C8882] mb-1">{section.persona_a.name || 'Person A'}</p>
                <p className="text-sm text-[#2D2A26]">{section.persona_a.trait}</p>
              </div>
            )}
            {section.persona_b?.trait && (
              <div className="p-4 rounded-xl bg-[#F6F3ED]">
                <p className="text-xs text-[#8C8882] mb-1">{section.persona_b.name || 'Person B'}</p>
                <p className="text-sm text-[#2D2A26]">{section.persona_b.trait}</p>
              </div>
            )}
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
          <h3 className="text-xl font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform" style={{ fontFamily:"'Playfair Display',serif" }}>{section.title}</h3>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent + '70' }} />
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5}/> : <ChevronDown className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5}/>}
      </button>
      {open && <div className="pb-8 -mt-1 animate-fade-in">{body}</div>}
    </div>
  );
}

const SV_SIGNAL_DESCS = {
  closeness: {
    attraction:   { what: 'Magnetic pull toward closeness and bonding depth.',          planets: 'Venus · Moon · Mars' },
    charge:       { what: 'Intensity of the energetic exchange between both systems.',  planets: 'Mars · Rahu · Venus' },
    resilience:   { what: 'How quickly the bond recovers and repairs after friction.',  planets: 'Moon · Jupiter · Saturn' },
    stability:    { what: 'Strength and consistency of the emotional foundation.',      planets: 'Saturn · Moon · Jupiter' },
    friction:     { what: 'Difference in how each person opens emotionally.',           planets: 'Saturn · Mars · Ketu' },
  },
  friendship: {
    stability:             { what: 'How well your social rhythms and paces match.',          planets: 'Jupiter · Mercury · Sun' },
    alignment:             { what: 'Alignment of core values, worldview and direction.',     planets: 'Jupiter · Sun · Saturn' },
    structural_similarity: { what: 'Similarity in social battery, pace and energy.',        planets: 'Mercury · Moon · Saturn' },
    friction:              { what: 'Tendency toward tension in group or social settings.',   planets: 'Mars · Saturn · Rahu' },
    resilience:            { what: 'Depth of loyalty, reliability and long-term commitment.',planets: 'Saturn · Moon · Ketu' },
  },
  build: {
    alignment:             { what: 'How aligned you are in leadership style and direction.', planets: 'Sun · Saturn · Jupiter' },
    structural_similarity: { what: 'Compatibility in work style, systems and structure.',   planets: 'Saturn · Mercury · Mars' },
    stability:             { what: 'Consistency and follow-through in execution.',          planets: 'Saturn · Sun · Mars' },
    friction:              { what: 'Productive tension that drives innovation forward.',     planets: 'Mars · Rahu · Mercury' },
    power_imbalance:       { what: 'Equity of authority and influence between the two.',    planets: 'Sun · Saturn · Jupiter' },
  },
};

export default function SharedView() {
  const { shareId } = useParams();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { t, lang, setLang } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('individual');
  const [modeTab, setModeTab] = useState('closeness');
  const [stressMode, setStressMode] = useState(false);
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
    setRegError('');
    
    // Validate required fields
    if (!regUsername || regUsername.length < 3) { setRegError('Username must be at least 3 characters'); return; }
    if (!regEmail || !regEmail.includes('@')) { setRegError('Valid email required'); return; }
    if (!regPassword || regPassword.length < 6) { setRegError('Password must be at least 6 characters'); return; }
    if (!regBirthDate) { setRegError('Birth date is required'); return; }
    if (!regBirthTime) { setRegError('Birth time is required'); return; }
    if (!regLocation || !regLocation.latitude || !regLocation.longitude) { setRegError('Birth location is required'); return; }
    
    setClaiming(true);
    try {
      const resp = await fetch(`${API}/api/invite/${shareId}/claim`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword, name: regName || data?.ghost_name, birth_date: regBirthDate, birth_time: regBirthTime, latitude: regLocation.latitude, longitude: regLocation.longitude, city: regLocation.city || '', timezone: regLocation.timezone || 'UTC' }) });
      const d = await resp.json();
      if (!resp.ok) { setRegError(d.detail || 'Registration failed'); return; }
      setResult('claimed');
      setTimeout(() => navigate('/dashboard'), 1500);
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

        {/* Tab switcher removed — pair reading is the unified view */}

        {/* PAIR READING — full view */}
        {r && (
          <div className="animate-fade-in">

        {/* ── Hero: two profiles + FusionSignature ── */}
        {(() => {
          const pureMech = pairReading?.sections?.find(s => s.id === 'pure_mechanics');
          const coreMech = pairReading?.sections?.find(s => s.id === 'core_mechanics');
          // Fall back to flat invite report structure for older invites
          const personA = pureMech?.person_a;
          const personB = pureMech?.person_b;
          const traitsA = coreMech?.person_a?.traits || [];
          const traitsB = coreMech?.person_b?.traits || [];
          return (
            <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-8 items-start mb-6">
              {/* Left: inviter + characteristics */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-14 rounded-[14px] overflow-hidden border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 flex-shrink-0">
                    {data.inviter_picture ? <img src={data.inviter_picture} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg font-light text-[#8B5CF6]/70">{data.inviter_name?.charAt(0)}</div>}
                  </div>
                  <div>
                    <p className="text-xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{data.inviter_name}</p>
                    {personA?.dominant && <p className="text-[9px] font-mono text-[#8B5CF6]/80 mt-0.5">{personA.dominant}</p>}
                  </div>
                </div>
                {/* Stabilizes through */}
                {personA?.stabilizes?.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[7px] font-mono uppercase tracking-[0.25em] text-[#8C8882]">Characteristics</p>
                    {personA.stabilizes.slice(0, 4).map((s, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[#8B5CF6]/40 mt-1.5 flex-shrink-0" />
                        <p className="text-[11px] text-[#5C5852] leading-snug">{s}</p>
                      </div>
                    ))}
                  </div>
                )}
                {/* Behavioral patterns */}
                {traitsA.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[7px] font-mono uppercase tracking-[0.25em] text-[#8C8882]">Patterns</p>
                    {traitsA.slice(0, 3).map((t, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[#8B5CF6]/25 mt-1.5 flex-shrink-0" />
                        <p className="text-[11px] text-[#8C8882] leading-snug">{t}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Center: geometry + signals + dynamic card */}
              <div>
                {/* Score comparison with hover tooltips */}
                <div className="flex items-center justify-center gap-4 mb-3">
                  <div className="flex items-center gap-1.5 group relative cursor-help">
                    <span className="text-[9px] font-mono text-[#8C8882]">{data.inviter_name}</span>
                    <span className="text-xl font-mono" style={{ color: '#8B5CF6' }}>{Math.round(idx[SV_MODE_META[modeTab].pillarKey] || idx.attraction || 0)}</span>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                      <p className="text-[8px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B5CF6' }}>{data.inviter_name}</p>
                      <p className="text-[9px] text-[#FAF8F4]/70 leading-relaxed">{SV_MODE_META[modeTab].label} score — derived from {modeTab === 'closeness' ? 'Venus, Moon & Mars' : modeTab === 'friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                    </div>
                  </div>
                  <div className="text-center group relative cursor-help">
                    <p className="text-[7px] font-mono uppercase tracking-wider text-[#8C8882] border-b border-dotted border-[#8C8882]/40">{SV_MODE_META[modeTab].label} gap</p>
                    <p className="text-base font-mono text-[#2D2A26]">{Math.abs(Math.round((idx[SV_MODE_META[modeTab].pillarKey] || idx.attraction || 0) - (idx.stability || 0)))}</p>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                      <p className="text-[8px] font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{SV_MODE_META[modeTab].label} Gap</p>
                      <p className="text-[9px] text-[#FAF8F4]/70 leading-relaxed">Difference between both scores. Under 10 = closely matched. Over 25 = different {SV_MODE_META[modeTab].label.toLowerCase()} pacing.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 group relative cursor-help">
                    <span className="text-xl font-mono" style={{ color: '#F59E0B' }}>{Math.round(idx.stability || 0)}</span>
                    <span className="text-[9px] font-mono text-[#8C8882]">{data.ghost_name}</span>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                      <p className="text-[8px] font-mono uppercase tracking-wider mb-1" style={{ color: '#F59E0B' }}>{data.ghost_name}</p>
                      <p className="text-[9px] text-[#FAF8F4]/70 leading-relaxed">{SV_MODE_META[modeTab].label} score — derived from {modeTab === 'closeness' ? 'Venus, Moon & Mars' : modeTab === 'friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                    </div>
                  </div>
                </div>

                {/* Mode desc + toggle */}
                <div className="flex flex-col items-center gap-2 mb-3">
                  <p className="text-[9px] font-mono text-[#8C8882]">{SV_MODE_META[modeTab].desc}</p>
                  <div className="inline-flex rounded-xl border border-[#EAE5DD] overflow-hidden bg-[#FAF8F4] p-0.5 gap-0.5">
                    {Object.entries(SV_MODE_META).map(([mode, c]) => {
                      const Icon = c.Icon;
                      return (
                        <button key={mode} onClick={() => setModeTab(mode)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-300 focus:outline-none"
                          style={modeTab === mode ? { backgroundColor: c.color, color: '#FAF8F4' } : { color: '#5C5852' }}>
                          <Icon className="w-3 h-3" strokeWidth={2} />{c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Signal bars with hover tooltips */}
                {(() => {
                  const meta = SV_MODE_META[modeTab];
                  const signals = SV_SIGNALS[modeTab] || SV_SIGNALS.closeness;
                  const descs = SV_SIGNAL_DESCS[modeTab] || {};
                  return (
                    <div className="mb-3 rounded-2xl border px-4 py-3 bg-[#FAF8F4]"
                      style={{ borderColor: meta.color + '35' }}>
                      <p className="text-[7px] font-mono uppercase tracking-[0.3em] mb-3" style={{ color: meta.color }}>{meta.label} Signal</p>
                      <div className="grid grid-cols-5 gap-3">
                        {signals.map(b => {
                          const desc = descs[b.key] || {};
                          return (
                            <div key={b.key} className="relative group cursor-help text-center">
                              <p className="text-[8px] font-mono text-[#8C8882] whitespace-nowrap mb-1 border-b border-dotted border-[#8C8882]/40 inline-block">{b.label}</p>
                              <p className="text-[10px] font-mono text-[#2D2A26] mb-1.5">{Math.round(idx[b.key] || 0)}</p>
                              <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${idx[b.key] || 0}%`, backgroundColor: b.color }} />
                              </div>
                              {desc.what && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2.5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                                  <p className="text-[8px] font-mono uppercase tracking-wider mb-1" style={{ color: b.color }}>{b.label}</p>
                                  <p className="text-[9px] text-[#FAF8F4]/75 leading-relaxed mb-2">{desc.what}</p>
                                  <p className="text-[7px] font-mono text-[#FAF8F4]/40 uppercase tracking-wider mb-0.5">Vedic lens</p>
                                  <p className="text-[8px] text-[#FAF8F4]/60">{desc.planets}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* FusionSignature */}
                <FusionSignatureSV indices={idx} mode={modeTab} />

                {/* Dynamic card */}
                <div className="mt-4 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] px-4 py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <ArchetypeSymbol type={r.match_type} size={12} />
                      <p className="text-base font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{r.match_type_display || r.match_type}</p>
                    </div>
                    <span className="text-[7px] font-mono text-[#8C8882] border border-[#EAE5DD] px-1.5 py-0.5 rounded-full mt-0.5 flex-shrink-0">Primary</span>
                  </div>
                  {r.tagline && <p className="text-sm font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{r.tagline}</p>}
                  {(r.feels_like || r.description) && <p className="text-[11px] text-[#5C5852] italic leading-relaxed">{r.feels_like || r.description}</p>}
                  {/* CTA + stress toggle */}
                  {(() => {
                    const fr2 = idx.friction || 0, at2 = idx.attraction || 0, st2 = idx.stability || 0;
                    const move = fr2 > 60 ? "Name the real issue — don't manage around it." : at2 > 70 && st2 < 50 ? 'Build shared context — the pull is real.' : st2 > 70 ? 'Add deliberate novelty — the ground is solid.' : 'Stay consistent — this dynamic rewards showing up.';
                    return (
                      <div className="border-t border-[#EAE5DD] pt-2.5 flex items-start gap-2">
                        <div className="flex-1">
                          <p className="text-[7px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">If you do one thing</p>
                          <p className="text-[11px] font-medium text-[#2D2A26] italic">{move}</p>
                        </div>
                        <button onClick={() => setStressMode(s => !s)}
                          className="flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-[8px] font-mono border transition-all"
                          style={stressMode ? { backgroundColor: '#FF5A00', color: '#FAF8F4', borderColor: '#FF5A00' } : { color: '#8C8882', borderColor: '#EAE5DD' }}>
                          {stressMode ? <Zap className="w-2.5 h-2.5" strokeWidth={2} /> : <ZapOff className="w-2.5 h-2.5" strokeWidth={2} />}
                          {stressMode ? 'Stress' : 'Base'}
                        </button>
                      </div>
                    );
                  })()}
                  {/* Ease / Growth / Stability */}
                  {(r.meters || idx.attraction) && (
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EAE5DD]">
                      {[{ k: 'ease',      v: r.meters?.ease      || Math.round((idx.attraction + idx.stability) / 2), l: 'Ease',      desc: 'How naturally you flow together without friction or effort.' },
                        { k: 'growth',    v: r.meters?.growth    || Math.round((idx.charge || 50) * 0.8),               l: 'Growth',    desc: 'How much this dynamic challenges and expands both people.' },
                        { k: 'stability', v: r.meters?.stability || Math.round(idx.stability || 50),                    l: 'Stability', desc: 'How reliable and grounded the connection is over time.' },
                      ].map(m => (
                        <div key={m.k} className="relative group cursor-help">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[8px] font-mono uppercase text-[#8C8882] border-b border-dotted border-[#8C8882]/40">{m.l}</span>
                            <span className="text-[9px] font-mono font-medium text-[#2D2A26]">{Math.round(m.v || 0)}</span>
                          </div>
                          <div className="h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                            <div className="h-full bg-[#2D2A26] rounded-full" style={{ width: `${m.v || 0}%` }} />
                          </div>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                            <p className="text-[8px] font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{m.l}</p>
                            <p className="text-[9px] text-[#FAF8F4]/75 leading-relaxed">{m.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: ghost + characteristics */}
              <div className="flex flex-col gap-3 items-end text-right">
                <div className="flex items-center gap-3 flex-row-reverse">
                  <div className="w-12 h-14 rounded-[14px] border border-[#F59E0B]/30 bg-[#F59E0B]/10 flex-shrink-0 flex items-center justify-center text-lg font-light" style={{ color: '#F59E0B70' }}>
                    {data.ghost_name?.charAt(0)}
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{data.ghost_name}</p>
                    {personB?.dominant && <p className="text-[9px] font-mono text-[#F59E0B]/80 mt-0.5">{personB.dominant}</p>}
                  </div>
                </div>
                {/* Stabilizes through */}
                {personB?.stabilizes?.length > 0 && (
                  <div className="space-y-1.5 w-full">
                    <p className="text-[7px] font-mono uppercase tracking-[0.25em] text-[#8C8882]">Characteristics</p>
                    {personB.stabilizes.slice(0, 4).map((s, i) => (
                      <div key={i} className="flex items-start gap-1.5 justify-end">
                        <p className="text-[11px] text-[#5C5852] leading-snug">{s}</p>
                        <span className="w-1 h-1 rounded-full bg-[#F59E0B]/40 mt-1.5 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
                {/* Behavioral patterns */}
                {traitsB.length > 0 && (
                  <div className="space-y-1.5 w-full">
                    <p className="text-[7px] font-mono uppercase tracking-[0.25em] text-[#8C8882]">Patterns</p>
                    {traitsB.slice(0, 3).map((t, i) => (
                      <div key={i} className="flex items-start gap-1.5 justify-end">
                        <p className="text-[11px] text-[#8C8882] leading-snug">{t}</p>
                        <span className="w-1 h-1 rounded-full bg-[#F59E0B]/25 mt-1.5 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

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
                  <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_date_label')} <span className="text-[#E10600]">*</span></Label><Input type="date" value={regBirthDate} onChange={e=>setRegBirthDate(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" required /></div>
                  <div><Label className="text-xs text-[#2D2A26] mb-1 block">{t('invite.birth_time_label')} <span className="text-[#E10600]">*</span></Label><Input type="time" value={regBirthTime} onChange={e=>setRegBirthTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" required /></div>
                </div>
                <button onClick={()=>setShowLocPicker(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-sm"><MapPin className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />{regLocation?.city?<span className="text-[#2D2A26]">{regLocation.city}</span>:<span className="text-[#8C8882]">{t('invite.birth_location')} <span className="text-[#E10600]">*</span></span>}</button>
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

