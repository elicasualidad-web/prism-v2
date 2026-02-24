import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { toast } from 'sonner';
import SynastryChart from '../components/SynastryChart';
import CompatibilityRadar from '../components/CompatibilityRadar';
import { ArrowLeft, ChevronDown, ChevronUp, UserPlus, MessageCircle } from 'lucide-react';

// ─── Methodology Footnote (replaces the ugly debug dump) ───
function CalcNote({ calc }) {
  const [open, setOpen] = useState(false);
  if (!calc?.length) return null;
  return (
    <div className="mt-8 pt-5 border-t border-[#EAE5DD]/60">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-[8px] font-mono uppercase tracking-[0.25em] text-[#C0B8B0] hover:text-[#8C8882] transition-colors group">
        <span className="w-3 h-px bg-current opacity-50 group-hover:opacity-100 transition-opacity" />
        {open ? 'hide methodology' : 'how Prism computed this'}
        <ChevronDown className={`w-2.5 h-2.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 pl-4 border-l border-[#EAE5DD] space-y-1.5 animate-fade-in">
          {calc.map((note, i) => (
            <p key={i} className="text-[9px] text-[#A09890] leading-relaxed font-mono">
              {note}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Trait Item ───
function Trait({ text }) {
  return (
    <div className="flex items-start gap-2.5 py-0.5">
      <span className="w-1 h-1 rounded-full bg-[#2D2A26]/30 mt-2 flex-shrink-0" />
      <p className="text-sm text-[#2D2A26] leading-relaxed">{text}</p>
    </div>
  );
}

// ─── Person Column Card ───
function PersonCard({ person, color = '#2D2A26' }) {
  if (!person) return null;
  return (
    <div className="flex-1">
      <div className="mb-4">
        <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">{person.name}</p>
        <p className="text-xs text-[#5C5852] italic">{person.dominant}</p>
      </div>
      <div className="space-y-1">
        {(person.stabilizes || person.traits || []).map((s, i) => <Trait key={i} text={s} />)}
      </div>
    </div>
  );
}

// ─── Section number label ───
function SectionNum({ n }) {
  return (
    <span className="text-[9px] font-mono text-[#C0B8B0] tracking-widest mr-3 flex-shrink-0">
      {String(n + 1).padStart(2, '0')}
    </span>
  );
}

// Section visual config — each section gets its own accent + weight
const SECTION_CONFIG = {
  pure_mechanics:       { accent: '#2D2A26', weight: 'normal' },
  core_mechanics:       { accent: '#2D2A26', weight: 'high' },
  psychological:        { accent: '#6A00FF', weight: 'high' },
  attachment:           { accent: '#F59E0B', weight: 'normal' },
  power:                { accent: '#2D9B2D', weight: 'normal' },
  where_works:          { accent: '#2D9B2D', weight: 'normal' },
  biggest_risk:         { accent: '#E40303', weight: 'high' },
  emotional_undercurrent: { accent: '#6A00FF', weight: 'climax' },
};

function PairSection({ section, index, animDelay = 0 }) {
  const [open, setOpen] = useState(index < 3);
  const cfg = SECTION_CONFIG[section.id] || { accent: '#2D2A26', weight: 'normal' };

  const renderBody = () => {
    switch (section.id) {

      case 'pure_mechanics':
        return (
          <div className="space-y-8 pt-2">
            {/* Two-person split */}
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              {[section.person_a, section.person_b].map((p, i) => (
                <div key={p?.name || i}>
                  <div className="mb-4 pb-3 border-b border-[#EAE5DD]">
                    <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">{p?.name}'s system</p>
                    <p className="text-sm font-medium text-[#2D2A26] mt-0.5">{p?.dominant}</p>
                  </div>
                  <div className="space-y-1">
                    {p?.stabilizes?.map((s, j) => <Trait key={j} text={s} />)}
                  </div>
                </div>
              ))}
            </div>
            {/* Difference note */}
            {section.difference_note && (
              <blockquote className="border-l-2 border-[#2D2A26]/20 pl-5">
                <p className="text-sm text-[#5C5852] leading-relaxed italic">{section.difference_note}</p>
              </blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'core_mechanics':
        return (
          <div className="space-y-8 pt-2">
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              {[section.person_a, section.person_b].map((p, i) => (
                <div key={p?.name || i}>
                  <p className="text-xs font-medium text-[#2D2A26] mb-3 pb-2 border-b border-[#EAE5DD]">{p?.name}</p>
                  <div className="space-y-1">
                    {p?.traits?.map((t, j) => <Trait key={j} text={t} />)}
                  </div>
                </div>
              ))}
            </div>
            {section.dynamic && (
              <div className="bg-[#2D2A26] rounded-2xl p-6 space-y-3">
                <p className="text-sm font-medium text-[#FAF8F4]">{section.dynamic.headline}</p>
                <div className="space-y-1 pt-1">
                  <p className="text-[11px] text-[#FAF8F4]/60">{section.person_a?.name} wants — <span className="text-[#FAF8F4]/90">{section.dynamic.a_wants}</span></p>
                  <p className="text-[11px] text-[#FAF8F4]/60">{section.person_b?.name} wants — <span className="text-[#FAF8F4]/90">{section.dynamic.b_wants}</span></p>
                </div>
                <p className="text-[11px] text-[#FAF8F4]/40 italic border-t border-[#FAF8F4]/10 pt-3">{section.dynamic.consequence}</p>
              </div>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'psychological':
        return (
          <div className="space-y-6 pt-2">
            {[section.a_perceives_b, section.b_perceives_a].map((block, i) => (
              <div key={i} className="grid md:grid-cols-[180px_1fr] gap-4 md:gap-8 items-start">
                <div>
                  <p className="text-[8px] font-mono uppercase tracking-[0.25em] text-[#8C8882] leading-relaxed">{block?.label}</p>
                </div>
                <div className="space-y-1">
                  {block?.items?.map((item, j) => <Trait key={j} text={item} />)}
                </div>
              </div>
            ))}
            {section.note && (
              <blockquote className="border-l-2 border-[#EAE5DD] pl-5 mt-4">
                <p className="text-sm text-[#5C5852] italic leading-relaxed">{section.note}</p>
              </blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'attachment':
        return (
          <div className="space-y-8 pt-2">
            {section.headline && (
              <p className="text-base font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{section.headline}</p>
            )}
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              {[section.person_a, section.person_b].map((p, i) => (
                <div key={p?.name || i}>
                  <div className="flex items-center gap-3 mb-3 pb-2 border-b border-[#EAE5DD]">
                    <p className="text-xs font-medium text-[#2D2A26]">{p?.name}</p>
                    <span className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-[#2D2A26]/6 text-[#5C5852] border border-[#EAE5DD]">{p?.style}</span>
                  </div>
                  <div className="space-y-1">
                    {p?.traits?.map((t, j) => <Trait key={j} text={t} />)}
                  </div>
                </div>
              ))}
            </div>
            {(section.friction || section.direction) && (
              <div className="space-y-2 pl-5 border-l-2 border-[#EAE5DD]">
                {section.friction && <p className="text-sm text-[#2D2A26]">{section.friction}</p>}
                {section.direction && <p className="text-sm text-[#5C5852] italic">{section.direction}</p>}
              </div>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'power':
        return (
          <div className="space-y-6 pt-2">
            {section.setup && (
              <p className="text-base text-[#2D2A26] font-medium leading-relaxed">{section.setup}</p>
            )}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-[#2D9B2D]/20 bg-[#2D9B2D]/[0.03]">
                <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#2D9B2D] mb-3">Works when</p>
                <p className="text-sm text-[#2D2A26] leading-relaxed">{section.works_when}</p>
              </div>
              <div className="p-5 rounded-2xl border border-[#E40303]/15 bg-[#E40303]/[0.03]">
                <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#E40303] mb-3">Breaks when</p>
                <p className="text-sm text-[#2D2A26] leading-relaxed">{section.breaks_when}</p>
              </div>
            </div>
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'where_works':
        return (
          <div className="space-y-6 pt-2">
            <div className="space-y-2">
              {section.items?.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-[8px] font-mono text-[#2D9B2D] mt-1.5 flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-sm text-[#2D2A26] leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
            {section.condition && (
              <blockquote className="border-l-2 border-[#2D9B2D]/40 pl-5">
                <p className="text-sm text-[#5C5852] italic leading-relaxed">{section.condition}</p>
              </blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'biggest_risk':
        return (
          <div className="space-y-5 pt-2">
            <div className="space-y-2">
              {section.risks?.map((risk, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-[#E40303]/40 mt-2 flex-shrink-0" />
                  <p className="text-sm text-[#2D2A26] leading-relaxed">{risk}</p>
                </div>
              ))}
            </div>
            {section.core_risk && section.core_risk !== section.risks?.[0] && (
              <blockquote className="border-l-2 pl-5 py-1" style={{ borderColor: '#E40303' + '40' }}>
                <p className="text-sm text-[#2D2A26] italic leading-relaxed">{section.core_risk}</p>
              </blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'emotional_undercurrent':
        return (
          <div className="pt-2 space-y-5">
            {/* Climax visual treatment — full dark card */}
            <div className="bg-[#2D2A26] rounded-2xl px-8 py-10 -mx-1">
              <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-5">Emotional Undercurrent</p>
              <p className="text-xl md:text-2xl font-light text-[#FAF8F4] leading-relaxed"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {section.text}
              </p>
              {section.loop_undercurrent && section.loop_undercurrent !== section.text && (
                <p className="text-sm text-[#FAF8F4]/40 italic mt-5 pt-5 border-t border-[#FAF8F4]/10 leading-relaxed">
                  {section.loop_undercurrent}
                </p>
              )}
            </div>
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'one_line_truth':
        return null;

      default:
        return <p className="text-sm text-[#5C5852] pt-2">{JSON.stringify(section)}</p>;
    }
  };

  if (section.id === 'one_line_truth') return null;

  const body = renderBody();
  if (!body) return null;

  const isClimax = cfg.weight === 'climax';

  return (
    <div className="border-t border-[#EAE5DD]"
      style={{ animationDelay: `${animDelay * 40}ms` }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group"
        data-testid={`pair-section-${section.id}`}>
        <div className="flex items-center">
          <SectionNum n={index} />
          <h3 className="text-xl font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform duration-200"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            {section.title}
          </h3>
          {/* High-weight indicator */}
          {cfg.weight === 'high' && (
            <span className="ml-3 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.accent + '80' }} />
          )}
        </div>
        {open
          ? <ChevronUp className="w-4 h-4 text-[#C0B8B0] flex-shrink-0" strokeWidth={1.5} />
          : <ChevronDown className="w-4 h-4 text-[#C0B8B0] flex-shrink-0" strokeWidth={1.5} />}
      </button>
      {open && (
        <div className={`pb-8 -mt-1 animate-fade-in ${isClimax ? 'pt-2' : ''}`}
          style={isClimax ? { borderLeft: `2px solid ${cfg.accent}30`, paddingLeft: '1.25rem' } : {}}>
          {body}
        </div>
      )}
    </div>
  );
}

// ─── Main MatchDetail ───
export default function MatchDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, lang, tRaw } = useI18n();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [activeTab, setActiveTab] = useState('reading'); // 'reading' | 'indices'

  useEffect(() => {
    setLoading(true);
    api.getCompatibility(userId, lang)
      .then(d => { setData(d); setBlocked(d?.is_blocked || false); })
      .catch(e => {
        if (e.status === 403) { toast.error('Connect first to see this dynamic'); }
        else { toast.error('Failed to load'); }
        navigate('/discover');
      })
      .finally(() => setLoading(false));
  }, [userId, lang, navigate]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      await api.sendConnectionRequest(userId, '');
      toast.success('Connection request sent');
    } catch (e) { toast.error(e.message); }
    finally { setConnecting(false); }
  };

  const handleBlock = async () => {
    try {
      if (blocked) { await api.unblockUser(userId); setBlocked(false); toast.success('Unblocked'); }
      else { await api.blockUser(userId); setBlocked(true); toast.success('Blocked'); }
    } catch (e) { toast.error(e.message); }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED]"><Navigation />
      <div className="flex items-center justify-center h-64">
        <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
  if (!data) return null;

  const tu = data.target_user || {};
  const match = data.match || {};
  const pairReading = data.pair_reading;
  const indices = data.indices || {};
  const matchType = data.match_display || match.primary_match_type;
  const matchTypeKey = match.primary_match_type;
  const matchInfo = data.match_info || {};
  const tagline = matchInfo.tagline || '';
  const oneLine = pairReading?.sections?.find(s => s.id === 'one_line_truth')?.text || tagline;

  const INDEX_BARS = [
    { key: 'attraction', val: indices.attraction, color: '#E10600' },
    { key: 'friction', val: indices.friction, color: '#FF5A00' },
    { key: 'stability', val: indices.stability, color: '#FFD400' },
    { key: 'reconnection', val: data.deeper_patterns?.mechanics?.repair, color: '#7ED321' },
    { key: 'similarity', val: indices.structural_similarity, color: '#00A651' },
    { key: 'balance', val: indices.power_imbalance, color: '#00C2D1' },
    { key: 'alignment', val: indices.alignment, color: '#2E5BFF' },
    { key: 'charge', val: indices.charge, color: '#6A00FF' },
    { key: 'resilience', val: indices.resilience, color: '#E10098' },
  ];

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">

        {/* ── Back ── */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors py-6"
          data-testid="match-back-btn">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> {t('match_detail.back')}
        </button>

        {/* ── HERO ── */}
        <section className="pb-12 border-b border-[#EAE5DD]" data-testid="match-hero">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              {/* Names */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
                    {tu.picture
                      ? <img src={tu.picture} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{tu.display_name?.charAt(0)}</div>}
                  </div>
                  <span className="text-sm font-medium text-[#2D2A26]">{tu.display_name}</span>
                </div>
                <span className="text-[#8C8882]">×</span>
                <span className="text-sm font-medium text-[#2D2A26]">{user?.display_name?.split(' ')[0]}</span>
              </div>

              {/* Match types — primary, secondary, tertiary */}
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {/* Primary */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#2D2A26] text-[#FAF8F4]">
                  <ArchetypeSymbol type={matchTypeKey} color="#FAF8F4" size={16} />
                  <span className="text-xs font-medium">{matchType}</span>
                  <span className="text-[8px] text-[#FAF8F4]/40 font-mono uppercase tracking-wider">Primary</span>
                </div>
                {/* Secondary */}
                {match.secondary_match_type && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#EAE5DD] bg-[#FAF8F4]">
                    <ArchetypeSymbol type={match.secondary_match_type} size={14} />
                    <span className="text-xs text-[#5C5852]">{data.secondary_display || match.secondary_match_type}</span>
                    <span className="text-[8px] text-[#8C8882] font-mono uppercase tracking-wider">Secondary</span>
                  </div>
                )}
                {/* Tertiary */}
                {match.tertiary_match_type && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#EAE5DD] bg-[#FAF8F4]">
                    <ArchetypeSymbol type={match.tertiary_match_type} size={14} />
                    <span className="text-xs text-[#5C5852]">{data.tertiary_display || match.tertiary_match_type}</span>
                    <span className="text-[8px] text-[#8C8882] font-mono uppercase tracking-wider">Third</span>
                  </div>
                )}
              </div>

              {/* One-line truth */}
              {oneLine && (
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-light text-[#2D2A26] leading-[1.1] max-w-2xl"
                  style={{ fontFamily: "'Playfair Display', serif" }}>
                  {oneLine.split('. ').map((s, i, arr) => (
                    <span key={i}>
                      {i === arr.length - 1 ? <em className="not-italic text-[#2D2A26]">{s}</em> : <>{s}. </>}
                    </span>
                  ))}
                </h1>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 flex-shrink-0">
              {data.connection_status !== 'accepted' && (
                <button onClick={handleConnect} disabled={connecting || data.connection_status === 'pending'}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs hover:bg-[#2D2A26]/90 transition-colors disabled:opacity-60"
                  data-testid="connect-btn">
                  <UserPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {connecting ? t('match_detail.sending') : data.connection_status === 'pending' ? 'Pending' : t('match_detail.connect')}
                </button>
              )}
              {data.connection_status === 'accepted' && (
                <button onClick={() => navigate(`/messages`)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAE5DD] text-xs text-[#5C5852] hover:border-[#2D2A26]/30 transition-colors">
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> {t('match_detail.message')}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── TAB SWITCHER ── */}
        <div className="flex items-center gap-1 py-6 border-b border-[#EAE5DD]">
          {[
            { id: 'reading', label: 'Pair Reading' },
            { id: 'indices', label: 'Planetary Forces' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all ${activeTab === tab.id ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'text-[#5C5852] hover:text-[#2D2A26]'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── PAIR READING TAB ── */}
        {activeTab === 'reading' && (
          <section className="py-2" data-testid="pair-reading-section">

            {/* ── Action 1: Intensity Meter — signal before the poetry ── */}
            <div className="py-6 mb-2 border-b border-[#EAE5DD]">
              <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#8C8882] mb-4">Signal</p>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-3">
                {[
                  { label: 'Attraction',  val: indices.attraction,              color: '#E10600' },
                  { label: 'Friction',    val: indices.friction,                color: '#FF5A00' },
                  { label: 'Stability',   val: indices.stability,               color: '#FFD400' },
                  { label: 'Charge',      val: indices.charge,                  color: '#6A00FF' },
                  { label: 'Resilience',  val: indices.resilience,              color: '#E10098' },
                ].map(idx => (
                  <div key={idx.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[8px] font-mono text-[#8C8882]">{idx.label}</span>
                      <span className="text-[9px] font-mono text-[#2D2A26]">{Math.round(idx.val || 0)}</span>
                    </div>
                    <div className="h-0.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Sections ── */}
            {pairReading?.sections?.filter(s => s.id !== 'one_line_truth').map((section, i) => (
              <PairSection key={section.id} section={section} index={i} animDelay={i} />
            ))}

            {/* One-Line Truth footer */}
            {oneLine && (
              <div className="bg-[#2D2A26] rounded-2xl p-10 text-center my-8">
                <p className="text-[9px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/40 mb-4">One-Line Truth</p>
                <p className="text-xl md:text-2xl font-light text-[#FAF8F4] leading-relaxed max-w-lg mx-auto"
                  style={{ fontFamily: "'Playfair Display', serif" }}>
                  {oneLine}
                </p>
              </div>
            )}

            <p className="text-center text-[9px] font-mono text-[#8C8882] pb-8">
              Pure mechanics · {matchType} · Prism Engine
            </p>
          </section>
        )}

        {/* ── INDEX BREAKDOWN TAB ── */}
        {activeTab === 'indices' && (
          <section className="py-10" data-testid="index-breakdown">

            {/* ── Synastry + Planetary Web side by side ── */}
            {(data.my_chart || (data.my_forces && data.target_forces)) && (
              <div className="mb-12 grid md:grid-cols-2 gap-6 items-start" data-testid="chart-section">

                {/* Synastry Wheel */}
                {data.my_chart && data.target_chart && (
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">{t('match_detail.synastry_title')}</p>
                    <p className="text-xs text-[#8C8882] mb-4">{t('match_detail.synastry_desc')}</p>
                    <SynastryChart
                      chartA={data.my_chart}
                      chartB={data.target_chart}
                      nameA={user?.display_name?.split(' ')[0] || 'You'}
                      nameB={tu.display_name?.split(' ')[0] || 'Them'}
                      size={370}
                    />
                  </div>
                )}

                {/* Planetary Force Web */}
                {data.my_forces && data.target_forces && (
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">Planetary Force Web</p>
                    <p className="text-xs text-[#8C8882] mb-4">
                      9 planetary forces overlaid — the gap between the two shapes is the structural difference between your systems.
                    </p>
                    <div className="h-[370px]">
                      <CompatibilityRadar
                        myForces={data.my_forces}
                        theirForces={data.target_forces}
                      />
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-0.5 rounded" style={{ backgroundColor: '#6A00FF' }} />
                        <span className="text-[9px] font-mono text-[#8C8882]">{user?.display_name?.split(' ')[0] || 'You'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-0.5 rounded" style={{ backgroundColor: '#E10600' }} />
                        <span className="text-[9px] font-mono text-[#8C8882]">{tu.display_name?.split(' ')[0] || 'Them'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── 9 Index Bars ── */}
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6">{t('match_detail.how_you_move')}</p>
            <div className="space-y-4 mb-12">
              {INDEX_BARS.map(idx => {
                const tipObj = tRaw(`landing_ext.indices.${idx.key.charAt(0).toUpperCase() + idx.key.slice(1)}`) || {};
                return (
                  <div key={idx.key} className="flex items-center gap-4 group relative">
                    <span className="text-xs text-[#8C8882] w-28 text-right capitalize cursor-help border-b border-dotted border-transparent group-hover:border-[#8C8882] transition-colors">
                      {t(`indices.${idx.key}`, { defaultValue: idx.key })}
                    </span>
                    <div className="flex-1 h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
                    </div>
                    <span className="text-xs font-mono text-[#5C5852] w-8 text-right">{Math.round(idx.val || 0)}</span>
                    {/* Hover tooltip with computation explanation */}
                    {tipObj.what && (
                      <div className="absolute left-28 -top-1 z-20 ml-2 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl"
                        style={{ bottom: 'auto', top: '-100px' }}>
                        <p className="text-[10px] font-medium mb-2">{tipObj.what}</p>
                        <p className="text-[8px] text-[#FAF8F4]/40 uppercase tracking-wider mb-1">Computed from</p>
                        <p className="text-[9px] text-[#FAF8F4]/70 mb-2">{tipObj.how}</p>
                        <p className="text-[9px] text-[#FAF8F4]/50 italic">{tipObj.reads}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ── Vedic Lens Comparison ── */}
            {data.my_pillars && data.target_pillars && (() => {
              const me = data.my_pillars;
              const them = data.target_pillars;
              const myName = user?.display_name?.split(' ')[0] || 'You';
              const themName = tu.display_name?.split(' ')[0] || 'Them';

              const lenses = [
                { key: 'intimacy_index', label: t('lens.closeness.name', {defaultValue: 'Closeness'}), sub: t('lens.closeness.definition', {defaultValue: 'Emotional depth & 1:1 bonding'}), color: '#E40303', highLabel: t('lens.closeness.range_high', {defaultValue: 'Depth'}), lowLabel: t('lens.closeness.range_low', {defaultValue: 'Space'}) },
                { key: 'friendship_index', label: t('lens.friendship.name', {defaultValue: 'Friendship'}), sub: t('lens.friendship.definition', {defaultValue: 'Platonic bonds & social pace'}), color: '#1E7FCB', highLabel: t('lens.friendship.range_high', {defaultValue: 'Open'}), lowLabel: t('lens.friendship.range_low', {defaultValue: 'Selective'}) },
                { key: 'collaboration_index', label: t('lens.build.name', {defaultValue: 'Build'}), sub: t('lens.build.definition', {defaultValue: 'Working toward shared goals'}), color: '#2D9B2D', highLabel: t('lens.build.range_high', {defaultValue: 'Team'}), lowLabel: t('lens.build.range_low', {defaultValue: 'Solo'}) },
              ];

              return (
                <div className="mb-12" data-testid="vedic-lens-comparison">
                  <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6">Vedic Lens — How You Show Up Together</p>
                  <div className="space-y-8">
                    {lenses.map(lens => {
                      const myScore = Math.round(me[lens.key] || 50);
                      const themScore = Math.round(them[lens.key] || 50);
                      const gap = Math.abs(myScore - themScore);
                      const gapLabel = gap <= 8 ? 'Closely matched' : gap <= 20 ? 'Moderate gap' : 'Significant gap';
                      const gapColor = gap <= 8 ? '#2D9B2D' : gap <= 20 ? '#FFD400' : '#FF5A00';

                      return (
                        <div key={lens.key} className="border border-[#EAE5DD] rounded-2xl p-6 bg-[#FAF8F4]">
                          <div className="flex items-start justify-between mb-5">
                            <div>
                              <p className="text-sm font-medium text-[#2D2A26]">{lens.label}</p>
                              <p className="text-xs text-[#8C8882] mt-0.5">{lens.sub}</p>
                            </div>
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: gapColor + '40', color: gapColor, backgroundColor: gapColor + '10' }}>
                              {gapLabel}
                            </span>
                          </div>

                          {/* Side by side bars */}
                          <div className="space-y-3">
                            {[{ name: myName, score: myScore }, { name: themName, score: themScore }].map(p => (
                              <div key={p.name}>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-mono text-[#8C8882]">{p.name}</span>
                                  <span className="text-[10px] font-mono text-[#5C5852]">{p.score}</span>
                                </div>
                                <div className="relative h-3 bg-[#EAE5DD] rounded-full overflow-hidden">
                                  <div className="h-full rounded-full transition-all duration-700"
                                    style={{ width: `${p.score}%`, backgroundColor: lens.color, opacity: 0.8 }} />
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Range labels */}
                          <div className="flex justify-between mt-2">
                            <span className="text-[8px] text-[#8C8882] font-mono">{lens.lowLabel}</span>
                            <span className="text-[8px] text-[#8C8882] font-mono">{lens.highLabel}</span>
                          </div>

                          {/* Gap interpretation */}
                          {gap > 8 && (
                            <p className="text-xs text-[#5C5852] italic mt-3 border-t border-[#EAE5DD] pt-3">
                              {gap > 20
                                ? `${myScore > themScore ? myName : themName} drives more ${lens.label.toLowerCase()} in this dynamic. The gap is large enough to notice.`
                                : `A moderate difference in ${lens.label.toLowerCase()} that can complement — or create asymmetry.`
                              }
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* ── Match Type Profile ── */}
            {matchInfo.feels_like && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <ArchetypeSymbol type={matchTypeKey} size={24} />
                  <div>
                    <p className="font-medium text-[#2D2A26]">{matchType}</p>
                    {matchInfo.tagline && <p className="text-xs text-[#5C5852] italic">"{matchInfo.tagline}"</p>}
                  </div>
                </div>
                <p className="text-sm text-[#5C5852] mb-3">{matchInfo.feels_like}</p>
                {matchInfo.description && <p className="text-sm text-[#5C5852] leading-relaxed">{matchInfo.description}</p>}
              </div>
            )}

            {/* ── Strengths + Risks ── */}
            {(data.deeper_patterns?.what_strengthens?.length > 0 || data.deeper_patterns?.what_weakens?.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-[#2D9B2D]/20 rounded-xl p-5">
                  <p className="text-[9px] font-mono uppercase tracking-widest text-[#2D9B2D] mb-3">{t('match_detail.what_feels_steady')}</p>
                  {data.deeper_patterns?.what_strengthens?.map((s, i) => (
                    <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {s}</p>
                  ))}
                </div>
                <div className="border border-[#E40303]/20 rounded-xl p-5">
                  <p className="text-[9px] font-mono uppercase tracking-widest text-[#E40303] mb-3">{t('match_detail.where_tension')}</p>
                  {data.deeper_patterns?.what_weakens?.map((r, i) => (
                    <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {r}</p>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

      </div>
    </div>
  );
}
