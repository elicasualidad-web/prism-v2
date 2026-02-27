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
import { ArrowLeft, ChevronDown, UserPlus, MessageCircle, Zap, ZapOff, Heart, Users, Layers } from 'lucide-react';

// ─── Colors ───────────────────────────────────────────────────────────────────
const COLOR_A = '#8B5CF6';
const COLOR_B = '#F59E0B';

// ─── Methodology Footnote ─────────────────────────────────────────────────────
function CalcNote({ calc }) {
  const [open, setOpen] = useState(false);
  if (!calc?.length) return null;
  return (
    <div className="mt-6 pt-4 border-t border-[#EAE5DD]/60">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.25em] text-[#C0B8B0] hover:text-[#8C8882] transition-colors group">
        <span className="w-3 h-px bg-current opacity-50" />
        {open ? 'hide methodology' : 'how Prism computed this'}
        <ChevronDown className={`w-2.5 h-2.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 pl-4 border-l border-[#EAE5DD] space-y-1 animate-fade-in">
          {calc.map((note, i) => (
            <p key={i} className="text-xs text-[#A09890] leading-relaxed font-mono">{note}</p>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Geometric Prism Fusion Signature ─────────────────────────────────────────
const MODE_DIAMOND = {
  closeness:  { color: '#E40303', beamA: '#E40303', beamB: '#FF5A00', beamC: '#E10098', glowMult: 1.6 },
  friendship: { color: '#1E7FCB', beamA: '#1E7FCB', beamB: '#4ADE80', beamC: '#2E5BFF', glowMult: 1.0 },
  build:      { color: '#2D9B2D', beamA: '#2D9B2D', beamB: '#FFD400', beamC: '#00C2D1', glowMult: 1.2 },
};

function FusionSignature({ indices, mode = 'closeness', emptyA = false, emptyB = false }) {
  const at = indices?.attraction || 50;
  const st = indices?.stability || 50;
  const fr = indices?.friction || 50;
  const ch = indices?.charge || 40;

  const mc = MODE_DIAMOND[mode] || MODE_DIAMOND.closeness;
  const diamondColor = mc.color;
  const glowR = (2 + (ch / 100) * 4) * mc.glowMult;
  const rightColor = '#E8940A'; // consistent amber for Person B across all modes

  const geo = (() => {
    if (mode === 'closeness') return `
      <ellipse cx="67" cy="58" rx="68" ry="52" fill="${COLOR_A}" fill-opacity="0.1" stroke="${COLOR_A}" stroke-width="2.2" stroke-opacity="0.75"/>
      <ellipse cx="253" cy="58" rx="68" ry="52" fill="${rightColor}" fill-opacity="0.1" stroke="${rightColor}" stroke-width="2.2" stroke-opacity="0.75"/>`;
    if (mode === 'friendship') return `
      <circle cx="100" cy="58" r="85" fill="${COLOR_A}" fill-opacity="0.08" stroke="${COLOR_A}" stroke-width="2" stroke-opacity="0.75"/>
      <circle cx="220" cy="58" r="85" fill="${rightColor}" fill-opacity="0.08" stroke="${rightColor}" stroke-width="2" stroke-opacity="0.75"/>`;
    const ld = [28,48,68].flatMap(x=>[12,32,52,72,92].map(y=>`<circle cx="${x}" cy="${y}" r="1.5" fill="${COLOR_A}" fill-opacity="0.35"/>`)).join('');
    const rd = [252,272,292].flatMap(x=>[12,32,52,72,92].map(y=>`<circle cx="${x}" cy="${y}" r="1.5" fill="${rightColor}" fill-opacity="0.35"/>`)).join('');
    return `
      <path d="M8,4 L8,108 M8,4 L72,4 M8,108 L72,108" fill="none" stroke="${COLOR_A}" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.75"/>
      <path d="M312,4 L312,108 M312,4 L248,4 M312,108 L248,108" fill="none" stroke="${rightColor}" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.75"/>
      ${ld}${rd}`;
  })();

  return (
    <svg viewBox="-4 -4 328 120" className="w-full" style={{ minHeight: 110 }}>
      <defs>
        <filter id="prism-glow">
          <feGaussianBlur stdDeviation={glowR} result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="diamond-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={diamondColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={diamondColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <line x1="10" y1="58" x2="310" y2="58" stroke={mc.beamA} strokeWidth={0.8 + at / 120} strokeOpacity="0.35" />
      <line x1="10" y1="30" x2="310" y2="86" stroke={mc.beamB} strokeWidth={0.6 + st / 130} strokeOpacity="0.25" />
      <line x1="10" y1="86" x2="310" y2="30" stroke={mc.beamC} strokeWidth={0.6 + fr / 130} strokeOpacity="0.25" />

      <g dangerouslySetInnerHTML={{ __html: geo }} />

      <path d="M135,58 L160,30 L185,58 L160,86 Z"
        fill="url(#diamond-grad)" stroke={diamondColor} strokeWidth="2"
        filter="url(#prism-glow)" strokeLinejoin="round" />
      <circle cx="160" cy="58" r="4" fill={diamondColor} filter="url(#prism-glow)" />
    </svg>
  );
}

// ─── State config ─────────────────────────────────────────────────────────────
const STATES = {
  baseline:  { label: 'Baseline',  color: '#2D2A26', desc: 'How this dynamic operates day to day' },
  activated: { label: 'Activated', color: '#8B5CF6', desc: 'When chemistry and charge are elevated' },
  conflict:  { label: 'Conflict',  color: '#FF5A00', desc: 'When friction rises and tension builds' },
};

// State-specific signal emphasis (which key to highlight)
const STATE_EMPHASIS = {
  baseline:  { closeness: 'attraction',   friendship: 'stability',  build: 'alignment' },
  activated: { closeness: 'charge',       friendship: 'resilience', build: 'friction' },
  conflict:  { closeness: 'friction',     friendship: 'friction',   build: 'friction' },
};

// State-specific CTA
const STATE_CTA = {
  baseline: (fr, at, st, re) =>
    fr > 60 ? "Name the real issue — don't manage around it." :
    at > 70 && st < 50 ? 'Build shared context — the pull is real, the ground needs work.' :
    st > 70 ? 'Add deliberate novelty — the ground is solid, add some spark.' :
    re > 60 ? 'Lean into difficulty — you repair unusually well.' :
    'Stay consistent — this dynamic rewards showing up.',
  activated: (fr, at) =>
    at > 70 ? 'This is a high-charge moment. Use it to go deeper — ask what neither says normally.' :
    fr > 50 ? 'The charge is there but friction clouds it. Name one thing clearly.' :
    'Something is activating here. Follow the energy, don\'t intellectualize it.',
  conflict: (fr, re) =>
    re > 60 ? 'Friction is high, but repair is fast. Name what\'s actually happening.' :
    fr > 70 ? 'Tension is elevated. Don\'t resolve it too quickly — let it be felt first.' :
    'Something got triggered. Slow down before responding.',
};
// ─── Mode broadcast tags ──────────────────────────────────────────────────────
const MODE_BROADCAST = {
  closeness:  { self: 'How I connect',  other: 'How they connect' },
  friendship: { self: 'How I hang',     other: 'How they hang' },
  build:      { self: 'How I build',    other: 'How they build' },
};

// ─── Photo Fan with lightbox ──────────────────────────────────────────────────
function PhotoFan({ photos = [], color, side = 'left', label }) {
  const [lightbox, setLightbox] = useState(null);

  if (!photos.length) return (
    <div className="flex flex-col gap-1">
      <div className="w-14 h-14 rounded-xl border-2 border-dashed flex items-center justify-center opacity-25"
        style={{ borderColor: color + '50' }}>
        <span className="text-xl opacity-50" style={{ color }}>○</span>
      </div>
    </div>
  );

  const rots = side === 'left' ? [-8, -2, 4] : [8, 2, -4];
  const txs  = side === 'left' ? [-6, -2, 2] : [6, 2, -2];

  return (
    <>
      <div className="relative" style={{ width: 56, height: 56 }}>
        {photos.slice(0, 3).map((photo, i) => (
          <button key={i} className="absolute inset-0 focus:outline-none"
            style={{ transform: `rotate(${rots[i]}deg) translateX(${txs[i]}px)`, zIndex: i + 1, transition: `all 0.5s ease ${i * 0.1}s` }}
            onClick={() => setLightbox(photo)}>
            <img src={photo} alt="" className="w-14 h-14 rounded-xl object-cover shadow-sm hover:scale-105 transition-transform"
              style={{ border: `2px solid ${color}50` }} />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain"
            style={{ maxHeight: '85vh', maxWidth: '85vw' }}
            onClick={e => e.stopPropagation()} />
          <button onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors text-xl">
            ×
          </button>
        </div>
      )}
    </>
  );
}

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const getSign = (planets, name) => { const p = planets?.find(x => x.name === name); return p !== undefined ? (SIGN_NAMES[p.sign] || '') : ''; };

// ─── Person Profile (hero) ────────────────────────────────────────────────────
function PersonProfile({ name, picture, planets, lagna, birthDisplay, currentCity, color, align = 'left' }) {
  const isRight = align === 'right';
  const sunSign  = getSign(planets, 'Sun');
  const moonSign = getSign(planets, 'Moon');
  const birthCity = birthDisplay?.city || '';
  const birthDate = birthDisplay?.date || '';
  const birthTime = birthDisplay?.time || '';

  const zodiacCols = [
    sunSign  && { val: sunSign,   label: 'Sun' },
    moonSign && { val: moonSign,  label: 'Moon' },
    currentCity && { val: currentCity, label: 'Lives in' },
  ].filter(Boolean);

  return (
    <div className={`flex flex-col gap-3 ${isRight ? 'items-end text-right' : 'items-start'}`}>
      {/* Avatar row — always left-to-right, just flip alignment */}
      <div className={`flex items-center gap-3 ${isRight ? 'flex-row-reverse' : ''}`}>
        <div className="flex-shrink-0 w-[52px] h-[64px] rounded-[14px] overflow-hidden"
          style={{ background: color + '18', border: `1.5px solid ${color}30` }}>
          {picture
            ? <img src={picture} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-lg font-light" style={{ color: color + '80' }}>
                {name?.charAt(0)}
              </div>}
        </div>
        <div className={isRight ? 'text-right' : ''}>
          <h2 className="text-xl font-light text-[#2D2A26] leading-none"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            {name}
          </h2>
        </div>
      </div>

      {/* Zodiac row */}
      {zodiacCols.length > 0 && (
        <div className={`flex gap-5 flex-wrap ${isRight ? 'justify-end' : ''}`}>
          {zodiacCols.map(col => (
            <div key={col.label} className={isRight ? 'text-right' : ''}>
              <p className="text-sm text-[#2D2A26] whitespace-nowrap">{col.val}</p>
              <p className="text-xs text-[#8C8882]">{col.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Birth date · time · Born in city */}
      {(birthDate || birthTime || birthCity) && (
        <div className={`flex flex-wrap gap-2 text-xs font-mono text-[#8C8882] ${isRight ? 'justify-end' : ''}`}>
          {birthDate && <span>{(() => { try { return new Date(birthDate + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return birthDate; } })()}</span>}
          {birthTime && <span>{birthTime}</span>}
          {birthCity && <span>Born in {birthCity}</span>}
        </div>
      )}
    </div>
  );
}

// ─── Signal Strip ─────────────────────────────────────────────────────────────
const MODE_SIGNALS = {
  closeness: [
    { key: 'attraction',            label: 'Pull',      color: '#E40303' },
    { key: 'charge',                label: 'Charge',    color: '#6A00FF' },
    { key: 'resilience',            label: 'Repair',    color: '#E10098' },
    { key: 'stability',             label: 'Ground',    color: '#FFD400' },
    { key: 'friction',              label: 'Gap',       color: '#FF5A00' },
  ],
  friendship: [
    { key: 'stability',             label: 'Rhythm',    color: '#1E7FCB' },
    { key: 'alignment',             label: 'Values',    color: '#2E5BFF' },
    { key: 'structural_similarity', label: 'Pace',      color: '#00C2D1' },
    { key: 'friction',              label: 'Tension',   color: '#FF5A00' },
    { key: 'resilience',            label: 'Loyalty',   color: '#4ADE80' },
  ],
  build: [
    { key: 'alignment',             label: 'Authority', color: '#FFD400' },
    { key: 'structural_similarity', label: 'Structure', color: '#F59E0B' },
    { key: 'stability',             label: 'Execution', color: '#2D9B2D' },
    { key: 'friction',              label: 'Tension',   color: '#FF5A00' },
    { key: 'power_imbalance',       label: 'Balance',   color: '#00C2D1' },
  ],
};

function SignalStrip({ indices, matchType, matchTypeKey, loopType, stressMode, onStressToggle, mode = 'closeness' }) {
  const modeMeta = MODE_META[mode] || MODE_META.closeness;
  const signals = MODE_SIGNALS[mode] || MODE_SIGNALS.closeness;
  const bestMove = (() => {
    const fr = indices?.friction || 0, at = indices?.attraction || 0;
    const st = indices?.stability || 0, re = indices?.resilience || 0;
    if (fr > 60) return 'Name the real issue — don\'t manage around it.';
    if (at > 70 && st < 50) return 'Build shared context — the pull is real, the ground needs work.';
    if (st > 70 && indices?.charge < 40) return 'Add deliberate novelty — the ground is solid, add some spark.';
    if (re > 60) return 'Lean into difficulty — you repair unusually well.';
    return 'Stay consistent — this dynamic rewards showing up.';
  })();

  return (
    <div className="border rounded-2xl p-6 bg-[#FAF8F4] mb-8 transition-all duration-500"
      style={{ borderColor: modeMeta.color + '35' }}>
      <p className="text-xs font-mono uppercase tracking-[0.35em] mb-4 transition-colors duration-300"
        style={{ color: modeMeta.color }}>
        {modeMeta.label} Signal
      </p>
      {/* Mode-specific signal bars */}
      <div className="grid grid-cols-5 gap-4 mb-5">
        {signals.map(b => (
          <div key={b.key}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-[#5C5852]">{b.label}</span>
              <span className="text-sm font-mono font-medium text-[#2D2A26]">{Math.round(indices?.[b.key] || 0)}</span>
            </div>
            <div className="h-0.5 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${indices?.[b.key] || 0}%`, backgroundColor: b.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Badges + best move + stress toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {matchTypeKey && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#EAE5DD] bg-[#F6F3ED]">
              <ArchetypeSymbol type={matchTypeKey} size={11} />
              <span className="text-xs font-mono text-[#5C5852]">{matchType}</span>
            </div>
          )}
          {loopType && (
            <span className="text-xs font-mono text-[#8C8882] px-2.5 py-1 rounded-full bg-[#F6F3ED] border border-[#EAE5DD]">
              Loop: {loopType}
            </span>
          )}
          <div className="border-l border-[#EAE5DD] pl-3 hidden md:block">
            <p className="text-xs font-mono text-[#5C5852] uppercase tracking-wider mb-0.5">If you do one thing</p>
            <p className="text-xs text-[#2D2A26] italic">{bestMove}</p>
          </div>
        </div>
        {/* Stress toggle removed — state control is in dynamic card */}
      </div>
    </div>
  );
}

// ─── Center Card ──────────────────────────────────────────────────────────────
function CenterCard({ label, children, accent = '#2D2A26', dark = false }) {
  if (dark) {
    return (
      <div className="rounded-xl p-5" style={{ background: '#1E1C1A', border: `1px solid ${accent}25` }}>
        {label && <p className="text-xs font-mono uppercase tracking-[0.3em] mb-3" style={{ color: accent + '80' }}>{label}</p>}
        {children}
      </div>
    );
  }
  return (
    <div className="rounded-xl p-5" style={{ background: accent + '06', border: `1px solid ${accent}20` }}>
      {label && <p className="text-xs font-mono uppercase tracking-[0.3em] mb-3" style={{ color: accent }}>{label}</p>}
      {children}
    </div>
  );
}

// ─── Trait List ───────────────────────────────────────────────────────────────
function TraitList({ items = [], color = '#2D2A26' }) {
  return (
    <div className="space-y-2">
      {items.map((t, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: color + '60' }} />
          <p className="text-sm text-[#2D2A26] leading-relaxed">{t}</p>
        </div>
      ))}
    </div>
  );
}

// ─── TriLane section ──────────────────────────────────────────────────────────
function TriLane({ nameA, nameB, colorA = COLOR_A, colorB = COLOR_B, leftContent, centerContent, rightContent }) {
  return (
    <div className="grid md:grid-cols-[1fr_1.3fr_1fr] gap-6 md:gap-8 items-start">
      {/* Left — Person A */}
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.3em] mb-3" style={{ color: colorA + '90' }}>{nameA}</p>
        {leftContent}
      </div>
      {/* Center — The Dynamic */}
      <div>{centerContent}</div>
      {/* Right — Person B */}
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.3em] mb-3 md:text-right" style={{ color: colorB + '90' }}>{nameB}</p>
        {rightContent}
      </div>
    </div>
  );
}

// ─── Visual components for pair sections ─────────────────────────────────────
function Chip({ text, color = '#2D2A26', size = 'sm' }) {
  return (
    <span className={`inline-flex items-center ${size === 'xs' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'} rounded-full leading-snug`}
      style={{ border: `1px solid ${color}30`, backgroundColor: color + '0A', color: '#2D2A26' }}>
      {text}
    </span>
  );
}

function ChipList({ items = [], color, size }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t, i) => <Chip key={i} text={t} color={color} size={size} />)}
    </div>
  );
}

function PersonCard({ name, dominant, traits = [], stabilizes = [], color, align = 'left' }) {
  const isRight = align === 'right';
  const all = [...(stabilizes || []), ...(traits || [])].slice(0, 6);
  return (
    <div className={`space-y-2.5 ${isRight ? 'text-right' : ''}`}>
      {dominant && (
        <p className="text-xs font-mono text-[#8C8882] italic">{dominant}</p>
      )}
      <div className={`flex flex-wrap gap-1.5 ${isRight ? 'justify-end' : ''}`}>
        {all.map((t, i) => <Chip key={i} text={t} color={color} />)}
      </div>
    </div>
  );
}

// ─── PairSection ──────────────────────────────────────────────────────────────
const SECTION_ACCENTS = {
  pure_mechanics: '#2D2A26',
  core_mechanics: '#2D2A26',
  psychological:  COLOR_A,
  attachment:     '#F59E0B',
  power:          '#2D9B2D',
  where_works:    '#2D9B2D',
  biggest_risk:   '#E40303',
  emotional_undercurrent: COLOR_A,
};

function PairSection({ section, index, stateMode = 'baseline', nameA, nameB }) {
  const accent = SECTION_ACCENTS[section.id] || '#2D2A26';

  const body = (() => {
    switch (section.id) {
      case 'pure_mechanics':
        return (
          <div className="space-y-5">
            <TriLane
              nameA={nameA} nameB={nameB}
              leftContent={
                <PersonCard dominant={section.person_a?.dominant}
                  stabilizes={section.person_a?.stabilizes} color={COLOR_A} align="left" />
              }
              centerContent={
                section.difference_note ? (
                  <CenterCard label="The gap">
                    <p className="text-sm text-[#2D2A26] leading-relaxed italic">{section.difference_note}</p>
                  </CenterCard>
                ) : null
              }
              rightContent={
                <PersonCard dominant={section.person_b?.dominant}
                  stabilizes={section.person_b?.stabilizes} color={COLOR_B} align="right" />
              }
            />
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'core_mechanics':
        return (
          <div className="space-y-5">
            <TriLane
              nameA={nameA} nameB={nameB}
              leftContent={<ChipList items={section.person_a?.traits} color={COLOR_A} />}
              centerContent={
                section.dynamic ? (
                  <CenterCard label={section.dynamic.headline} dark>
                    <div className="space-y-2.5">
                      <div className="flex gap-2 items-start">
                        <span className="text-xs font-mono text-[#FAF8F4]/40 flex-shrink-0 mt-0.5">{nameA}</span>
                        <p className="text-xs text-[#FAF8F4]/75 leading-relaxed">{section.dynamic.a_wants}</p>
                      </div>
                      <div className="flex gap-2 items-start">
                        <span className="text-xs font-mono text-[#FAF8F4]/40 flex-shrink-0 mt-0.5">{nameB}</span>
                        <p className="text-xs text-[#FAF8F4]/75 leading-relaxed">{section.dynamic.b_wants}</p>
                      </div>
                      <p className="text-xs text-[#FAF8F4]/40 italic border-t border-[#FAF8F4]/10 pt-2">{section.dynamic.consequence}</p>
                    </div>
                  </CenterCard>
                ) : null
              }
              rightContent={<ChipList items={section.person_b?.traits} color={COLOR_B} />}
            />
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'psychological':
        return (
          <div className="space-y-5">
            <TriLane
              nameA={nameA} nameB={nameB}
              leftContent={
                <div className="space-y-2">
                  <p className="text-xs font-mono text-[#8C8882] leading-relaxed">{section.a_perceives_b?.label}</p>
                  <ChipList items={section.a_perceives_b?.items} color={stateMode === 'conflict' ? '#FF5A00' : stateMode === 'activated' ? '#8B5CF6' : COLOR_A} />
                </div>
              }
              centerContent={
                section.note ? (
                  <CenterCard label="The read" accent={accent}>
                    <p className="text-sm text-[#2D2A26] leading-relaxed">{section.note}</p>
                  </CenterCard>
                ) : null
              }
              rightContent={
                <div className="space-y-2 md:text-right">
                  <p className="text-xs font-mono text-[#8C8882] leading-relaxed">{section.b_perceives_a?.label}</p>
                  <div className="flex flex-wrap gap-1.5 md:justify-end">
                    {section.b_perceives_a?.items?.map((t, i) => <Chip key={i} text={t} color={stateMode === 'conflict' ? '#FF8C00' : stateMode === 'activated' ? '#F59E0B' : COLOR_B} />)}
                  </div>
                </div>
              }
            />
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'attachment':
        return (
          <div className="space-y-5">
            {section.headline && <p className="text-base font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{section.headline}</p>}
            <TriLane nameA={nameA} nameB={nameB}
              leftContent={<div className="space-y-2"><span className="inline-block text-xs font-mono px-2.5 py-1 rounded-full border border-[#EAE5DD] text-[#5C5852]">{section.person_a?.style}</span><ChipList items={section.person_a?.traits} color={COLOR_A} /></div>}
              centerContent={(section.friction||section.direction)?<CenterCard label="The pattern" accent={accent}>{section.friction&&<p className="text-sm text-[#2D2A26] mb-1.5">{section.friction}</p>}{section.direction&&<p className="text-sm text-[#5C5852] italic">{section.direction}</p>}</CenterCard>:null}
              rightContent={<div className="space-y-2 md:text-right"><span className="inline-block text-xs font-mono px-2.5 py-1 rounded-full border border-[#EAE5DD] text-[#5C5852]">{section.person_b?.style}</span><div className="flex flex-wrap gap-1.5 md:justify-end">{section.person_b?.traits?.map((t,i)=><Chip key={i} text={t} color={COLOR_B}/>)}</div></div>}
            />
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'power':
        return (
          <div className="space-y-5">
            {section.setup && <p className="text-base font-medium text-[#2D2A26]">{section.setup}</p>}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl p-5 border border-[#2D9B2D]/25 bg-[#2D9B2D]/[0.03]">
                <div className="flex items-center gap-2 mb-3"><span className="w-2 h-2 rounded-full bg-[#2D9B2D]"/><p className="text-xs font-mono uppercase tracking-wider text-[#2D9B2D]">Works when</p></div>
                <p className="text-sm text-[#2D2A26]">{section.works_when}</p>
              </div>
              <div className="rounded-2xl p-5 border border-[#E40303]/15 bg-[#E40303]/[0.03]">
                <div className="flex items-center gap-2 mb-3"><span className="w-2 h-2 rounded-full bg-[#E40303]"/><p className="text-xs font-mono uppercase tracking-wider text-[#E40303]">Breaks when</p></div>
                <p className="text-sm text-[#2D2A26]">{section.breaks_when}</p>
              </div>
            </div>
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'where_works':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {section.items?.map((item, i) => (
                <div key={i} className="flex items-start gap-2 bg-[#F6F3ED] border border-[#EAE5DD] rounded-xl px-3 py-2 flex-1 min-w-[180px]">
                  <span className="text-xs font-mono text-[#2D9B2D] flex-shrink-0 mt-0.5">{String(i+1).padStart(2,'0')}</span>
                  <p className="text-sm text-[#2D2A26] leading-snug">{item}</p>
                </div>
              ))}
            </div>
            {section.condition && <blockquote className="border-l-2 pl-4 border-[#2D9B2D]/40"><p className="text-sm text-[#5C5852] italic">{section.condition}</p></blockquote>}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'biggest_risk':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {section.risks?.map((risk, i) => (
                <div key={i} className="flex items-start gap-2 bg-[#E40303]/[0.04] border border-[#E40303]/15 rounded-xl px-3 py-2 flex-1 min-w-[180px]">
                  <span className="w-1 h-1 rounded-full bg-[#E40303]/50 mt-1.5 flex-shrink-0"/>
                  <p className="text-sm text-[#2D2A26] leading-snug">{risk}</p>
                </div>
              ))}
            </div>
            {section.core_risk && section.core_risk !== section.risks?.[0] && (
              <blockquote className="border-l-2 pl-4 border-[#E40303]/30"><p className="text-sm text-[#2D2A26] italic">{section.core_risk}</p></blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'emotional_undercurrent':
        return (
          <div className="space-y-4">
            <div className="bg-[#1E1C1A] rounded-2xl px-8 py-10 -mx-1">
              <p className="text-xs font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-5">Emotional Undercurrent</p>
              <p className="text-xl md:text-2xl font-light text-[#FAF8F4] leading-relaxed"
                style={{ fontFamily: "'Playfair Display', serif" }}>{section.text}</p>
              {section.loop_undercurrent && section.loop_undercurrent !== section.text && (
                <p className="text-sm text-[#FAF8F4]/35 italic mt-5 pt-5 border-t border-[#FAF8F4]/10 leading-relaxed">
                  {section.loop_undercurrent}
                </p>
              )}
            </div>
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'one_line_truth': return null;
      default: return null;
    }
  })();

  if (!body || section.id === 'one_line_truth') return null;

  return (
    <div className="py-8 border-t border-[#EAE5DD]"
      style={{ animationDelay: `${index * 40}ms` }}>
      {/* Section header */}
      <div className="flex items-center gap-4 mb-7">
        <span className="text-sm font-mono font-bold text-[#8C8882] flex-shrink-0">{String(index + 1).padStart(2, '0')}</span>
        <h3 className="text-2xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>
          {section.title}
        </h3>
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: accent + '80' }} />
      </div>
      {body}
    </div>
  );
}

// ─── Match Mode Profiles ───────────────────────────────────────────────────────
const MODE_META = {
  closeness:  { label: 'Intimacy',  Icon: Heart,  color: '#E40303', pillarKey: 'intimacy_index',      desc: 'How each person bonds intimately' },
  friendship: { label: 'Friendship', Icon: Users,  color: '#1E7FCB', pillarKey: 'friendship_index',    desc: 'How each person shows up as a friend' },
  build:      { label: 'Collab',    Icon: Layers, color: '#2D9B2D', pillarKey: 'collaboration_index', desc: 'How each person works and creates' },
};

const MODE_FIELD_LABELS = {
  closeness:  { attachment_note: 'Attachment', intimacy_pace: 'Pace', emotional_needs: 'Needs' },
  friendship: { social_battery: 'Battery', hang_frequency: 'Hang freq', texting_rhythm: 'Texts', humor_tone: 'Humor', group_preference: 'Group' },
  build:      { leadership_style: 'Leads as', structure_preference: 'Structure', collaboration_type: 'Collaborates', decision_speed: 'Decides', feedback_style: 'Feedback' },
};

// ─── Signal bar descriptions for hover tooltips ───────────────────────────────
const SIGNAL_DESCRIPTIONS = {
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
const VEDIC_TOOLTIP = {
  closeness: {
    title: 'Planetary forces calculation for Intimacy',
    what: 'Measures emotional bonding capacity, depth of connection, and relational warmth. How much two systems naturally attune to each other at close range.',
    planets: 'Venus (bonding & attraction) · Moon (emotional attunement) · Mars (activation & desire)',
    reads: 'High = natural depth and pull. Low = surface-level connection. Gap between two = pacing mismatch in how quickly each opens.',
  },
  friendship: {
    title: 'Planetary forces calculation for Friendship',
    what: 'Measures social harmony, shared values alignment, and ease of platonic connection. How naturally two people move through the same social field.',
    planets: 'Jupiter (shared meaning & expansion) · Mercury (communication resonance) · Sun (directional alignment)',
    reads: 'High = frictionless social rhythm. Low = different social pacing. Gap = requires calibration, not incompatibility.',
  },
  build: {
    title: 'Planetary forces calculation for Collab',
    what: 'Measures structural alignment, execution compatibility, and shared work orientation. How well two systems build toward something together.',
    planets: 'Saturn (structure & discipline) · Mercury (precision & clarity) · Mars (execution drive & pace)',
    reads: 'High = strong co-creation potential. Low = different working styles. Gap = authority friction or pace mismatch.',
  },
};

// ─── Scrollable photo strip — one at a time, large, snap scroll ───────────────
function ScrollablePhotos({ photos = [], color, align = 'left' }) {
  const [lightbox, setLightbox] = useState(null);
  if (!photos.length) return null;

  return (
    <>
      <div className="w-full rounded-xl overflow-hidden" style={{ border: `1.5px solid ${color}35` }}>
        {/* Snap scroll container — one photo at a time */}
        <div className="flex overflow-x-auto snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {photos.map((photo, i) => (
            <button key={i} onClick={() => setLightbox(photo)}
              className="flex-shrink-0 w-full snap-start focus:outline-none">
              <img src={photo} alt=""
                className="w-full object-cover"
                style={{ height: 300, display: 'block' }} />
            </button>
          ))}
        </div>
        {/* Dot indicators */}
        {photos.length > 1 && (
          <div className="flex gap-1.5 justify-center py-2" style={{ backgroundColor: color + '08' }}>
            {photos.map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color + '60' }} />
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" className="rounded-2xl shadow-2xl object-contain max-h-[85vh] max-w-[85vw]"
            onClick={e => e.stopPropagation()} />
          <button onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 text-xl">×</button>
        </div>
      )}
    </>
  );
}

function ModeProfilePanel({ name, picture, modeData, pillarScore, color, align = 'left', modeColor, isMe, modeTab = 'closeness' }) {
  const m = modeData || {};
  const fields = Object.entries(MODE_FIELD_LABELS[m.mode_type || 'friendship'] || {});
  const filledFields = fields.filter(([k]) => m[k]);
  const isRight = align === 'right';
  const tip = VEDIC_TOOLTIP[m.mode_type] || VEDIC_TOOLTIP.friendship;
  const broadcast = MODE_BROADCAST[modeTab] || {};
  const broadcastLabel = isMe ? broadcast.self : broadcast.other;
  const modePhotos = m.photos || [];

  return (
    <div className={`flex flex-col gap-3 justify-between ${isRight ? 'items-end text-right' : 'items-start'}`}>

      {/* Broadcast tag */}
      {broadcastLabel && (
        <p className="text-xs font-mono uppercase tracking-[0.25em] whitespace-nowrap" style={{ color: modeColor + '90' }}>
          {broadcastLabel}
        </p>
      )}

      {/* Scrollable photo strip — replaces fan, fills empty space beside dynamic card */}
      {modePhotos.length > 0 && (
        <ScrollablePhotos photos={modePhotos} color={color} align={isRight ? 'right' : 'left'} />
      )}

      {/* Vedic score + hover tooltip — label text only is hoverable */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-1">
          {/* Only the label text triggers the tooltip */}
          <div className="relative group inline-block cursor-help">
            <span className="text-xs font-mono text-[#8C8882] uppercase border-b border-dotted border-[#8C8882]/50">
              {tip.title.replace('Planetary forces calculation for ', '')} · Planetary forces
            </span>
            {/* Tooltip */}
            <div className={`absolute bottom-full mb-2 z-50 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-2xl px-4 py-4
              opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 shadow-2xl
              ${isRight ? 'right-0' : 'left-0'}`}>
              <p className="text-xs font-mono uppercase tracking-[0.3em] mb-2" style={{ color: modeColor }}>{tip.title}</p>
              <p className="text-xs text-[#FAF8F4]/75 leading-relaxed mb-3">{tip.what}</p>
              <div className="border-t border-[#FAF8F4]/10 pt-3 mb-2">
                <p className="text-xs font-mono uppercase tracking-wider text-[#FAF8F4]/40 mb-1">Computed from</p>
                <p className="text-xs text-[#FAF8F4]/65 leading-relaxed">{tip.planets}</p>
              </div>
              <div className="border-t border-[#FAF8F4]/10 pt-3">
                <p className="text-xs font-mono uppercase tracking-wider text-[#FAF8F4]/40 mb-1">How to read it</p>
                <p className="text-xs text-[#FAF8F4]/65 leading-relaxed italic">{tip.reads}</p>
              </div>
            </div>
          </div>
          <span className="text-sm font-mono" style={{ color }}>{Math.round(pillarScore || 0)}</span>
        </div>
        <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pillarScore || 0}%`, backgroundColor: color }} />
        </div>
      </div>

      {/* Mode description or structured placeholder */}
      {m.description ? (
        <p className="text-sm text-[#2D2A26] leading-relaxed">{m.description}</p>
      ) : isMe ? (
        <div className="w-full border-2 border-dashed rounded-xl p-4 text-center transition-all"
          style={{ borderColor: modeColor + '40', background: modeColor + '05' }}>
          <p className="text-xs font-medium text-[#2D2A26] mb-1">Your {m.mode_type} profile is empty</p>
          <p className="text-xs text-[#8C8882] mb-3 leading-relaxed">Adding it changes what they see.</p>
          <a href="/dashboard" className="text-xs font-mono underline" style={{ color: modeColor }}>Complete this profile →</a>
        </div>
      ) : (
        <p className="text-sm text-[#8C8882] italic">
          {name?.split(' ')[0]}'s {m.mode_type} profile not yet filled.
        </p>
      )}

      {/* Mode field chips */}
      {filledFields.length > 0 && (
        <div className={`flex flex-wrap gap-1.5 ${isRight ? 'justify-end' : ''}`}>
          {filledFields.map(([k, label]) => (
            <span key={k} className="text-xs font-mono px-2 py-0.5 rounded-full border border-[#EAE5DD] text-[#5C5852]">
              {label}: <span style={{ color }}>{m[k]}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MatchModeProfiles({ myModes, theirModes, nameA, nameB, pictureA, pictureB,
  myPillars, theirPillars, modeTab, setModeTab, myDominant, theirDominant, pairReading }) {

  const meta = MODE_META[modeTab];
  const myModeData = { ...(myModes?.modes?.[modeTab] || {}), mode_type: modeTab };
  const theirModeData = { ...(theirModes?.modes?.[modeTab] || {}), mode_type: modeTab };
  const myScore = myPillars?.[meta.pillarKey] || 0;
  const theirScore = theirPillars?.[meta.pillarKey] || 0;

  // Dual perception from psychological section
  const psychSection = pairReading?.sections?.find(s => s.id === 'psychological');
  const MODE_PERCEPTION_FRAME = {
    closeness:  { aLabel: `How ${nameA} experiences ${nameB} intimately`, bLabel: `How ${nameB} experiences ${nameA} intimately` },
    friendship: { aLabel: `How ${nameA} reads ${nameB} as a friend`,     bLabel: `How ${nameB} reads ${nameA} as a friend` },
    build:      { aLabel: `How ${nameA} experiences ${nameB} at work`,   bLabel: `How ${nameB} experiences ${nameA} at work` },
  };
  const frame = MODE_PERCEPTION_FRAME[modeTab];

  return (
    <section className="border-b border-[#EAE5DD] py-8 transition-all duration-500"
      style={{ background: `radial-gradient(ellipse at 50% -20%, ${meta.color}08 0%, transparent 65%)` }}>

      {/* Mode profiles — same grid as hero so panels sit under the person names */}
      <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-10 items-start mb-6">
        <ModeProfilePanel
          name={nameA}
          modeData={myModeData} pillarScore={myScore}
          color={COLOR_A} align="left" modeColor={meta.color} isMe={true} modeTab={modeTab}
        />
        <div />{/* center spacer — aligns with hero geometry column */}
        <ModeProfilePanel
          name={nameB}
          modeData={theirModeData} pillarScore={theirScore}
          color={COLOR_B} align="right" modeColor={meta.color} isMe={false} modeTab={modeTab}
        />
      </div>

      {/* Mode label (passive, not interactive — toggle is above) */}
      <div className="flex justify-center py-4 border-t border-b border-[#EAE5DD] mb-6">
        <p className="text-xs font-mono text-[#8C8882]">{meta.desc}</p>
      </div>

      {/* Dual Perception — how each person experiences the other in this mode */}
      {psychSection && (
        <div className="border border-[#EAE5DD] rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-3 border-b border-[#EAE5DD]"
            style={{ background: meta.color + '08' }}>
            <p className="text-xs font-mono uppercase tracking-[0.3em]" style={{ color: meta.color }}>
              Dual Perception — how each sees the other
            </p>
          </div>
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DD]">
            {[
              { label: frame.aLabel, data: psychSection.a_perceives_b },
              { label: frame.bLabel, data: psychSection.b_perceives_a },
            ].map((side, i) => (
              <div key={i} className="p-5">
                <p className="text-xs font-mono text-[#8C8882] leading-relaxed mb-3">{side.label}</p>
                <div className="space-y-1.5">
                  {side.data?.items?.slice(0, 3).map((item, j) => (
                    <div key={j} className="flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0"
                        style={{ backgroundColor: meta.color + '80' }} />
                      <p className="text-sm text-[#5C5852] leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </section>
  );
}


// ─── Synastry Sigil Section ───────────────────────────────────────────────────
const SIGIL_STYLES = [
  { key: 'cosmic',    label: 'Cosmic' },
  { key: 'editorial', label: 'Editorial' },
  { key: 'neon',      label: 'Neon' },
  { key: 'minimal',   label: 'Minimal' },
  { key: 'cinematic', label: 'Cinematic' },
];

function SynastrySigilSection({ sigil, loading, onGenerate, nameA, nameB, matchType }) {
  const [selectedStyle, setSelectedStyle] = useState('cosmic');
  const [showFull, setShowFull] = useState(false);

  return (
    <div className="border-b border-[#EAE5DD] py-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-1">Synastry Sigil</p>
          <p className="text-xs text-[#8C8882]">AI-generated visual signature for this pairing</p>
        </div>
        {sigil && (
          <button onClick={() => setShowFull(true)}
            className="text-xs font-mono text-[#8C8882] hover:text-[#2D2A26] transition-colors">
            View full →
          </button>
        )}
      </div>

      {sigil?.image_base64 ? (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-[#EAE5DD] cursor-pointer"
            onClick={() => setShowFull(true)}>
            <img src={`data:image/png;base64,${sigil.image_base64}`} alt={`${nameA} × ${nameB} synastry sigil`}
              className="w-full object-cover" style={{ maxHeight: 320 }} />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              <div className="bg-black/60 backdrop-blur-sm rounded-xl px-3 py-1.5">
                <p className="text-xs font-medium text-white">{nameA} × {nameB}</p>
                <p className="text-[10px] text-white/60 font-mono">{matchType} · {sigil.style}</p>
              </div>
              {sigil.cached && <span className="text-[9px] font-mono text-white/40 bg-black/40 px-2 py-1 rounded-lg">cached</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {SIGIL_STYLES.map(s => (
              <button key={s.key} onClick={() => setSelectedStyle(s.key)}
                className={`px-3 py-1 rounded-full text-xs transition-all border ${selectedStyle === s.key ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
                {s.label}
              </button>
            ))}
            <button onClick={() => onGenerate(selectedStyle, true)} disabled={loading}
              className="ml-auto text-xs font-medium text-[#5C5852] hover:text-[#2D2A26] border border-[#EAE5DD] px-3 py-1 rounded-full hover:border-[#2D2A26]/30">
              {loading ? 'Generating…' : 'Regenerate'}
            </button>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-[#EAE5DD] rounded-2xl p-6 text-center">
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {SIGIL_STYLES.map(s => (
              <button key={s.key} onClick={() => setSelectedStyle(s.key)}
                className={`px-3 py-1 rounded-full text-xs transition-all border ${selectedStyle === s.key ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30'}`}>
                {s.label}
              </button>
            ))}
          </div>
          <button onClick={() => onGenerate(selectedStyle)} disabled={loading}
            className="px-6 py-3 rounded-2xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium hover:bg-[#2D2A26]/90 transition-colors disabled:opacity-50 flex items-center gap-2 mx-auto">
            {loading ? <><div className="w-4 h-4 border-2 border-[#FAF8F4] border-t-transparent rounded-full animate-spin" />Generating…</> : <>Generate Sigil</>}
          </button>
          <p className="text-xs text-[#8C8882] mt-2">~15 seconds · cached after first generation</p>
        </div>
      )}

      {showFull && sigil?.image_base64 && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-6 backdrop-blur-sm"
          onClick={() => setShowFull(false)}>
          <img src={`data:image/png;base64,${sigil.image_base64}`} alt="Synastry Sigil"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()} />
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
            <p className="text-white/80 text-sm font-medium mb-1">{nameA} × {nameB}</p>
            <p className="text-white/40 text-xs font-mono">{matchType} · {sigil.style} · tap outside to close</p>
          </div>
        </div>
      )}
    </div>
  );
}


// ─── Vedic Synastry Section (Match Detail) ───────────────────────────────────
function VedicSynastrySectionMD({ section, index, nameA, nameB }) {
  const [open, setOpen] = useState(index < 3);

  const renderBody = () => {
    // Karmic sentence / contrast / closing
    if (section.sentence) return (
      <div className="bg-[#2D2A26] rounded-2xl px-8 py-8">
        <p className="text-xl font-light text-[#FAF8F4] leading-relaxed whitespace-pre-line"
          style={{ fontFamily: "'Playfair Display', serif" }}>{section.sentence}</p>
      </div>
    );
    if (section.lines) return (
      <div className="space-y-2">
        {section.lines.filter(Boolean).map((line, i) => (
          <p key={i} className="text-sm text-[#2D2A26] leading-relaxed italic">{line}</p>
        ))}
      </div>
    );

    return (
      <div className="space-y-5">
        {/* Two-person columns if person data exists */}
        {(section.person_a_solar || section.person_a_planet || section.person_a) && (
          <div className="grid md:grid-cols-2 gap-6">
            {[section.person_a_solar || section.person_a_planet || section.person_a,
              section.person_b_solar || section.person_b_planet || section.person_b].map((p, i) => p && (
              <div key={i}>
                <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] mb-2">{p.name || (i === 0 ? nameA : nameB)}</p>
                {p.carries && <div className="flex flex-wrap gap-1.5">{p.carries.map((t,j)=><span key={j} className="text-xs px-2.5 py-1 rounded-full bg-[#F6F3ED] border border-[#EAE5DD] text-[#2D2A26]">{t}</span>)}</div>}
                {p.brings && <div className="flex flex-wrap gap-1.5">{p.brings.map((t,j)=><span key={j} className="text-xs px-2.5 py-1 rounded-full bg-[#F6F3ED] border border-[#EAE5DD] text-[#2D2A26]">{t}</span>)}</div>}
                {p.becomes && <div className="flex flex-wrap gap-1.5">{p.becomes.map((t,j)=><span key={j} className="text-xs px-2.5 py-1 rounded-full border border-[#2D9B2D]/30 text-[#2D9B2D] bg-[#2D9B2D]/5">{t}</span>)}</div>}
                {p.sign && <p className="text-sm text-[#2D2A26] mt-1">Sun: <strong>{p.sign}</strong></p>}
                {p.tone && <p className="text-xs text-[#8C8882] mt-1">{p.tone}</p>}
                {p.dominant && <p className="text-xs text-[#8C8882] mt-1">Dominant: {p.dominant}</p>}
                {p.style && <p className="text-xs text-[#8C8882] italic mt-1">{p.style}</p>}
                {p.response && <p className="text-xs text-[#5C5852] mt-1">{p.response}</p>}
              </div>
            ))}
          </div>
        )}
        {/* Text content */}
        {section.opening && <p className="text-sm font-medium text-[#2D2A26] whitespace-pre-line">{section.opening}</p>}
        {section.description && <p className="text-sm text-[#5C5852] leading-relaxed whitespace-pre-line">{section.description}</p>}
        {section.dynamic_aligned && <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4"><p className="text-xs font-mono uppercase tracking-wider text-[#2D9B2D] mb-2">When aligned</p><p className="text-sm text-[#2D2A26] whitespace-pre-line">{section.dynamic_aligned}</p></div>}
        {section.dynamic_misaligned && <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4"><p className="text-xs font-mono uppercase tracking-wider text-[#E40303] mb-2">When misaligned</p><p className="text-sm text-[#2D2A26] whitespace-pre-line">{section.dynamic_misaligned}</p></div>}
        {section.gift && <div className="flex items-start gap-3"><span className="w-1 h-1 rounded-full bg-[#2D9B2D] mt-2 flex-shrink-0"/><div><p className="text-xs font-mono text-[#2D9B2D] uppercase tracking-wider mb-1">Gift</p><p className="text-sm text-[#2D2A26]">{section.gift}</p></div></div>}
        {section.risk && <div className="flex items-start gap-3"><span className="w-1 h-1 rounded-full bg-[#E40303] mt-2 flex-shrink-0"/><div><p className="text-xs font-mono text-[#E40303] uppercase tracking-wider mb-1">Risk</p><p className="text-sm text-[#2D2A26]">{section.risk}</p></div></div>}
        {section.synthesis && <p className="text-sm text-[#5C5852] italic border-l-2 border-[#EAE5DD] pl-4 whitespace-pre-line">{section.synthesis}</p>}
        {section.loop && <div className="bg-[#2D2A26] rounded-xl p-4"><p className="text-sm text-[#FAF8F4]/75 whitespace-pre-line">{section.loop}</p></div>}
        {section.metaphor && <p className="text-sm italic text-[#2D2A26] whitespace-pre-line">{section.metaphor}</p>}
        {section.condition && <p className="text-sm text-[#5C5852] italic whitespace-pre-line border-l-2 border-[#EAE5DD] pl-4">{section.condition}</p>}
        {section.core_risk && <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4"><p className="text-sm text-[#2D2A26] whitespace-pre-line">{section.core_risk}</p></div>}
        {section.warning && <p className="text-sm text-[#5C5852] whitespace-pre-line leading-relaxed">{section.warning}</p>}
        {section.together && <p className="text-sm text-[#2D2A26] whitespace-pre-line">{section.together}</p>}
        {section.works_best_when && <><p className="text-xs font-mono uppercase tracking-wider text-[#2D9B2D] mb-2 mt-3">Works best when</p>{section.works_best_when.map((t,i)=><p key={i} className="text-sm text-[#5C5852] mb-1">· {t}</p>)}</>}
        {section.fails_when && <><p className="text-xs font-mono uppercase tracking-wider text-[#E40303] mb-2 mt-3">Fails when</p>{section.fails_when.map((t,i)=><p key={i} className="text-sm text-[#5C5852] mb-1">· {t}</p>)}</>}
      </div>
    );
  };

  return (
    <div className="border-t border-[#EAE5DD]">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group focus:outline-none">
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono font-bold text-[#8C8882] flex-shrink-0">{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-2xl font-light text-[#2D2A26] group-hover:translate-x-1 transition-transform"
            style={{ fontFamily: "'Playfair Display', serif" }}>{section.title}</h3>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5} /> : <ChevronDown className="w-4 h-4 text-[#C0B8B0]" strokeWidth={1.5} />}
      </button>
      {open && <div className="pb-8 -mt-1 animate-fade-in">{renderBody()}</div>}
    </div>
  );
}

// ─── Main MatchDetail ─────────────────────────────────────────────────────────
export default function MatchDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, lang, tRaw } = useI18n();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reading');
  const [stateMode, setStateMode] = useState('baseline');
  const [jyotishSynastry, setJyotishSynastry] = useState(null);
  const [sigil, setSigil] = useState(null);   // { image_base64, style, cached }
  const [sigilLoading, setSigilLoading] = useState(false); // baseline | activated | conflict
  const [myModes, setMyModes] = useState(null);
  const [theirModes, setTheirModes] = useState(null);
  const [modeTab, setModeTab] = useState('closeness');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getCompatibility(userId, lang),
      api.getProfileModes().catch(() => null),
      api.getTargetModes(userId).catch(() => null),
      api.getJyotishSynastry(userId).catch(() => null),
    ]).then(([compat, my, their, jyotish]) => {
      setData(compat);
      setMyModes(my);
      setTheirModes(their);
      if (jyotish && jyotish.type) setJyotishSynastry(jyotish);
    }).catch(e => {
      if (e.status === 403) toast.error('Connect first to see this dynamic');
      else toast.error('Failed to load');
      navigate('/discover');
    }).finally(() => setLoading(false));
  }, [userId, lang, navigate]);

  const handleGenerateSigil = async (style = 'cosmic', forceRegen = false) => {
    setSigilLoading(true);
    try {
      const result = await api.generateSynastrySignil(userId, modeTab, style, forceRegen);
      setSigil(result);
    } catch (e) { toast.error('Generation failed. Try again.'); }
    finally { setSigilLoading(false); }
  };

  // Auto-generate sigil when data is ready
  useEffect(() => {
    if (data && userId && !sigil && !sigilLoading) {
      handleGenerateSigil('cosmic', false);
    }
  }, [data, userId]); // eslint-disable-line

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
  const oneLine = pairReading?.sections?.find(s => s.id === 'one_line_truth')?.text || matchInfo.tagline || '';

  // Extract dominant planets from section data
  const pureMech = pairReading?.sections?.find(s => s.id === 'pure_mechanics');
  const myDominant = pureMech?.person_a?.dominant || '';
  const theirDominant = pureMech?.person_b?.dominant || '';

  // Loop type from deeper patterns (it's an object {type, display, ...})
  const loopTypeObj = data.deeper_patterns?.loop_type || {};
  const loopType = loopTypeObj.display || (loopTypeObj.type || '').replace(/_/g, ' ');

  const handleGenerateSigil = async (style = 'cosmic', forceRegen = false) => {
    setSigilLoading(true);
    try {
      const result = await api.generateSynastrySignil(userId, modeTab, style, forceRegen);
      setSigil(result);
    } catch (e) { toast.error('Generation failed. Try again.'); }
    finally { setSigilLoading(false); }
  };

  // Auto-generate sigil when page loads
  useEffect(() => {
    if (data && userId && !sigil && !sigilLoading) {
      handleGenerateSigil('cosmic', false);
    }
  }, [data, userId]); // eslint-disable-line

  // Which name is A vs B
  const nameA = user?.display_name?.split(' ')[0] || 'You';
  const nameB = tu.display_name?.split(' ')[0] || 'Them';

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="max-w-[1100px] mx-auto px-6 lg:px-10">

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors py-6"
          data-testid="match-back-btn">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> {t('match_detail.back')}
        </button>

        {/* ── HERO: The Meet ── */}
        <section className="pb-10" data-testid="match-hero">

          {/* ROW 1: Person profiles + center score/toggle */}
          <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-10 items-start mb-6">
            <PersonProfile
              name={user?.display_name} picture={user?.picture}
              planets={data.my_chart?.planets} lagna={data.my_chart?.lagna_sign}
              birthDisplay={myModes?.birth_display} currentCity={myModes?.city}
              color={COLOR_A} align="left"
            />
            {/* Center: score comparison + mode desc + toggle */}
            <div className="flex flex-col items-center text-center">
              {(() => {
                const meta = MODE_META[modeTab];
                const myScore = data.my_pillars?.[meta.pillarKey] || 0;
                const theirScore = data.target_pillars?.[meta.pillarKey] || 0;
                return (
                  <div className="flex items-center justify-center gap-5 mb-3">
                    <div className="flex items-center gap-1.5 group relative cursor-help">
                      <span className="text-xs font-mono text-[#8C8882]">{nameA}</span>
                      <span className="text-3xl font-mono" style={{ color: COLOR_A }}>{Math.round(myScore)}</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-xs font-mono uppercase tracking-wider mb-1" style={{ color: COLOR_A }}>{nameA}</p>
                        <p className="text-xs text-[#FAF8F4]/70">{meta.label} score derived from {meta.label === 'Intimacy' ? 'Venus, Moon & Mars' : meta.label === 'Friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                      </div>
                    </div>
                    <div className="text-center group relative cursor-help">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] border-b border-dotted border-[#8C8882]/40">{meta.label} gap</p>
                      <p className="text-lg font-mono text-[#2D2A26]">{Math.abs(Math.round(myScore - theirScore))}</p>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-xs font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{meta.label} Gap</p>
                        <p className="text-xs text-[#FAF8F4]/70 leading-relaxed">Difference between both scores. Under 10 = closely matched. Over 25 = different {meta.label.toLowerCase()} pacing.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 group relative cursor-help">
                      <span className="text-3xl font-mono" style={{ color: COLOR_B }}>{Math.round(theirScore)}</span>
                      <span className="text-xs font-mono text-[#8C8882]">{nameB}</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-xs font-mono uppercase tracking-wider mb-1" style={{ color: COLOR_B }}>{nameB}</p>
                        <p className="text-xs text-[#FAF8F4]/70">{meta.label} score derived from {meta.label === 'Intimacy' ? 'Venus, Moon & Mars' : meta.label === 'Friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <div className="flex flex-col items-center gap-2">
                <p className="text-xs font-mono text-[#8C8882]">{MODE_META[modeTab].desc}</p>
                <div className="inline-flex rounded-xl border border-[#EAE5DD] overflow-hidden bg-[#FAF8F4] p-0.5 gap-0.5">
                  {Object.entries(MODE_META).map(([mode, c]) => {
                    const Icon = c.Icon;
                    return (
                      <button key={mode} onClick={() => setModeTab(mode)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 focus:outline-none"
                        style={modeTab === mode ? { backgroundColor: c.color, color: '#FAF8F4' } : { color: '#5C5852' }}>
                        <Icon className="w-3 h-3 flex-shrink-0" strokeWidth={2} />
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Signal bars — immediately under mode buttons */}
              {(() => {
                const meta2 = MODE_META[modeTab];
                const signals2 = MODE_SIGNALS[modeTab] || MODE_SIGNALS.closeness;
                const descs2 = SIGNAL_DESCRIPTIONS[modeTab] || {};
                return (
                  <div className="mt-3 rounded-2xl border px-4 py-3 bg-[#FAF8F4] transition-all duration-500"
                    style={{ borderColor: meta2.color + '35' }}>
                    <p className="text-xs font-mono uppercase tracking-[0.2em] mb-3 transition-colors"
                      style={{ color: meta2.color }}>{meta2.label} Signal</p>
                    <div className="grid grid-cols-5 gap-3">
                      {signals2.map(b => {
                        const desc = descs2[b.key] || {};
                        return (
                          <div key={b.key} className="relative group cursor-help text-center">
                            <p className="text-xs font-mono text-[#8C8882] whitespace-nowrap mb-1 border-b border-dotted border-[#8C8882]/40 inline-block">{b.label}</p>
                            <p className="text-sm font-mono font-medium text-[#2D2A26] mb-1.5">{Math.round(indices?.[b.key] || 0)}</p>
                            <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${indices?.[b.key] || 0}%`, backgroundColor: b.color }} />
                            </div>
                            {desc.what && (
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2.5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                                <p className="text-xs font-mono uppercase tracking-wider mb-1" style={{ color: b.color }}>{b.label}</p>
                                <p className="text-xs text-[#FAF8F4]/75 leading-relaxed mb-2">{desc.what}</p>
                                <p className="text-[10px] font-mono text-[#FAF8F4]/40 uppercase tracking-wider mb-0.5">Vedic lens</p>
                                <p className="text-xs text-[#FAF8F4]/60">{desc.planets}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
            <PersonProfile
              name={tu.display_name} picture={tu.picture}
              planets={data.target_chart?.planets} lagna={data.target_chart?.lagna_sign}
              birthDisplay={theirModes?.birth_display} currentCity={theirModes?.city}
              color={COLOR_B} align="right"
            />
          </div>

          {/* ROW 2: Mode panels aligned with geometry */}
          <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-10 items-start mb-4">

            {/* Left: Eli mode panel */}
            {(() => {
              const meta = MODE_META[modeTab];
              const myModeData = { ...(myModes?.modes?.[modeTab] || {}), mode_type: modeTab };
              const myScore = data.my_pillars?.[meta.pillarKey] || 0;
              return (
                <ModeProfilePanel
                  name={nameA} picture={user?.picture}
                  modeData={myModeData} pillarScore={myScore}
                  color={COLOR_A} align="left" modeColor={meta.color} isMe={true} modeTab={modeTab}
                />
              );
            })()}

          {/* Center: geometry (full space now signal moved up) + dynamic card */}
          <div>

            {/* Geometry — bigger, fills space */}
            <FusionSignature indices={indices} mode={modeTab}
              emptyA={!myModes?.modes?.[modeTab]?.description}
              emptyB={!theirModes?.modes?.[modeTab]?.description} />

            {/* 5. Dynamic card — bottom */}
            {matchType && (() => {
              const hasSigil = !!sigil?.image_base64;
              const tc = hasSigil ? {
                primary:   '#FFFFFF',
                secondary: 'rgba(255,255,255,0.85)',
                muted:     'rgba(255,255,255,0.60)',
                border:    'rgba(255,255,255,0.20)',
                track:     'rgba(255,255,255,0.25)',
                fill:      'rgba(255,255,255,0.90)',
                pillSecBg: 'rgba(255,255,255,0.12)',
                pillSecBorder: 'rgba(255,255,255,0.25)',
              } : {
                primary:   '#2D2A26',
                secondary: '#5C5852',
                muted:     '#8C8882',
                border:    '#EAE5DD',
                track:     '#EAE5DD',
                fill:      '#2D2A26',
                pillSecBg: '#F6F3ED',
                pillSecBorder: '#EAE5DD',
              };
              const allTypes = [
                { key: matchTypeKey, display: matchType, primary: true },
                data.secondary_display && { key: match.secondary_match_type, display: data.secondary_display, primary: false },
                data.tertiary_display  && { key: match.tertiary_match_type,  display: data.tertiary_display,  primary: false },
              ].filter(Boolean);
              return (
                <div className="mt-3 rounded-2xl overflow-hidden relative"
                  style={{
                    border: `1px solid ${tc.border}`,
                    ...(hasSigil ? {
                      backgroundImage: `url(data:image/png;base64,${sigil.image_base64})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    } : { background: '#FAF8F4' })
                  }}>
                  {/* Dark overlay for legibility */}
                  {hasSigil && (
                    <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px]" />
                  )}
                  {/* Sigil badge */}
                  {hasSigil && (
                    <div className="absolute top-3 right-3 z-10 bg-black/40 backdrop-blur-sm rounded-lg px-2 py-1">
                      <p className="text-[9px] font-mono text-white/50 uppercase tracking-wider">sigil · {sigil.style}</p>
                    </div>
                  )}
                  <div className="relative z-10 px-5 py-4 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {allTypes.map(mt => (
                        <div key={mt.key} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                          style={mt.primary
                            ? { background: hasSigil ? 'rgba(255,255,255,0.18)' : '#2D2A26', color: '#FAF8F4', border: hasSigil ? '1px solid rgba(255,255,255,0.30)' : 'none' }
                            : { border: `1px solid ${tc.pillSecBorder}`, color: tc.secondary, background: tc.pillSecBg }}>
                          <ArchetypeSymbol type={mt.key} size={11} color="#FAF8F4" />
                          <span className="text-sm font-medium">{mt.display}</span>
                        </div>
                      ))}
                    </div>
                    {matchInfo.feels_like && (
                      <p className="text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif", color: tc.primary }}>{matchInfo.feels_like}</p>
                    )}
                    {matchInfo.description && (
                      <p className="text-sm leading-relaxed" style={{ color: tc.secondary }}>{matchInfo.description}</p>
                    )}
                    {/* One directive — CTA */}
                    {(() => {
                      const fr = indices?.friction || 0, at = indices?.attraction || 0;
                      const st = indices?.stability || 0, re = indices?.resilience || 0;
                      const cta = stateMode === 'activated'
                        ? STATE_CTA.activated(fr, at)
                        : stateMode === 'conflict'
                        ? STATE_CTA.conflict(fr, re)
                        : STATE_CTA.baseline(fr, at, st, re);
                      const sc = STATES[stateMode];
                      return (
                        <div className="pt-3 space-y-3" style={{ borderTop: `1px solid ${tc.border}` }}>
                          {/* 3-state toggle */}
                          <div className="flex gap-1">
                            {Object.entries(STATES).map(([k, s]) => (
                              <button key={k} onClick={() => setStateMode(k)}
                                className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all border focus:outline-none"
                                style={stateMode === k
                                  ? { backgroundColor: s.color, color: '#FAF8F4', borderColor: s.color }
                                  : { color: tc.muted, borderColor: tc.border, background: hasSigil ? 'rgba(0,0,0,0.25)' : 'transparent' }}>
                                {s.label}
                              </button>
                            ))}
                          </div>
                          <p className="text-xs font-mono italic" style={{ color: tc.muted }}>{sc.desc}</p>
                          <div>
                            <p className="text-xs font-mono uppercase tracking-wider mb-0.5" style={{ color: tc.muted }}>If you do one thing</p>
                            <p className="text-sm font-medium leading-relaxed italic" style={{ color: hasSigil ? '#FFFFFF' : sc.color, textShadow: hasSigil ? '0 1px 4px rgba(0,0,0,0.5)' : 'none' }}>{cta}</p>
                          </div>
                        </div>
                      );
                    })()}
                    {matchInfo.meters && (
                      <div className="grid grid-cols-3 gap-2.5 pt-2.5" style={{ borderTop: `1px solid ${tc.border}` }}>
                        {[
                          { k: 'ease',      desc: 'How naturally you flow together without friction or effort.' },
                          { k: 'growth',    desc: 'How much this dynamic challenges and expands both people.' },
                          { k: 'stability', desc: 'How reliable and grounded the connection is over time.' },
                        ].map(({ k, desc }) => {
                          const v = matchInfo.meters[k] || 0;
                          return (
                            <div key={k} className="relative group cursor-help">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-mono uppercase border-b border-dotted" style={{ color: tc.muted, borderColor: tc.muted + '60' }}>{k}</span>
                                <span className="text-xs font-mono font-medium" style={{ color: tc.primary }}>{v}</span>
                              </div>
                              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: tc.track }}>
                                <div className="h-full rounded-full" style={{ width: `${v}%`, background: tc.fill }} />
                              </div>
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                                <p className="text-xs font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{k}</p>
                                <p className="text-xs text-[#FAF8F4]/75 leading-relaxed">{desc}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
            {/* Right: Brian mode panel */}
            {(() => {
              const meta = MODE_META[modeTab];
              const theirModeData = { ...(theirModes?.modes?.[modeTab] || {}), mode_type: modeTab };
              const theirScore = data.target_pillars?.[meta.pillarKey] || 0;
              return (
                <ModeProfilePanel
                  name={nameB} picture={tu.picture}
                  modeData={theirModeData} pillarScore={theirScore}
                  color={COLOR_B} align="right" modeColor={meta.color} isMe={false} modeTab={modeTab}
                />
              );
            })()}
          </div>

          {/* One-line truth — tight, no dead space */}
          {oneLine && (
            <div className="text-center mt-3 mb-0 px-4">
              <p className="text-sm font-light text-[#8C8882] mx-auto max-w-xl"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                {oneLine}
              </p>
            </div>
          )}
        </section>

        {/* ── Synastry Sigil ── */}
        <SynastrySigilSection
          sigil={sigil} loading={sigilLoading}
          onGenerate={handleGenerateSigil}
          nameA={nameA} nameB={nameB}
          matchType={matchType} modeTab={modeTab}
        />

        {/* ── Dual Perception ── */}
        {(() => {
          const psychSection = pairReading?.sections?.find(s => s.id === 'psychological');
          if (!psychSection) return null;
          const MODE_PERCEPTION_FRAME = {
            closeness:  { aLabel: `How ${nameA} experiences ${nameB} intimately`, bLabel: `How ${nameB} experiences ${nameA} intimately` },
            friendship: { aLabel: `How ${nameA} reads ${nameB} as a friend`,      bLabel: `How ${nameB} reads ${nameA} as a friend` },
            build:      { aLabel: `How ${nameA} experiences ${nameB} at work`,    bLabel: `How ${nameB} experiences ${nameA} at work` },
          };
          const frame = MODE_PERCEPTION_FRAME[modeTab];
          const meta = MODE_META[modeTab];
          return (
            <div className="border border-[#EAE5DD] rounded-2xl overflow-hidden mb-6">
              <div className="px-6 py-3 border-b border-[#EAE5DD]" style={{ background: meta.color + '08' }}>
                <p className="text-xs font-mono uppercase tracking-[0.3em]" style={{ color: meta.color }}>Dual Perception — how each sees the other</p>
              </div>
              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DD]">
                {[{ label: frame.aLabel, data: psychSection.a_perceives_b }, { label: frame.bLabel, data: psychSection.b_perceives_a }].map((side, i) => (
                  <div key={i} className="p-5">
                    <p className="text-xs font-mono text-[#8C8882] leading-relaxed mb-3">{side.label}</p>
                    <div className="space-y-1.5">
                      {side.data?.items?.slice(0, 3).map((item, j) => (
                        <div key={j} className="flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: meta.color + '80' }} />
                          <p className="text-sm text-[#5C5852] leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* ── Tab Switcher ── */}
        <div className="flex items-center gap-1 pb-4 border-b border-[#EAE5DD] mb-2">
          {[{ id: 'reading', label: 'Pair Reading' }, { id: 'indices', label: 'Planetary Forces' }, { id: 'vedic', label: 'Vedic Astrology Reading' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all ${activeTab === tab.id ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'text-[#5C5852] hover:text-[#2D2A26]'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Pair Reading ── */}
        {activeTab === 'reading' && (
          <section data-testid="pair-reading-section">
            {pairReading?.sections?.filter(s => s.id !== 'one_line_truth').map((section, i) => (
              <PairSection key={section.id} section={section} index={i} stateMode={stateMode} nameA={nameA} nameB={nameB} />
            ))}

            {/* One-Line Truth footer */}
            {oneLine && (
              <div className="bg-[#2D2A26] rounded-2xl p-10 text-center my-10">
                <p className="text-xs font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/30 mb-4">One-Line Truth</p>
                <p className="text-xl md:text-2xl font-light text-[#FAF8F4] leading-relaxed max-w-lg mx-auto"
                  style={{ fontFamily: "'Playfair Display', serif" }}>{oneLine}</p>
              </div>
            )}
            <p className="text-center text-xs font-mono text-[#C0B8B0] pb-10">Pure mechanics · {matchType} · Prism Engine v2</p>
          </section>
        )}

        {/* ── Planetary Forces ── */}
        {activeTab === 'indices' && (
          <section className="py-10" data-testid="index-breakdown">
            {(data.my_chart || (data.my_forces && data.target_forces)) && (
              <div className="mb-12 grid md:grid-cols-2 gap-6 items-start" data-testid="chart-section">
                {data.my_chart && data.target_chart && (
                  <div>
                    <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">{t('match_detail.synastry_title')}</p>
                    <p className="text-xs text-[#8C8882] mb-4">{t('match_detail.synastry_desc')}</p>
                    <SynastryChart chartA={data.my_chart} chartB={data.target_chart} nameA={nameA} nameB={nameB} size={370} />
                  </div>
                )}
                {data.my_forces && data.target_forces && (
                  <div>
                    <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">Planetary Force Web</p>
                    <p className="text-xs text-[#8C8882] mb-4">9 planetary forces overlaid — the gap between shapes is the structural difference.</p>
                    <div className="h-[370px]">
                      <CompatibilityRadar myForces={data.my_forces} theirForces={data.target_forces} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 9 index bars */}
            <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-6">{t('match_detail.how_you_move')}</p>
            <div className="space-y-4 mb-12">
              {[
                { key: 'attraction', val: indices.attraction, color: '#E10600' },
                { key: 'friction', val: indices.friction, color: '#FF5A00' },
                { key: 'stability', val: indices.stability, color: '#FFD400' },
                { key: 'reconnection', val: data.deeper_patterns?.mechanics?.repair, color: '#7ED321' },
                { key: 'similarity', val: indices.structural_similarity, color: '#00A651' },
                { key: 'balance', val: indices.power_imbalance, color: '#00C2D1' },
                { key: 'alignment', val: indices.alignment, color: '#2E5BFF' },
                { key: 'charge', val: indices.charge, color: COLOR_A },
                { key: 'resilience', val: indices.resilience, color: '#E10098' },
              ].map(idx => {
                const tipObj = tRaw(`landing_ext.indices.${idx.key.charAt(0).toUpperCase() + idx.key.slice(1)}`) || {};
                return (
                  <div key={idx.key} className="flex items-center gap-4 group relative">
                    <span className="text-xs text-[#8C8882] w-28 text-right capitalize cursor-help border-b border-dotted border-transparent group-hover:border-[#8C8882] transition-colors">
                      {t(`indices.${idx.key}`, { defaultValue: idx.key })}
                    </span>
                    <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
                    </div>
                    <span className="text-xs font-mono text-[#5C5852] w-8 text-right">{Math.round(idx.val || 0)}</span>
                    {tipObj.what && (
                      <div className="absolute left-28 -top-1 z-20 ml-2 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl" style={{ bottom: 'auto', top: '-100px' }}>
                        <p className="text-xs font-medium mb-2">{tipObj.what}</p>
                        <p className="text-xs text-[#FAF8F4]/40 uppercase tracking-wider mb-1">Computed from</p>
                        <p className="text-xs text-[#FAF8F4]/70 mb-2">{tipObj.how}</p>
                        <p className="text-xs text-[#FAF8F4]/50 italic">{tipObj.reads}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Vedic Lens Comparison */}
            {data.my_pillars && data.target_pillars && (() => {
              const me = data.my_pillars, them = data.target_pillars;
              const lenses = [
                { key: 'intimacy_index', label: t('lens.closeness.name', {defaultValue:'Closeness'}), sub: t('lens.closeness.definition', {defaultValue:'Emotional depth & 1:1 bonding'}), color: '#E40303', highLabel: t('lens.closeness.range_high',{defaultValue:'Depth'}), lowLabel: t('lens.closeness.range_low',{defaultValue:'Space'}) },
                { key: 'friendship_index', label: t('lens.friendship.name', {defaultValue:'Friendship'}), sub: t('lens.friendship.definition', {defaultValue:'Platonic bonds & social pace'}), color: '#1E7FCB', highLabel: t('lens.friendship.range_high',{defaultValue:'Open'}), lowLabel: t('lens.friendship.range_low',{defaultValue:'Selective'}) },
                { key: 'collaboration_index', label: t('lens.build.name', {defaultValue:'Build'}), sub: t('lens.build.definition', {defaultValue:'Working toward shared goals'}), color: '#2D9B2D', highLabel: t('lens.build.range_high',{defaultValue:'Team'}), lowLabel: t('lens.build.range_low',{defaultValue:'Solo'}) },
              ];
              return (
                <div className="mb-12" data-testid="vedic-lens-comparison">
                  <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-6">Vedic Lens — How You Show Up Together</p>
                  <div className="space-y-6">
                    {lenses.map(lens => {
                      const myScore = Math.round(me[lens.key] || 50), themScore = Math.round(them[lens.key] || 50);
                      const gap = Math.abs(myScore - themScore);
                      const gapLabel = gap <= 8 ? 'Closely matched' : gap <= 20 ? 'Moderate gap' : 'Significant gap';
                      const gapColor = gap <= 8 ? '#2D9B2D' : gap <= 20 ? '#FFD400' : '#FF5A00';
                      return (
                        <div key={lens.key} className="border border-[#EAE5DD] rounded-2xl p-6 bg-[#FAF8F4]">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <p className="text-sm font-medium text-[#2D2A26]">{lens.label}</p>
                              <p className="text-xs text-[#8C8882] mt-0.5">{lens.sub}</p>
                            </div>
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: gapColor + '40', color: gapColor, backgroundColor: gapColor + '10' }}>{gapLabel}</span>
                          </div>
                          <div className="space-y-3">
                            {[{ name: nameA, score: myScore }, { name: nameB, score: themScore }].map(p => (
                              <div key={p.name}>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-mono text-[#8C8882]">{p.name}</span>
                                  <span className="text-xs font-mono text-[#5C5852]">{p.score}</span>
                                </div>
                                <div className="relative h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p.score}%`, backgroundColor: lens.color, opacity: 0.8 }} />
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between mt-2">
                            <span className="text-xs text-[#8C8882] font-mono">{lens.lowLabel}</span>
                            <span className="text-xs text-[#8C8882] font-mono">{lens.highLabel}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Strengths + Risks */}
            {(data.deeper_patterns?.what_strengthens?.length > 0 || data.deeper_patterns?.what_weakens?.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-[#2D9B2D]/20 rounded-xl p-5">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#2D9B2D] mb-3">{t('match_detail.what_feels_steady')}</p>
                  {data.deeper_patterns?.what_strengthens?.map((s, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {s}</p>)}
                </div>
                <div className="border border-[#E40303]/20 rounded-xl p-5">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#E40303] mb-3">{t('match_detail.where_tension')}</p>
                  {data.deeper_patterns?.what_weakens?.map((r, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {r}</p>)}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── Vedic Astrology Tab ── */}
        {activeTab === 'vedic' && (
          <section className="py-6" data-testid="vedic-synastry-section">
            {jyotishSynastry ? (
              <>
                {/* Header */}
                <div className="mb-8">
                  <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-1">Classical Jyotish · Psychological & Karmic Synastry</p>
                  <h2 className="text-3xl font-light text-[#2D2A26] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {nameA} × {nameB}
                  </h2>
                  {jyotishSynastry.core_axis && (
                    <p className="text-sm text-[#8C8882] font-mono">Core Axis: {jyotishSynastry.core_axis}</p>
                  )}
                </div>
                {/* Sections */}
                {jyotishSynastry.sections?.map((section, i) => (
                  <VedicSynastrySectionMD key={section.title} section={section} index={i} nameA={nameA} nameB={nameB} />
                ))}
              </>
            ) : (
              <div className="flex items-center justify-center py-16">
                <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
