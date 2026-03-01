import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { useTheme } from '../contexts/ThemeContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { toast } from 'sonner';
import SynastryChart from '../components/SynastryChart';
import CompatibilityRadar from '../components/CompatibilityRadar';
import { ArrowLeft, ChevronDown, ChevronUp, UserPlus, MessageCircle, Zap, ZapOff, Heart, Users, Layers } from 'lucide-react';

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
        className="flex items-center gap-1.5 text-[13px] font-mono uppercase tracking-[0.25em] text-[#C0B8B0] hover:text-[#8C8882] transition-colors group">
        <span className="w-3 h-px bg-current opacity-50" />
        {open ? 'hide methodology' : 'how Prism computed this'}
        <ChevronDown className={`w-2.5 h-2.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 pl-4 border-l border-[#EAE5DD] space-y-1 animate-fade-in">
          {calc.map((note, i) => (
            <p key={i} className="text-[13px] text-[#A09890] leading-relaxed font-mono">{note}</p>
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

function FusionSignature({ indices, mode = 'closeness', emptyA = false, emptyB = false, centerType = null, centerTooltip = null, dark = false }) {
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
      <path d="M72,58 C72,24 116,24 146,58 C176,92 220,92 248,58 C276,24 242,24 212,58 C182,92 138,92 108,58 C78,24 44,24 72,58 Z"
            fill="none" stroke="${COLOR_A}" stroke-width="2.6" stroke-opacity="0.78" stroke-linecap="round"/>
      <path d="M72,58 C72,92 116,92 146,58 C176,24 220,24 248,58 C276,92 242,92 212,58 C182,24 138,24 108,58 C78,92 44,92 72,58 Z"
            fill="none" stroke="${rightColor}" stroke-width="2.2" stroke-opacity="0.72" stroke-linecap="round"/>
      <circle cx="110" cy="58" r="42" fill="${COLOR_A}" fill-opacity="0.08"/>
      <circle cx="210" cy="58" r="42" fill="${rightColor}" fill-opacity="0.08"/>`;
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
    <div className="relative -mt-6">
      <svg viewBox="-4 -4 328 120" className="w-full" style={{ minHeight: 110 }}>
        <defs>
          <filter id="prism-glow">
            <feGaussianBlur stdDeviation={glowR} result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <line x1="10" y1="58" x2="310" y2="58" stroke={mc.beamA} strokeWidth={0.8 + at / 120} strokeOpacity="0.35" />
        <line x1="10" y1="30" x2="310" y2="86" stroke={mc.beamB} strokeWidth={0.6 + st / 130} strokeOpacity="0.25" />
        <line x1="10" y1="86" x2="310" y2="30" stroke={mc.beamC} strokeWidth={0.6 + fr / 130} strokeOpacity="0.25" />

        <g dangerouslySetInnerHTML={{ __html: geo }} />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative group pointer-events-auto">
          <div className="w-14 h-14 rounded-full border-2 backdrop-blur-sm flex items-center justify-center shadow-lg"
            style={{
              background: dark ? 'rgba(14,12,9,0.92)' : 'rgba(250,248,244,0.95)',
              borderColor: `${diamondColor}AA`,
              boxShadow: `0 0 0 3px ${diamondColor}22, 0 10px 24px rgba(0,0,0,0.18)`
            }}>
            {centerType ? <ArchetypeSymbol type={centerType} size={24} color={diamondColor} /> : <div className="w-3 h-3 rounded-full" style={{ backgroundColor: diamondColor }} />}
          </div>
          {centerTooltip && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-3 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
              <p className="text-[13px] font-mono uppercase tracking-[0.25em] text-[#FAF8F4]/70 mb-1">Dynamic match</p>
              {centerTooltip.title && <p className="text-sm font-medium mb-1">{centerTooltip.title}</p>}
              {centerTooltip.description && <p className="text-[13px] text-[#FAF8F4]/80 leading-relaxed mb-2">{centerTooltip.description}</p>}
              {centerTooltip.vedic && (
                <>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#FAF8F4]/45 mb-0.5">Vedic lens</p>
                  <p className="text-[13px] text-[#FAF8F4]/70 leading-relaxed">{centerTooltip.vedic}</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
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
// Keep zodiac symbols consistent with SynastryChart internal set
const ZODIAC_CHARS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const ZODIAC_FONT = "'Noto Sans Symbols','Apple Symbols','Segoe UI Symbol','Symbola',serif";
const isEncryptedLike = (v) => {
  if (typeof v !== 'string') return false;
  const t = v.trim();
  if (!t) return false;
  // Fernet token prefix (common case)
  if (/^gAAAAA[A-Za-z0-9_\-+/=]+$/.test(t)) return true;
  // Fallback: long opaque base64-ish blobs should never be shown in UI
  if (t.length >= 80 && /^[A-Za-z0-9_\-+/=]+$/.test(t)) return true;
  return false;
};
const getSign = (planets, name) => {
  const p = planets?.find(x => x.name === name);
  if (p === undefined || p?.sign === undefined || p?.sign === null) return '';
  return SIGN_NAMES[p.sign] || '';
};
const getSignGlyph = (planets, name) => {
  const p = planets?.find(x => x.name === name);
  if (p === undefined || p?.sign === undefined || p?.sign === null) return '';
  return ZODIAC_CHARS[p.sign] || '';
};

// ─── Person Profile (hero) ────────────────────────────────────────────────────
function PersonProfile({ name, picture, planets, lagna, birthDisplay, currentCity, color, align = 'left' }) {
  const isRight = align === 'right';
  const sunSign  = getSign(planets, 'Sun');
  const moonSign = getSign(planets, 'Moon');
  const sunGlyph = getSignGlyph(planets, 'Sun');
  const moonGlyph = getSignGlyph(planets, 'Moon');

  const rawBirthCity = birthDisplay?.city || '';
  const rawBirthDate = birthDisplay?.date || '';
  const rawBirthTime = birthDisplay?.time || '';
  const birthCity = isEncryptedLike(rawBirthCity) ? '' : rawBirthCity;
  const birthTime = isEncryptedLike(rawBirthTime) ? '' : rawBirthTime;
  const safeCurrentCity = isEncryptedLike(currentCity || '') ? '' : (currentCity || '');

  const birthDate = (() => {
    if (!rawBirthDate || isEncryptedLike(rawBirthDate) || String(rawBirthDate).toLowerCase().includes('invalid')) return '';
    const d = new Date(`${rawBirthDate}T12:00:00`);
    return Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  })();

  const zodiacCols = [
    sunSign  && { val: sunSign, glyph: sunGlyph, label: 'Sun', glyphColor: '#F59E0B', glow: '0 0 10px rgba(245,158,11,0.45)' },
    moonSign && { val: moonSign, glyph: moonGlyph, label: 'Moon', glyphColor: '#60A5FA', glow: '0 0 10px rgba(96,165,250,0.45)' },
    safeCurrentCity && { val: safeCurrentCity, label: 'Lives in' },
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
              {col.glyph ? (
                <div className="text-sm text-[#2D2A26] whitespace-nowrap flex items-center gap-3.5">
                  <div className="flex flex-col items-center leading-none min-w-[30px]">
                    <span
                      className="text-2xl"
                      style={{
                        fontFamily: ZODIAC_FONT,
                        lineHeight: 1,
                        color: col.glyphColor || '#2D2A26',
                        textShadow: col.glow || 'none'
                      }}
                    >
                      {col.glyph}
                    </span>
                    <span className="text-[10px] text-[#8C8882] mt-1">{col.label}</span>
                  </div>
                  <span className="relative top-[2px]">{col.val}</span>
                </div>
              ) : (
                <>
                  <p className="text-sm text-[#2D2A26] whitespace-nowrap">{col.val}</p>
                  <p className="text-[13px] text-[#8C8882] mt-1">{col.label}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Birth date · time · Born in city */}
      {(birthDate || birthTime || birthCity) && (
        <div className={`flex flex-wrap gap-2 text-[13px] font-mono text-[#8C8882] ${isRight ? 'justify-end' : ''}`}>
          {birthDate && <span>{birthDate}</span>}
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
      <p className="text-[13px] font-mono uppercase tracking-[0.35em] mb-4 transition-colors duration-300"
        style={{ color: modeMeta.color }}>
        {modeMeta.label} Signal
      </p>
      {/* Mode-specific signal bars */}
      <div className="grid grid-cols-5 gap-4 mb-5">
        {signals.map(b => (
          <div key={b.key}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[13px] font-medium text-[#5C5852]">{b.label}</span>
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
              <span className="text-[13px] font-mono text-[#5C5852]">{matchType}</span>
            </div>
          )}
          {loopType && (
            <span className="text-[13px] font-mono text-[#8C8882] px-2.5 py-1 rounded-full bg-[#F6F3ED] border border-[#EAE5DD]">
              Loop: {loopType}
            </span>
          )}
          <div className="border-l border-[#EAE5DD] pl-3 hidden md:block">
            <p className="text-[13px] font-mono text-[#5C5852] uppercase tracking-wider mb-0.5">If you do one thing</p>
            <p className="text-[13px] text-[#2D2A26] italic">{bestMove}</p>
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
        {label && <p className="text-[13px] font-mono uppercase tracking-[0.3em] mb-3" style={{ color: accent + '80' }}>{label}</p>}
        {children}
      </div>
    );
  }
  return (
    <div className="rounded-xl p-5" style={{ background: accent + '06', border: `1px solid ${accent}20` }}>
      {label && <p className="text-[13px] font-mono uppercase tracking-[0.3em] mb-3" style={{ color: accent }}>{label}</p>}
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
        <p className="text-sm font-mono uppercase tracking-[0.3em] mb-3 font-medium" style={{ color: colorA }}>{nameA}</p>
        {leftContent}
      </div>
      {/* Center — The Dynamic */}
      <div>{centerContent}</div>
      {/* Right — Person B */}
      <div>
        <p className="text-sm font-mono uppercase tracking-[0.3em] mb-3 md:text-right font-medium" style={{ color: colorB }}>{nameB}</p>
        {rightContent}
      </div>
    </div>
  );
}

// ─── Visual components for pair sections ─────────────────────────────────────
function Chip({ text, color = '#2D2A26', size = 'sm' }) {
  const { dark } = useTheme();
  return (
    <span className={`inline-flex items-center ${size === 'xs' ? 'text-[13px] px-2 py-0.5' : 'text-[13px] px-2.5 py-1'} rounded-full leading-snug`}
      style={{
        border: `1px solid ${color}${dark ? '55' : '30'}`,
        backgroundColor: color + (dark ? '1F' : '0A'),
        color: dark ? '#F3EFE8' : '#2D2A26'
      }}>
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
  const { dark } = useTheme();
  const isRight = align === 'right';
  const all = [...(stabilizes || []), ...(traits || [])].slice(0, 6);
  return (
    <div className={`space-y-2.5 ${isRight ? 'text-right' : ''}`}>
      {dominant && (
        <p className="text-sm font-mono italic font-medium" style={{ color: dark ? '#D7D0C7' : '#3B3732' }}>{dominant}</p>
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
  const { dark } = useTheme();
  const accent = SECTION_ACCENTS[section.id] || '#2D2A26';
  const t1 = dark ? '#FAF8F4' : '#2D2A26';
  const t2 = dark ? '#A8A29C' : '#5C5852';
  const t3 = dark ? '#6B6560' : '#8C8882';
  const bd = dark ? '#2D2A26' : '#EAE5DD';
  const bg = dark ? '#24211D' : '#F6F3ED';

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
                    <p className="text-sm leading-relaxed italic" style={{ color: t1 }}>{section.difference_note}</p>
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
                        <span className="text-[13px] font-mono text-[#FAF8F4]/40 flex-shrink-0 mt-0.5">{nameA}</span>
                        <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed">{section.dynamic.a_wants}</p>
                      </div>
                      <div className="flex gap-2 items-start">
                        <span className="text-[13px] font-mono text-[#FAF8F4]/40 flex-shrink-0 mt-0.5">{nameB}</span>
                        <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed">{section.dynamic.b_wants}</p>
                      </div>
                      <p className="text-[13px] text-[#FAF8F4]/40 italic border-t border-[#FAF8F4]/10 pt-2">{section.dynamic.consequence}</p>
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
                  <p className="text-sm font-mono leading-relaxed" style={{ color: t2 }}>{section.a_perceives_b?.label}</p>
                  <ChipList items={section.a_perceives_b?.items} color={stateMode === 'conflict' ? '#FF5A00' : stateMode === 'activated' ? '#8B5CF6' : COLOR_A} />
                </div>
              }
              centerContent={
                section.note ? (
                  <CenterCard label="The read" accent={accent}>
                    <p className="text-sm leading-relaxed" style={{ color: t1 }}>{section.note}</p>
                  </CenterCard>
                ) : null
              }
              rightContent={
                <div className="space-y-2 md:text-right">
                  <p className="text-sm font-mono leading-relaxed" style={{ color: t2 }}>{section.b_perceives_a?.label}</p>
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
            {section.headline && <p className="text-base font-light" style={{ fontFamily: "'Playfair Display', serif", color: t1 }}>{section.headline}</p>}
            <TriLane nameA={nameA} nameB={nameB}
              leftContent={<div className="space-y-2"><span className="inline-block text-[13px] font-mono px-2.5 py-1 rounded-full border" style={{ borderColor: bd, color: t2 }}>{section.person_a?.style}</span><ChipList items={section.person_a?.traits} color={COLOR_A} /></div>}
              centerContent={(section.friction||section.direction)?<CenterCard label="The pattern" accent={accent}>{section.friction&&<p className="text-sm mb-1.5" style={{ color: t1 }}>{section.friction}</p>}{section.direction&&<p className="text-sm italic" style={{ color: t2 }}>{section.direction}</p>}</CenterCard>:null}
              rightContent={<div className="space-y-2 md:text-right"><span className="inline-block text-[13px] font-mono px-2.5 py-1 rounded-full border" style={{ borderColor: bd, color: t2 }}>{section.person_b?.style}</span><div className="flex flex-wrap gap-1.5 md:justify-end">{section.person_b?.traits?.map((t,i)=><Chip key={i} text={t} color={COLOR_B}/>)}</div></div>}
            />
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'power':
        return (
          <div className="space-y-5">
            {section.setup && <p className="text-base font-medium" style={{ color: t1 }}>{section.setup}</p>}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl p-5 border border-[#2D9B2D]/25 bg-[#2D9B2D]/[0.03]">
                <div className="flex items-center gap-2 mb-3"><span className="w-2 h-2 rounded-full bg-[#2D9B2D]"/><p className="text-[13px] font-mono uppercase tracking-wider text-[#2D9B2D]">Works when</p></div>
                <p className="text-sm" style={{ color: t1 }}>{section.works_when}</p>
              </div>
              <div className="rounded-2xl p-5 border border-[#E40303]/15 bg-[#E40303]/[0.03]">
                <div className="flex items-center gap-2 mb-3"><span className="w-2 h-2 rounded-full bg-[#E40303]"/><p className="text-[13px] font-mono uppercase tracking-wider text-[#E40303]">Breaks when</p></div>
                <p className="text-sm" style={{ color: t1 }}>{section.breaks_when}</p>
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
                <div key={i} className="flex items-start gap-2 rounded-xl px-3 py-2 flex-1 min-w-[180px]" style={{ background: bg, border: `1px solid ${bd}` }}>
                  <span className="text-[13px] font-mono text-[#2D9B2D] flex-shrink-0 mt-0.5">{String(i+1).padStart(2,'0')}</span>
                  <p className="text-sm leading-snug" style={{ color: t1 }}>{item}</p>
                </div>
              ))}
            </div>
            {section.condition && <blockquote className="border-l-2 pl-4 border-[#2D9B2D]/40"><p className="text-sm italic" style={{ color: t2 }}>{section.condition}</p></blockquote>}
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
                  <p className="text-sm leading-snug" style={{ color: t1 }}>{risk}</p>
                </div>
              ))}
            </div>
            {section.core_risk && section.core_risk !== section.risks?.[0] && (
              <blockquote className="border-l-2 pl-4 border-[#E40303]/30"><p className="text-sm italic" style={{ color: t1 }}>{section.core_risk}</p></blockquote>
            )}
            <CalcNote calc={section.calc} />
          </div>
        );

      case 'emotional_undercurrent':
        return (
          <div className="space-y-4">
            <div className="bg-[#1E1C1A] rounded-2xl px-8 py-10 -mx-1">
              <p className="text-[13px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/75 mb-5">Emotional Undercurrent</p>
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
    <div className="py-8 border-t" style={{ borderColor: bd, animationDelay: `${index * 40}ms` }}>
      <div className="flex items-center gap-4 mb-7">
        <span className="text-sm font-mono font-bold flex-shrink-0" style={{ color: t3 }}>{String(index + 1).padStart(2, '0')}</span>
        <h3 className="text-2xl font-light" style={{ fontFamily: "'Playfair Display', serif", color: t1 }}>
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
  const sanitizeFieldValue = (v) => {
    if (!v) return '';
    if (typeof v === 'string') {
      const t = v.trim();
      if (!t) return '';
      if (isEncryptedLike(t)) return '';
      if (t.toLowerCase() === 'invalid date') return '';
      return t;
    }
    return String(v);
  };
  const filledFields = fields.filter(([k]) => Boolean(sanitizeFieldValue(m[k])));
  const isRight = align === 'right';
  const tip = VEDIC_TOOLTIP[m.mode_type] || VEDIC_TOOLTIP.friendship;
  const broadcast = MODE_BROADCAST[modeTab] || {};
  const broadcastLabel = isMe ? broadcast.self : broadcast.other;
  const modePhotos = m.photos || [];
  const { dark } = useTheme();

  return (
    <div className={`flex flex-col gap-3 justify-between ${isRight ? 'items-end text-right' : 'items-start'}`}>

      {/* Broadcast tag */}
      {broadcastLabel && (
        <p className="text-[13px] font-mono uppercase tracking-[0.25em] whitespace-nowrap" style={{ color: modeColor + '90' }}>
          {broadcastLabel}
        </p>
      )}

      {/* Vedic score + hover tooltip — label text only is hoverable */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-1">
          {/* Only the label text triggers the tooltip */}
          <div className="relative group inline-block cursor-help">
            <span className="text-sm font-mono uppercase border-b border-dotted" style={{ color: dark ? '#A8A29C' : '#5C5852', borderColor: dark ? '#A8A29C66' : '#8C888266' }}>
              {tip.title.replace('Planetary forces calculation for ', '')} · Planetary forces
            </span>
            {/* Tooltip */}
            <div className={`absolute bottom-full mb-2 z-50 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-2xl px-4 py-4
              opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 shadow-2xl
              ${isRight ? 'right-0' : 'left-0'}`}>
              <p className="text-[13px] font-mono uppercase tracking-[0.3em] mb-2" style={{ color: modeColor }}>{tip.title}</p>
              <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed mb-3">{tip.what}</p>
              <div className="border-t border-[#FAF8F4]/10 pt-3 mb-2">
                <p className="text-[13px] font-mono uppercase tracking-wider text-[#FAF8F4]/40 mb-1">Computed from</p>
                <p className="text-[13px] text-[#FAF8F4]/65 leading-relaxed">{tip.planets}</p>
              </div>
              <div className="border-t border-[#FAF8F4]/10 pt-3">
                <p className="text-[13px] font-mono uppercase tracking-wider text-[#FAF8F4]/40 mb-1">How to read it</p>
                <p className="text-[13px] text-[#FAF8F4]/65 leading-relaxed italic">{tip.reads}</p>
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
        <p className="text-lg leading-relaxed" style={{ color: dark ? '#FAF8F4' : '#2D2A26' }}>{m.description}</p>
      ) : isMe ? (
        <div className="w-full border-2 border-dashed rounded-xl p-4 text-center transition-all"
          style={{ borderColor: modeColor + '40', background: modeColor + '05' }}>
          <p className="text-sm font-medium mb-1" style={{ color: dark ? '#FAF8F4' : '#2D2A26' }}>Your {m.mode_type} profile is empty</p>
          <p className="text-sm mb-3 leading-relaxed" style={{ color: dark ? '#A8A29C' : '#5C5852' }}>Adding it changes what they see.</p>
          <a href="/dashboard" className="text-[13px] font-mono underline" style={{ color: modeColor }}>Complete this profile →</a>
        </div>
      ) : (
        <p className="text-base text-[#A8A29C] italic">
          {name?.split(' ')[0]}'s {m.mode_type} profile not yet filled.
        </p>
      )}

      {/* Mode field chips */}
      {filledFields.length > 0 && (
        <div className={`flex flex-wrap gap-1.5 ${isRight ? 'justify-end' : ''}`}>
          {filledFields.map(([k, label]) => (
            <span key={k} className="text-sm font-mono px-2 py-0.5 rounded-full border border-[#EAE5DD] text-[#A8A29C]">
              {label}: <span style={{ color }}>{sanitizeFieldValue(m[k])}</span>
            </span>
          ))}
        </div>
      )}

      {/* Public photos under profile fields */}
      {modePhotos.length > 0 && (
        <div className="w-full">
          <p className={`text-[13px] font-mono uppercase tracking-[0.22em] mb-2 ${isRight ? 'text-right' : ''}`} style={{ color: dark ? '#A8A29C' : '#5C5852' }}>
            Public photos
          </p>
          <ScrollablePhotos photos={modePhotos} color={color} align={isRight ? 'right' : 'left'} />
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
    <section className="border-b py-8 transition-all duration-500"
      style={{ borderColor: dark ? '#3A342E' : '#EAE5DD',
        background: dark
          ? `radial-gradient(ellipse at 50% -20%, ${meta.color}1C 0%, rgba(36,33,29,0) 68%), linear-gradient(180deg, #2B2722 0%, #24211D 100%)`
          : `radial-gradient(ellipse at 50% -20%, ${meta.color}08 0%, transparent 65%)` }}>

      <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-10 items-start mb-6">
        <ModeProfilePanel
          name={nameA} modeData={myModeData} pillarScore={myScore}
          color={COLOR_A} align="left" modeColor={meta.color} isMe={true} modeTab={modeTab}
        />
        <div />
        <ModeProfilePanel
          name={nameB} modeData={theirModeData} pillarScore={theirScore}
          color={COLOR_B} align="right" modeColor={meta.color} isMe={false} modeTab={modeTab}
        />
      </div>

      <div className="flex justify-center py-4 border-t border-b mb-6"
        style={{ borderColor: dark ? '#2D2A26' : '#EAE5DD' }}>
        <p className="text-[13px] font-mono" style={{ color: dark ? '#6B6560' : '#8C8882' }}>{meta.desc}</p>
      </div>

      {psychSection && (
        <div className="border rounded-2xl overflow-hidden mb-6"
          style={{ borderColor: dark ? '#2D2A26' : '#EAE5DD' }}>
          <div className="px-6 py-3 border-b" style={{ background: meta.color + '08', borderColor: dark ? '#2D2A26' : '#EAE5DD' }}>
            <p className="text-[13px] font-mono uppercase tracking-[0.3em]" style={{ color: meta.color }}>
              Dual Perception — how each sees the other
            </p>
          </div>
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: dark ? '#2D2A26' : '#EAE5DD' }}>
            {[
              { label: frame.aLabel, data: psychSection.a_perceives_b },
              { label: frame.bLabel, data: psychSection.b_perceives_a },
            ].map((side, i) => (
              <div key={i} className="p-5" style={{ borderColor: dark ? '#2D2A26' : '#EAE5DD' }}>
                <p className="text-sm font-mono leading-relaxed mb-3" style={{ color: dark ? '#A8A29C' : '#5C5852' }}>{side.label}</p>
                <div className="space-y-1.5">
                  {side.data?.items?.slice(0, 3).map((item, j) => (
                    <div key={j} className="flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: meta.color + '80' }} />
                      <p className="text-lg leading-relaxed" style={{ color: dark ? '#FAF8F4' : '#2D2A26' }}>{item}</p>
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

// ─── Vedic Synastry Section (Match Detail) ───────────────────────────────────
function VedicSynastrySectionMD({ section, index, nameA, nameB }) {
  const { dark } = useTheme();
  const t1 = dark ? '#FAF8F4' : '#2D2A26';
  const t2 = dark ? '#A8A29C' : '#5C5852';
  const t3 = dark ? '#6B6560' : '#8C8882';
  const bd = dark ? '#2D2A26' : '#EAE5DD';
  const bg = dark ? '#24211D' : '#F6F3ED';
  const [open, setOpen] = useState(index < 3);

  const renderBody = () => {
    if (section.sentence) return (
      <div className="rounded-2xl px-8 py-8" style={{ background: dark ? '#1C1A16' : '#2D2A26' }}>
        <p className="text-xl font-light text-[#FAF8F4] leading-relaxed whitespace-pre-line"
          style={{ fontFamily: "'Playfair Display', serif" }}>{section.sentence}</p>
      </div>
    );
    if (section.lines) return (
      <div className="space-y-2">
        {section.lines.filter(Boolean).map((line, i) => (
          <p key={i} className="text-sm leading-relaxed italic" style={{ color: t1 }}>{line}</p>
        ))}
      </div>
    );

    return (
      <div className="space-y-5">
        {(section.person_a_solar || section.person_a_planet || section.person_a) && (
          <div className="grid md:grid-cols-2 gap-6">
            {[section.person_a_solar || section.person_a_planet || section.person_a,
              section.person_b_solar || section.person_b_planet || section.person_b].map((p, i) => p && (
              <div key={i}>
                <p className="text-[13px] font-mono uppercase tracking-wider mb-2" style={{ color: t3 }}>{p.name || (i === 0 ? nameA : nameB)}</p>
                {p.carries && <div className="flex flex-wrap gap-1.5">{p.carries.map((t,j)=><span key={j} className="text-[13px] px-2.5 py-1 rounded-full border" style={{ background: bg, borderColor: bd, color: t1 }}>{t}</span>)}</div>}
                {p.brings && <div className="flex flex-wrap gap-1.5">{p.brings.map((t,j)=><span key={j} className="text-[13px] px-2.5 py-1 rounded-full border" style={{ background: bg, borderColor: bd, color: t1 }}>{t}</span>)}</div>}
                {p.becomes && <div className="flex flex-wrap gap-1.5">{p.becomes.map((t,j)=><span key={j} className="text-[13px] px-2.5 py-1 rounded-full border border-[#2D9B2D]/30 text-[#2D9B2D] bg-[#2D9B2D]/5">{t}</span>)}</div>}
                {p.sign && <p className="text-sm mt-1" style={{ color: t1 }}>Sun: <strong>{p.sign}</strong></p>}
                {p.tone && <p className="text-[13px] mt-1" style={{ color: t3 }}>{p.tone}</p>}
                {p.dominant && <p className="text-[13px] mt-1" style={{ color: t3 }}>Dominant: {p.dominant}</p>}
                {p.style && <p className="text-[13px] italic mt-1" style={{ color: t3 }}>{p.style}</p>}
                {p.response && <p className="text-[13px] mt-1" style={{ color: t2 }}>{p.response}</p>}
              </div>
            ))}
          </div>
        )}
        {/* Text content */}
        {section.opening && <p className="text-sm font-medium text-[#2D2A26] whitespace-pre-line">{section.opening}</p>}
        {section.description && <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: t2 }}>{section.description}</p>}
        {section.dynamic_aligned && <div className="border rounded-xl p-4" style={{ background: dark ? '#0F1A0F' : '#FAF8F4', borderColor: bd }}><p className="text-[13px] font-mono uppercase tracking-wider text-[#2D9B2D] mb-2">When aligned</p><p className="text-sm whitespace-pre-line" style={{ color: t1 }}>{section.dynamic_aligned}</p></div>}
        {section.dynamic_misaligned && <div className="border rounded-xl p-4" style={{ background: dark ? '#1A0F0F' : '#FAF8F4', borderColor: bd }}><p className="text-[13px] font-mono uppercase tracking-wider text-[#E40303] mb-2">When misaligned</p><p className="text-sm whitespace-pre-line" style={{ color: t1 }}>{section.dynamic_misaligned}</p></div>}
        {section.gift && <div className="flex items-start gap-3"><span className="w-1 h-1 rounded-full bg-[#2D9B2D] mt-2 flex-shrink-0"/><div><p className="text-[13px] font-mono text-[#2D9B2D] uppercase tracking-wider mb-1">Gift</p><p className="text-sm" style={{ color: t1 }}>{section.gift}</p></div></div>}
        {section.risk && <div className="flex items-start gap-3"><span className="w-1 h-1 rounded-full bg-[#E40303] mt-2 flex-shrink-0"/><div><p className="text-[13px] font-mono text-[#E40303] uppercase tracking-wider mb-1">Risk</p><p className="text-sm" style={{ color: t1 }}>{section.risk}</p></div></div>}
        {section.synthesis && <p className="text-sm italic border-l-2 pl-4 whitespace-pre-line" style={{ color: t2, borderColor: bd }}>{section.synthesis}</p>}
        {section.loop && <div className="rounded-xl p-4" style={{ background: dark ? '#1C1A16' : '#2D2A26' }}><p className="text-sm text-[#FAF8F4]/75 whitespace-pre-line">{section.loop}</p></div>}
        {section.metaphor && <p className="text-sm italic whitespace-pre-line" style={{ color: t1 }}>{section.metaphor}</p>}
        {section.condition && <p className="text-sm italic whitespace-pre-line border-l-2 pl-4" style={{ color: t2, borderColor: bd }}>{section.condition}</p>}
        {section.core_risk && <div className="border rounded-xl p-4" style={{ background: bg, borderColor: bd }}><p className="text-sm whitespace-pre-line" style={{ color: t1 }}>{section.core_risk}</p></div>}
        {section.warning && <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: t2 }}>{section.warning}</p>}
        {section.together && <p className="text-sm whitespace-pre-line" style={{ color: t1 }}>{section.together}</p>}
        {section.works_best_when && <><p className="text-[13px] font-mono uppercase tracking-wider text-[#2D9B2D] mb-2 mt-3">Works best when</p>{section.works_best_when.map((t,i)=><p key={i} className="text-sm mb-1" style={{ color: t2 }}>· {t}</p>)}</>}
        {section.fails_when && <><p className="text-[13px] font-mono uppercase tracking-wider text-[#E40303] mb-2 mt-3">Fails when</p>{section.fails_when.map((t,i)=><p key={i} className="text-sm mb-1" style={{ color: t2 }}>· {t}</p>)}</>}
      </div>
    );
  };

  return (
    <div className="border-t" style={{ borderColor: bd }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group focus:outline-none">
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono font-bold flex-shrink-0" style={{ color: t3 }}>{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-2xl font-light group-hover:translate-x-1 transition-transform"
            style={{ fontFamily: "'Playfair Display', serif", color: t1 }}>{section.title}</h3>
        </div>
        {open ? <ChevronUp className="w-4 h-4" strokeWidth={1.5} style={{ color: t3 }} /> : <ChevronDown className="w-4 h-4" strokeWidth={1.5} style={{ color: t3 }} />}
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
  const { dark } = useTheme();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reading');
  const [stateMode, setStateMode] = useState('baseline');
  const [jyotishSynastry, setJyotishSynastry] = useState(null);
  const [sigil, setSigil] = useState(null);
  const [sigilLoading, setSigilLoading] = useState(false);
  const [sigilByMatch, setSigilByMatch] = useState({});
  const [myModes, setMyModes] = useState(null);
  const [theirModes, setTheirModes] = useState(null);
  const [modeTab, setModeTab] = useState('closeness');
  const [selectedMatchKey, setSelectedMatchKey] = useState(null);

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

  const handleGenerateSigil = async (forceRegen = false, matchKeyOverride = null) => {
    if (!data) return;
    const m = data.match || {};
    const key = matchKeyOverride || selectedMatchKey || m.primary_match_type;
    const variant = key === m.secondary_match_type ? 'secondary' : key === m.tertiary_match_type ? 'third' : 'primary';

    // Use local cache unless forced
    if (!forceRegen && sigilByMatch[key]) {
      setSigil(sigilByMatch[key]);
      return;
    }

    setSigilLoading(true);
    const theme = dark ? 'dark' : 'light';
    try {
      const result = await api.generateSynastrySignil(userId, modeTab, theme, forceRegen, variant, key || '');
      setSigil(result);
      setSigilByMatch(prev => ({ ...prev, [key]: result }));
    } catch (e) { toast.error('Generation failed. Try again.'); }
    finally { setSigilLoading(false); }
  };

  // Auto-generate sigil when data is ready (primary first)
  useEffect(() => {
    if (data && userId && !sigilLoading) {
      const primary = data?.match?.primary_match_type || null;
      if (primary && !sigilByMatch[primary]) handleGenerateSigil(false, primary);
    }
  }, [data, userId]); // eslint-disable-line

  // Keep selected match-type tab valid/clickable (primary/secondary/tertiary)
  useEffect(() => {
    if (!data) return;
    const m = data.match || {};
    const keys = [
      m.primary_match_type,
      data.secondary_display ? m.secondary_match_type : null,
      data.tertiary_display ? m.tertiary_match_type : null,
    ].filter(Boolean);
    if (!keys.length) return;
    if (!selectedMatchKey || !keys.includes(selectedMatchKey)) {
      setSelectedMatchKey(keys[0]);
    }
  }, [data, selectedMatchKey]);


  useEffect(() => {
    if (!data || !selectedMatchKey) return;
    if (sigilByMatch[selectedMatchKey]) {
      setSigil(sigilByMatch[selectedMatchKey]);
      return;
    }
    handleGenerateSigil(false, selectedMatchKey);
  }, [selectedMatchKey, data]); // eslint-disable-line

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
  const allTypes = [
    { key: matchTypeKey, display: matchType, primary: true },
    data.secondary_display && { key: match.secondary_match_type, display: data.secondary_display, primary: false },
    data.tertiary_display && { key: match.tertiary_match_type, display: data.tertiary_display, primary: false },
  ].filter(Boolean);
  const activeMatch = allTypes.find((x) => x.key === selectedMatchKey) || allTypes[0] || null;
  const activeMatchInfo = (data.all_match_info && activeMatch?.key && data.all_match_info[activeMatch.key])
    ? { ...matchInfo, ...data.all_match_info[activeMatch.key] }
    : matchInfo;
  const oneLine = pairReading?.sections?.find(s => s.id === 'one_line_truth')?.text || activeMatchInfo.tagline || '';

  // Extract dominant planets from section data
  const pureMech = pairReading?.sections?.find(s => s.id === 'pure_mechanics');
  const myDominant = pureMech?.person_a?.dominant || '';
  const theirDominant = pureMech?.person_b?.dominant || '';

  // Loop type from deeper patterns (it's an object {type, display, ...})
  const loopTypeObj = data.deeper_patterns?.loop_type || {};
  const loopType = loopTypeObj.display || (loopTypeObj.type || '').replace(/_/g, ' ');

  // Which name is A vs B
  const nameA = user?.display_name?.split(' ')[0] || 'You';
  const nameB = tu.display_name?.split(' ')[0] || 'Them';

  return (
    <div className={`min-h-screen ${dark ? 'bg-[#24211D]' : 'bg-[#F6F3ED]'}`}>
      <Navigation />
      <div className="max-w-[1100px] mx-auto px-6 lg:px-10">

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className={`flex items-center gap-1.5 text-[13px] transition-colors py-6 ${dark ? 'text-[#6B6560] hover:text-[#A8A29C]' : 'text-[#8C8882] hover:text-[#2D2A26]'}`}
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
                      <span className="text-[13px] font-mono text-[#8C8882]">{nameA}</span>
                      <span className="text-3xl font-mono" style={{ color: COLOR_A }}>{Math.round(myScore)}</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-[13px] font-mono uppercase tracking-wider mb-1" style={{ color: COLOR_A }}>{nameA}</p>
                        <p className="text-[13px] text-[#FAF8F4]/70">{meta.label} score derived from {meta.label === 'Intimacy' ? 'Venus, Moon & Mars' : meta.label === 'Friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                      </div>
                    </div>
                    <div className="text-center group relative cursor-help">
                      <p className="text-[13px] font-mono uppercase tracking-wider text-[#8C8882] border-b border-dotted border-[#8C8882]/40">{meta.label} gap</p>
                      <p className="text-lg font-mono text-[#2D2A26]">{Math.abs(Math.round(myScore - theirScore))}</p>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-[13px] font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{meta.label} Gap</p>
                        <p className="text-[13px] text-[#FAF8F4]/70 leading-relaxed">Difference between both scores. Under 10 = closely matched. Over 25 = different {meta.label.toLowerCase()} pacing.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 group relative cursor-help">
                      <span className="text-3xl font-mono" style={{ color: COLOR_B }}>{Math.round(theirScore)}</span>
                      <span className="text-[13px] font-mono text-[#8C8882]">{nameB}</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                        <p className="text-[13px] font-mono uppercase tracking-wider mb-1" style={{ color: COLOR_B }}>{nameB}</p>
                        <p className="text-[13px] text-[#FAF8F4]/70">{meta.label} score derived from {meta.label === 'Intimacy' ? 'Venus, Moon & Mars' : meta.label === 'Friendship' ? 'Jupiter, Mercury & Sun' : 'Saturn, Mercury & Mars'} planetary forces.</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <div className="flex flex-col items-center gap-2">
                <p className="text-[13px] font-mono text-[#8C8882]">{MODE_META[modeTab].desc}</p>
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
                    <p className="text-[13px] font-mono uppercase tracking-[0.2em] mb-3 transition-colors"
                      style={{ color: meta2.color }}>{meta2.label} Signal</p>
                    <div className="grid grid-cols-5 gap-3">
                      {signals2.map(b => {
                        const desc = descs2[b.key] || {};
                        return (
                          <div key={b.key} className="relative group cursor-help text-center">
                            <p className="text-[13px] font-mono text-[#8C8882] whitespace-nowrap mb-1 border-b border-dotted border-[#8C8882]/40 inline-block">{b.label}</p>
                            <p className="text-sm font-mono font-medium text-[#2D2A26] mb-1.5">{Math.round(indices?.[b.key] || 0)}</p>
                            <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${indices?.[b.key] || 0}%`, backgroundColor: b.color }} />
                            </div>
                            {desc.what && (
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2.5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                                <p className="text-[13px] font-mono uppercase tracking-wider mb-1" style={{ color: b.color }}>{b.label}</p>
                                <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed mb-2">{desc.what}</p>
                                <p className="text-[10px] font-mono text-[#FAF8F4]/40 uppercase tracking-wider mb-0.5">Vedic lens</p>
                                <p className="text-[13px] text-[#FAF8F4]/60">{desc.planets}</p>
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
            <FusionSignature
              indices={indices}
              mode={modeTab}
              centerType={activeMatch?.key || matchTypeKey}
              centerTooltip={{
                title: activeMatch?.display || matchType,
                description: activeMatchInfo?.description || activeMatchInfo?.feels_like || '',
                vedic: (VEDIC_TOOLTIP[modeTab] || VEDIC_TOOLTIP.closeness)?.planets || ''
              }}
              emptyA={!myModes?.modes?.[modeTab]?.description}
              emptyB={!theirModes?.modes?.[modeTab]?.description}
              dark={dark}
            />

            {/* 5. Dynamic card — bottom */}
            {matchType && (() => {
              const hasSigil = !!sigil?.image_base64;
              // For dark sigil: white text; for light sigil: dark text (same as no-sigil)
              const tc = hasSigil ? (dark ? {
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
                border:    'rgba(45,42,38,0.15)',
                track:     'rgba(45,42,38,0.12)',
                fill:      '#2D2A26',
                pillSecBg: 'rgba(250,248,244,0.65)',
                pillSecBorder: 'rgba(45,42,38,0.15)',
              }) : {
                primary:   '#2D2A26',
                secondary: '#5C5852',
                muted:     '#8C8882',
                border:    '#EAE5DD',
                track:     '#EAE5DD',
                fill:      '#2D2A26',
                pillSecBg: '#F6F3ED',
                pillSecBorder: '#EAE5DD',
              };
              return (
                <>
                <div className="mt-3 rounded-2xl overflow-hidden relative h-[430px]"
                  style={{
                    border: `1px solid ${tc.border}`,
                    ...(hasSigil ? {
                      backgroundImage: `url(data:image/png;base64,${sigil.image_base64})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    } : { background: '#FAF8F4' })
                  }}>
                  {/* Overlay for legibility — dark in dark mode, light in light mode */}
                  {hasSigil && (
                    <div className={`absolute inset-0 backdrop-blur-[1px] ${dark ? 'bg-black/65' : 'bg-white/55'}`} />
                  )}
                  <div className="relative z-10 px-5 py-4 space-y-3 h-full overflow-y-auto">
                    {activeMatchInfo.feels_like && (
                      <p className="min-h-[64px] flex items-start" style={{
                        fontFamily: "'Playfair Display', serif",
                        color: tc.primary,
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        lineHeight: 1.25,
                        letterSpacing: '-0.01em',
                        textShadow: hasSigil && dark ? '0 1px 8px rgba(0,0,0,0.6)' : 'none',
                      }}>{activeMatchInfo.feels_like}</p>
                    )}
                    {activeMatchInfo.description && (
                      <p className="text-sm leading-relaxed min-h-[66px]" style={{ color: tc.secondary }}>{activeMatchInfo.description}</p>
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
                        <div className="pt-3 space-y-3 min-h-[170px]" style={{ borderTop: `1px solid ${tc.border}` }}>
                          {/* 3-state toggle */}
                          <div className="flex gap-1">
                            {Object.entries(STATES).map(([k, s]) => (
                              <button key={k} onClick={() => setStateMode(k)}
                                className="flex-1 py-1.5 rounded-lg text-[13px] font-medium transition-all border focus:outline-none"
                                style={stateMode === k
                                  ? { backgroundColor: s.color, color: '#FAF8F4', borderColor: s.color }
                                  : { color: tc.muted, borderColor: tc.border, background: hasSigil ? (dark ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)') : 'transparent' }}>
                                {s.label}
                              </button>
                            ))}
                          </div>
                          <p className="text-[13px] font-mono italic" style={{ color: tc.muted }}>{sc.desc}</p>
                          <div>
                            <p className="text-[13px] font-mono uppercase tracking-wider mb-0.5" style={{ color: tc.muted }}>If you do one thing</p>
                            <p className="text-sm font-medium leading-relaxed italic" style={{ color: hasSigil ? tc.primary : sc.color, textShadow: hasSigil && dark ? '0 1px 4px rgba(0,0,0,0.5)' : 'none' }}>{cta}</p>
                          </div>
                        </div>
                      );
                    })()}
                    {matchInfo.meters && (
                      <div className="grid grid-cols-3 gap-2.5 pt-2.5 min-h-[86px]" style={{ borderTop: `1px solid ${tc.border}` }}>
                        {[
                          { k: 'ease',      desc: 'How naturally you flow together without friction or effort.' },
                          { k: 'growth',    desc: 'How much this dynamic challenges and expands both people.' },
                          { k: 'stability', desc: 'How reliable and grounded the connection is over time.' },
                        ].map(({ k, desc }) => {
                          const v = matchInfo.meters[k] || 0;
                          return (
                            <div key={k} className="relative group cursor-help">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[13px] font-mono uppercase border-b border-dotted" style={{ color: tc.muted, borderColor: tc.muted + '60' }}>{k}</span>
                                <span className="text-[13px] font-mono font-medium" style={{ color: tc.primary }}>{v}</span>
                              </div>
                              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: tc.track }}>
                                <div className="h-full rounded-full" style={{ width: `${v}%`, background: tc.fill }} />
                              </div>
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-44 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-xl">
                                <p className="text-[13px] font-mono uppercase tracking-wider text-[#FAF8F4]/60 mb-1">{k}</p>
                                <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed">{desc}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Match type banner — below card, ordered primary → secondary → tertiary ── */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {allTypes.map((mt, i) => {
                    const isActive = activeMatch?.key === mt.key;
                    return (
                      <button
                        key={mt.key}
                        type="button"
                        onClick={() => setSelectedMatchKey(mt.key)}
                        className="flex items-center gap-1.5 rounded-full transition-all"
                        style={isActive ? {
                          background: '#2D2A26',
                          color: '#FAF8F4',
                          padding: '5px 12px 5px 10px',
                          fontSize: '0.8125rem',
                          fontWeight: 500,
                        } : {
                          border: '1px solid #EAE5DD',
                          color: '#5C5852',
                          background: '#F6F3ED',
                          padding: '4px 10px 4px 8px',
                          fontSize: '0.75rem',
                          fontWeight: 400,
                        }}>
                        <ArchetypeSymbol type={mt.key} size={isActive ? 11 : 10} color={isActive ? '#FAF8F4' : '#8C8882'} />
                        <span>{mt.display}</span>
                      </button>
                    );
                  })}
                </div>
                </>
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
              <p className="text-sm font-light mx-auto max-w-xl rounded-lg px-3 py-1.5"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: dark ? '#F3EEE7' : '#2D2A26',
                  background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(45,42,38,0.08)'
                }}>
                {oneLine}
              </p>
            </div>
          )}
        </section>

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
                <p className="text-[13px] font-mono uppercase tracking-[0.3em]" style={{ color: meta.color }}>Dual Perception — how each sees the other</p>
              </div>
              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DD]">
                {[{ label: frame.aLabel, data: psychSection.a_perceives_b }, { label: frame.bLabel, data: psychSection.b_perceives_a }].map((side, i) => (
                  <div key={i} className="p-5">
                    <p className="text-sm font-mono leading-relaxed mb-3" style={{ color: dark ? '#A8A29C' : '#5C5852' }}>{side.label}</p>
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
        <div className={`flex items-center gap-1 pb-4 border-b mb-2 ${dark ? 'border-[#2D2A26]' : 'border-[#EAE5DD]'}`}>
          {[{ id: 'reading', label: 'Pair Reading' }, { id: 'indices', label: 'Planetary Forces' }, { id: 'vedic', label: 'Vedic Astrology Reading' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all ${
                activeTab === tab.id
                  ? dark ? 'bg-[#FAF8F4]/15 text-[#FAF8F4]' : 'bg-[#2D2A26] text-[#FAF8F4]'
                  : dark ? 'text-[#A8A29C] hover:text-[#FAF8F4]' : 'text-[#5C5852] hover:text-[#2D2A26]'
              }`}>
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
              <div
                className="rounded-2xl p-10 text-center my-10 border"
                style={{
                  background: dark ? '#2D2A26' : '#F4EFE7',
                  borderColor: dark ? '#3A3530' : '#DDD2C3'
                }}
              >
                <p className="text-[13px] font-mono uppercase tracking-[0.35em] mb-4" style={{ color: dark ? '#FAF8F4' : '#2D2A26' }}>One-Line Truth</p>
                <p className="text-xl md:text-2xl font-light leading-relaxed max-w-lg mx-auto"
                  style={{ fontFamily: "'Playfair Display', serif", color: dark ? '#FAF8F4' : '#2D2A26' }}>{oneLine}</p>
              </div>
            )}
            <p className="text-center text-[13px] font-mono text-[#C0B8B0] pb-10">Pure mechanics · {matchType} · Prism Engine v2</p>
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
                    <p className="text-[13px] text-[#8C8882] mb-4">{t('match_detail.synastry_desc')}</p>
                    <SynastryChart chartA={data.my_chart} chartB={data.target_chart} nameA={nameA} nameB={nameB} size={370} />
                  </div>
                )}
                {data.my_forces && data.target_forces && (
                  <div>
                    <p className="text-sm font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">Planetary Force Web</p>
                    <p className="text-[13px] text-[#8C8882] mb-4">9 planetary forces overlaid — the gap between shapes is the structural difference.</p>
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
                    <span className="text-[13px] text-[#8C8882] w-28 text-right capitalize cursor-help border-b border-dotted border-transparent group-hover:border-[#8C8882] transition-colors">
                      {t(`indices.${idx.key}`, { defaultValue: idx.key })}
                    </span>
                    <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
                    </div>
                    <span className="text-[13px] font-mono text-[#5C5852] w-8 text-right">{Math.round(idx.val || 0)}</span>
                    {tipObj.what && (
                      <div className="absolute left-28 -top-1 z-20 ml-2 w-72 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl" style={{ bottom: 'auto', top: '-100px' }}>
                        <p className="text-[13px] font-medium mb-2">{tipObj.what}</p>
                        <p className="text-[13px] text-[#FAF8F4]/40 uppercase tracking-wider mb-1">Computed from</p>
                        <p className="text-[13px] text-[#FAF8F4]/70 mb-2">{tipObj.how}</p>
                        <p className="text-[13px] text-[#FAF8F4]/50 italic">{tipObj.reads}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Strengths + Risks */}
            {(data.deeper_patterns?.what_strengthens?.length > 0 || data.deeper_patterns?.what_weakens?.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-[#2D9B2D]/20 rounded-xl p-5">
                  <p className="text-[13px] font-mono uppercase tracking-widest text-[#2D9B2D] mb-3">{t('match_detail.what_feels_steady')}</p>
                  {data.deeper_patterns?.what_strengthens?.map((s, i) => <p key={i} className="text-sm text-[#5C5852] mb-1.5">· {s}</p>)}
                </div>
                <div className="border border-[#E40303]/20 rounded-xl p-5">
                  <p className="text-[13px] font-mono uppercase tracking-widest text-[#E40303] mb-3">{t('match_detail.where_tension')}</p>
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
