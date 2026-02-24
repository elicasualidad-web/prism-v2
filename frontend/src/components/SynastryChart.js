/**
 * SynastryChart v5
 * - Custom planet symbol icons inside planet circles
 * - Hover tooltips: planets, zodiac signs, aspect color legend
 * - Aspect lines cross through center
 * - Expandable aspect list
 * - React 19 safe (dangerouslySetInnerHTML for dynamic SVG)
 */
import { useState, useRef } from 'react';

// ── Data ──────────────────────────────────────────────────────────────────────

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];

const SIGN_INFO = [
  { name:'Aries',       element:'Fire',  ruler:'Mars',    quality:'Cardinal', traits:'Bold, pioneering, impulsive, self-starting' },
  { name:'Taurus',      element:'Earth', ruler:'Venus',   quality:'Fixed',    traits:'Steady, sensual, loyal, resistant to change' },
  { name:'Gemini',      element:'Air',   ruler:'Mercury', quality:'Mutable',  traits:'Curious, adaptable, witty, dual-natured' },
  { name:'Cancer',      element:'Water', ruler:'Moon',    quality:'Cardinal', traits:'Nurturing, intuitive, protective, emotionally deep' },
  { name:'Leo',         element:'Fire',  ruler:'Sun',     quality:'Fixed',    traits:'Confident, generous, dramatic, craves recognition' },
  { name:'Virgo',       element:'Earth', ruler:'Mercury', quality:'Mutable',  traits:'Analytical, precise, helpful, quietly perfectionistic' },
  { name:'Libra',       element:'Air',   ruler:'Venus',   quality:'Cardinal', traits:'Harmonious, fair, social, avoids conflict' },
  { name:'Scorpio',     element:'Water', ruler:'Mars',    quality:'Fixed',    traits:'Intense, perceptive, magnetic, guards its depth' },
  { name:'Sagittarius', element:'Fire',  ruler:'Jupiter', quality:'Mutable',  traits:'Adventurous, philosophical, blunt, freedom-seeking' },
  { name:'Capricorn',   element:'Earth', ruler:'Saturn',  quality:'Cardinal', traits:'Ambitious, disciplined, strategic, long-game builder' },
  { name:'Aquarius',    element:'Air',   ruler:'Saturn',  quality:'Fixed',    traits:'Innovative, independent, humanitarian, emotionally cool' },
  { name:'Pisces',      element:'Water', ruler:'Jupiter', quality:'Mutable',  traits:'Empathic, imaginative, boundless, absorbs others easily' },
];

const ELEMENT_COLOR = { Fire:'#F87171', Earth:'#86EFAC', Air:'#93C5FD', Water:'#67E8F9' };

const PLANET_INFO = {
  Sun:     { sym:'☉', domain:'Identity & Ego',      desc:'Core self, vitality, life purpose — how you shine' },
  Moon:    { sym:'☽', domain:'Emotion & Need',       desc:'Instinct, inner world, what you need to feel safe' },
  Mercury: { sym:'☿', domain:'Mind & Voice',         desc:'Thinking, speaking, processing, how you communicate' },
  Venus:   { sym:'♀', domain:'Love & Value',         desc:'Attraction, pleasure, beauty — what you desire and cherish' },
  Mars:    { sym:'♂', domain:'Drive & Fire',         desc:'Desire, action, assertion — how you pursue what you want' },
  Jupiter: { sym:'♃', domain:'Growth & Wisdom',      desc:'Expansion, luck, meaning — where you are naturally gifted' },
  Saturn:  { sym:'♄', domain:'Structure & Mastery',  desc:'Discipline, limits, lessons — how you build lasting things' },
  Rahu:    { sym:'☊', domain:'North Node — Destiny', desc:'Soul direction, karmic growth, what to embrace and become' },
  Ketu:    { sym:'☋', domain:'South Node — Past',    desc:'Karmic past, natural gifts — what to integrate and release' },
};

const SIGN_NAMES_LOCAL = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];

// Classical zodiac glyphs — accurately traced traditional symbols, centered, fits ±8
const SIGN_PATHS = [
  // ♈ Aries: vertical stem with two horn arcs curving outward
  "M0,7 L0,-1 M-1,-1 A3.5,3.5,0,0,1,-6.5,3 M1,-1 A3.5,3.5,0,0,0,6.5,3",
  // ♉ Taurus: full circle with upper crescent arch (touching circle at ±90°)
  "M0,5.5 A4.5,4.5,0,1,0,0.01,5.5 M-4.5,1 A4.5,4.5,0,0,0,4.5,1",
  // ♊ Gemini: two vertical columns with top and bottom horizontal bars
  "M-4,-7 L-4,7 M4,-7 L4,7 M-4,-7 L4,-7 M-4,7 L4,7",
  // ♋ Cancer: two opposing semicircles (classic 69 motif)
  "M-1.5,-5.5 A5,5,0,0,0,-1.5,5.5 M1.5,-5.5 A5,5,0,0,1,1.5,5.5",
  // ♌ Leo: near-complete circle with curved mane tail exiting right
  "M5,-1 A5,5,0,1,1,5,1 C5.5,4.5,8,7,5,7",
  // ♍ Virgo: three downward strokes (m-shape) with hooked final loop
  "M-6,-7 L-6,5 Q-6,7,-3,7 Q0,7,0,5 L0,-7 M0,5 Q0,7,3,7 Q6,6.5,6,3.5",
  // ♎ Libra: dome arch resting on a horizontal baseline
  "M-7,5.5 L7,5.5 M-5,0.5 A5.5,5.5,0,0,0,5,0.5",
  // ♏ Scorpio: m-shape with upward-right arrow stinger
  "M-6,-7 L-6,5 Q-6,7,-3,7 Q0,7,0,5 L0,-7 M0,5 Q0,7,3,7 Q5.5,6.5,5.5,3.5 L8,6.5",
  // ♐ Sagittarius: diagonal line with arrowhead (upper-right) and crossbar
  "M-7,7 L6,-6 M0.5,-6 L6,-6 L6,-0.5",
  // ♑ Capricorn: left arm rising to peak, right arm loops into a D-circle
  "M-6,1.5 L0,-6 C2,-6,5.5,-4,5.5,1 C5.5,5,2,7.5,-1,6",
  // ♒ Aquarius: two undulating parallel zigzag waves
  "M-7,-2 Q-3.5,-7,0,-2 Q3.5,3,7,-2 M-7,2 Q-3.5,-3,0,2 Q3.5,7,7,2",
  // ♓ Pisces: two outward C-arcs connected by a center horizontal bar
  "M-5,-7 C2.5,-1,-2.5,1,-5,7 M5,-7 C-2.5,-1,2.5,1,5,7 M-5,0 L5,0",
];

// Unicode planet symbols — centered via SVG text (works in dangerouslySetInnerHTML)
const P_SYM = {
  Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂',
  Jupiter:'♃', Saturn:'♄', Rahu:'☊', Ketu:'☋',
};

const COLOR_A = '#8B5CF6';
const COLOR_B = '#F59E0B';
const BELT    = '#2D2926';
const RING_BG = '#1F1C1A';
const DIVIDER = '#4A4540';
const SIGN_ACCENT = '#FAF8F4';
const SIGN_DIM    = '#7A7268';

const ASPECTS = [
  { name:'Conjunction', orb:10, color:'#FFE040', dash:'',    width:1.6, symbol:'☌', meaning:'Same position — planets merge and amplify each other. Intense unity.' },
  { name:'Trine',       orb:8,  color:'#4ADE80', dash:'6,4', width:1.1, symbol:'△', meaning:'120° apart — natural flow and ease. Gifts that come without friction.' },
  { name:'Sextile',     orb:6,  color:'#38BDF8', dash:'3,5', width:0.9, symbol:'✶', meaning:'60° apart — opportunity and mild harmony. Connection that rewards effort.' },
  { name:'Square',      orb:6,  color:'#F87171', dash:'4,3', width:1.1, symbol:'□', meaning:'90° apart — tension and friction. Growth forced through challenge.' },
  { name:'Opposition',  orb:8,  color:'#F472B6', dash:'8,3', width:1.2, symbol:'☍', meaning:'180° apart — polar tension. A mirror dynamic requiring conscious balance.' },
];

// ── Math ──────────────────────────────────────────────────────────────────────

function getAspect(lon1, lon2) {
  let diff = Math.abs(lon1 - lon2) % 360;
  if (diff > 180) diff = 360 - diff;
  for (const asp of ASPECTS) {
    const targets = asp.name==='Trine'?[120]:asp.name==='Sextile'?[60]:asp.name==='Square'?[90]:asp.name==='Opposition'?[180]:[0];
    for (const t of targets) if (Math.abs(diff-t) <= asp.orb) return { ...asp, exact: diff };
  }
  return null;
}

function pol(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function spreadPlanets(planets, toAng) {
  const ps = planets.map(p => ({ ...p, ang: toAng(p.longitude) })).sort((a,b) => a.ang - b.ang);
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < ps.length; i++) {
      const j = (i+1) % ps.length;
      const gap = (ps[j].ang - ps[i].ang + 360) % 360;
      if (gap < 16 && gap > 0) {
        ps[i].ang = (ps[i].ang - (16-gap)/2 + 360) % 360;
        ps[j].ang = (ps[j].ang + (16-gap)/2) % 360;
      }
    }
  }
  return ps;
}

// ── Dynamic SVG builder ───────────────────────────────────────────────────────

function buildDynamicSVG({ psA, psB, crossAspects, L, cx, cy, Rout, Rbelt, RpA, RpB }) {
  let s = '';

  // Sign belt
  for (let i = 0; i < 12; i++) {
    const signIdx = (i + L) % 12;
    const pathD = SIGN_PATHS[signIdx] || '';
    const startAng = i * 30;
    const midAng = startAng + 15;
    const [x1, y1] = pol(cx, cy, Rbelt, startAng);
    const [x2, y2] = pol(cx, cy, Rout, startAng);
    const [lx, ly] = pol(cx, cy, (Rout + Rbelt) / 2, midAng);
    const isAsc = i === 0;
    const strokeC = isAsc ? SIGN_ACCENT : SIGN_DIM;
    const sw = isAsc ? '1.8' : '1.3';
    const sc = isAsc ? 0.80 : 0.67;  // slightly smaller to fit new paths cleanly
    s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${DIVIDER}" stroke-width="1"/>`;
    s += `<g transform="translate(${lx.toFixed(2)},${ly.toFixed(2)}) scale(${sc})">`;
    s += `<path d="${pathD}" fill="none" stroke="${strokeC}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `</g>`;
  }

  // Aspect lines — go from planet A to planet B, crossing through center
  for (const { a, b, asp } of crossAspects) {
    const [ax, ay] = pol(cx, cy, RpA, a.ang);
    const [bx, by] = pol(cx, cy, RpB, b.ang);
    const da = asp.dash ? ` stroke-dasharray="${asp.dash}"` : '';
    s += `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${asp.color}" stroke-width="${asp.width}" stroke-opacity="0.6"${da}/>`;
  }

  // Person A planets — Unicode symbol perfectly centered inside circle
  for (const p of psA) {
    const [px, py] = pol(cx, cy, RpA, p.ang);
    const sym = P_SYM[p.name] || '○';
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="14" fill="${COLOR_A}" fill-opacity="0.15"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="9" fill="${COLOR_A}" stroke="#FAF8F4" stroke-width="1.2" stroke-opacity="0.5"/>`;
    s += `<text x="${px.toFixed(2)}" y="${py.toFixed(2)}" text-anchor="middle" dy="0.38em" font-size="11" fill="white" font-family="Georgia,'Times New Roman',serif">${sym}</text>`;
  }

  // Person B planets — Unicode symbol perfectly centered inside circle
  for (const p of psB) {
    const [px, py] = pol(cx, cy, RpB, p.ang);
    const sym = P_SYM[p.name] || '○';
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="14" fill="${COLOR_B}" fill-opacity="0.15"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="9" fill="${COLOR_B}" stroke="#FAF8F4" stroke-width="1.2" stroke-opacity="0.5"/>`;
    s += `<text x="${px.toFixed(2)}" y="${py.toFixed(2)}" text-anchor="middle" dy="0.38em" font-size="11" fill="white" font-family="Georgia,'Times New Roman',serif">${sym}</text>`;
  }

  return s;
}

// ── Tooltip Components ────────────────────────────────────────────────────────

function Tooltip({ tip }) {
  if (!tip) return null;
  const style = {
    position: 'fixed',
    left: Math.min(tip.cx + 14, window.innerWidth - 220),
    top: tip.cy - 10,
    zIndex: 9999,
    pointerEvents: 'none',
  };

  if (tip.type === 'planet') {
    const info = PLANET_INFO[tip.name] || {};
    const signInfo = SIGN_INFO[tip.sign] || {};
    const elColor = ELEMENT_COLOR[signInfo.element] || '#FAF8F4';
    return (
      <div style={style} className="bg-[#1A1816] border border-[#3A3733] rounded-xl px-4 py-3 shadow-2xl w-52">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-mono" style={{ color: tip.color }}>{info.sym || '○'}</span>
          <div>
            <p className="text-[11px] font-semibold text-[#FAF8F4] leading-none">{tip.name}</p>
            <p className="text-[9px] font-mono text-[#6C6862] mt-0.5">{tip.person}</p>
          </div>
        </div>
        <p className="text-[9px] font-mono uppercase tracking-wider mb-1" style={{ color: tip.color }}>{info.domain}</p>
        <p className="text-[10px] text-[#A09890] leading-relaxed">{info.desc}</p>
        <div className="mt-2 pt-2 border-t border-[#2A2724] flex items-center gap-2">
          <span className="text-[8px] font-mono text-[#5C5852]">in</span>
          <span className="text-[9px] font-mono" style={{ color: elColor }}>{signInfo.name || '—'}</span>
          <span className="text-[8px] font-mono text-[#5C5852]">H{tip.house}</span>
        </div>
      </div>
    );
  }

  if (tip.type === 'sign') {
    const info = SIGN_INFO[tip.signIdx] || {};
    const elColor = ELEMENT_COLOR[info.element] || '#FAF8F4';
    const pathD = SIGN_PATHS[tip.signIdx] || '';
    return (
      <div style={style} className="bg-[#1A1816] border border-[#3A3733] rounded-xl px-4 py-3 shadow-2xl w-56">
        <div className="flex items-start gap-2">
          {/* Left: sign info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded flex-shrink-0" style={{ color: elColor, backgroundColor: elColor + '20' }}>{info.element}</span>
              <p className="text-[11px] font-semibold text-[#FAF8F4] truncate">{info.name}</p>
            </div>
            <div className="flex gap-3 mb-2">
              <div><p className="text-[8px] text-[#5C5852] font-mono">Ruler</p><p className="text-[9px] text-[#A09890]">{info.ruler}</p></div>
              <div><p className="text-[8px] text-[#5C5852] font-mono">Mode</p><p className="text-[9px] text-[#A09890]">{info.quality}</p></div>
            </div>
            <p className="text-[10px] text-[#8C8882] leading-relaxed italic">{info.traits}</p>
          </div>
          {/* Right: zodiac icon */}
          {pathD && (
            <div className="flex-shrink-0 flex items-center justify-center rounded-lg border border-[#3A3733]"
              style={{ width: 48, height: 48, backgroundColor: elColor + '10' }}>
              <svg width={32} height={32} viewBox="-12 -12 24 24">
                <path d={pathD} fill="none" stroke={elColor} strokeWidth="1.6"
                  strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
              </svg>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tip.type === 'aspect') {
    return (
      <div style={style} className="bg-[#1A1816] border border-[#3A3733] rounded-xl px-4 py-3 shadow-2xl w-52">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm" style={{ color: tip.color }}>{tip.symbol}</span>
          <p className="text-[11px] font-semibold text-[#FAF8F4]">{tip.name}</p>
        </div>
        <p className="text-[10px] text-[#A09890] leading-relaxed">{tip.meaning}</p>
      </div>
    );
  }

  return null;
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function SynastryChart({ chartA, chartB, nameA = 'You', nameB = 'Them', size = 370 }) {
  const [showAll, setShowAll] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const svgRef = useRef(null);

  if (!chartA?.planets?.length || !chartB?.planets?.length) return null;

  const L = chartA.lagna_sign ?? 0;
  const toAng = (lon) => ((lon - L * 30 + 360) % 360);

  const psA = spreadPlanets(chartA.planets, toAng);
  const psB = spreadPlanets(chartB.planets, toAng);

  const cx = size / 2, cy = size / 2;
  const Rout    = size / 2 - 4;
  const Rbelt   = Rout - 34;
  const RpA     = Rbelt - 28;
  const RpB     = Rbelt - 60;
  const Rcenter = RpB - 22;

  const crossAspects = [];
  for (const a of psA) {
    for (const b of psB) {
      const asp = getAspect(a.longitude, b.longitude);
      if (asp) crossAspects.push({ a, b, asp });
    }
  }

  const dynamicSVG = buildDynamicSVG({ psA, psB, crossAspects, L, cx, cy, Rout, Rbelt, RpA, RpB });

  // ── Hover detection ──
  const handleMove = (e) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scale = size / rect.width;
    const mx = (e.clientX - rect.left) * scale;
    const my = (e.clientY - rect.top) * scale;

    // Planets A
    for (const p of psA) {
      const [px, py] = pol(cx, cy, RpA, p.ang);
      if ((mx-px)**2 + (my-py)**2 < 18**2) {
        setTooltip({ type:'planet', name:p.name, person:nameA, sign:p.sign, house:p.house, degree:p.degree, color:COLOR_A, cx:e.clientX, cy:e.clientY });
        return;
      }
    }
    // Planets B
    for (const p of psB) {
      const [px, py] = pol(cx, cy, RpB, p.ang);
      if ((mx-px)**2 + (my-py)**2 < 18**2) {
        setTooltip({ type:'planet', name:p.name, person:nameB, sign:p.sign, house:p.house, degree:p.degree, color:COLOR_B, cx:e.clientX, cy:e.clientY });
        return;
      }
    }
    // Zodiac belt
    const dist = Math.sqrt((mx-cx)**2 + (my-cy)**2);
    if (dist > Rbelt - 4 && dist < Rout + 4) {
      const angle = ((Math.atan2(my - cy, mx - cx) * 180 / Math.PI + 90) + 360) % 360;
      const slot = Math.floor(angle / 30);
      const signIdx = (slot + L) % 12;
      setTooltip({ type:'sign', signIdx, cx:e.clientX, cy:e.clientY });
      return;
    }
    setTooltip(null);
  };

  const visibleAspects = showAll ? crossAspects : crossAspects.slice(0, 8);
  const extra = crossAspects.length - 8;

  return (
    <div data-testid="synastry-chart" className="relative">
      {/* Legend */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLOR_A }} />
            <span className="text-[10px] font-mono text-[#8C8882]">{nameA}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLOR_B }} />
            <span className="text-[10px] font-mono text-[#8C8882]">{nameB}</span>
          </div>
        </div>
        <span className="text-[9px] font-mono text-[#5C5852]">{crossAspects.length} aspect{crossAspects.length !== 1 ? 's' : ''}</span>
      </div>

      {/* SVG */}
      <div className="mx-auto w-full" style={{ maxWidth: size }}>
        <svg
          ref={svgRef}
          width="100%"
          viewBox={`0 0 ${size} ${size}`}
          style={{ display: 'block', cursor: 'crosshair' }}
          onMouseMove={handleMove}
          onMouseLeave={() => setTooltip(null)}
        >
          <defs>
            <radialGradient id="sc-bg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2A2520" />
              <stop offset="100%" stopColor="#111009" />
            </radialGradient>
          </defs>

          {/* Background */}
          <circle cx={cx} cy={cy} r={Rout}  fill="url(#sc-bg)" />
          <circle cx={cx} cy={cy} r={Rout}  fill={BELT} />
          <circle cx={cx} cy={cy} r={Rbelt} fill={RING_BG} />
          <circle cx={cx} cy={cy} r={Rout}  fill="none" stroke={DIVIDER} strokeWidth={1} />
          <circle cx={cx} cy={cy} r={Rbelt} fill="none" stroke={DIVIDER} strokeWidth={1} />

          {/* Inner field — before dynamic SVG so aspect lines cross through it */}
          <circle cx={cx} cy={cy} r={Rcenter} fill="#151210" />
          <circle cx={cx} cy={cy} r={Rcenter} fill="none" stroke={DIVIDER} strokeWidth={0.5} />

          {/* All dynamic content */}
          <g dangerouslySetInnerHTML={{ __html: dynamicSVG }} />

          {/* Orbit rings on top of planets */}
          <circle cx={cx} cy={cy} r={RpA} fill="none" stroke={COLOR_A} strokeWidth={0.8} strokeOpacity={0.2} strokeDasharray="3,6" />
          <circle cx={cx} cy={cy} r={RpB} fill="none" stroke={COLOR_B} strokeWidth={0.8} strokeOpacity={0.2} strokeDasharray="3,6" />

          {/* ASC label only — no line */}
          <text x={cx} y={cy - Rout + 14} textAnchor="middle" fontSize={8} fill="#FAF8F4" fontWeight="700" fontFamily="monospace" opacity={0.55}>ASC</text>
        </svg>
      </div>

      {/* Aspect color legend with hover */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 px-1 mb-2">
        {ASPECTS.map(asp => (
          <button
            key={asp.name}
            className="flex items-center gap-1.5 group"
            onMouseEnter={(e) => setTooltip({ type:'aspect', name:asp.name, symbol:asp.symbol, meaning:asp.meaning, color:asp.color, cx:e.clientX, cy:e.clientY })}
            onMouseLeave={() => setTooltip(null)}
          >
            <div className="w-5 h-0.5 rounded-full flex-shrink-0" style={{ backgroundColor: asp.color }} />
            <span className="text-[8px] font-mono text-[#6C6862] group-hover:text-[#A09890] transition-colors">{asp.name}</span>
          </button>
        ))}
      </div>

      {/* Aspect list */}
      {crossAspects.length > 0 && (
        <div className="px-1">
          <div className="space-y-1">
            {visibleAspects.map(({ a, b, asp }, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[9px] font-mono w-3 flex-shrink-0" style={{ color: asp.color }}>{asp.symbol}</span>
                <span className="text-[9px] text-[#8C8882] font-mono">
                  {nameA} <span className="text-[#6C6862]">{a.name}</span> {asp.name.toLowerCase()} {nameB} <span className="text-[#6C6862]">{b.name}</span>
                  <span className="text-[#5C5852] ml-1">({asp.exact?.toFixed(1)}°)</span>
                </span>
              </div>
            ))}
          </div>
          {extra > 0 && !showAll && (
            <button onClick={() => setShowAll(true)}
              className="mt-2 text-[9px] font-mono text-[#5C5852] hover:text-[#A09890] transition-colors flex items-center gap-1">
              <span>+{extra} more</span>
              <span className="opacity-50">→</span>
            </button>
          )}
          {showAll && extra > 0 && (
            <button onClick={() => setShowAll(false)}
              className="mt-2 text-[9px] font-mono text-[#5C5852] hover:text-[#8C8882] transition-colors">
              ↑ collapse
            </button>
          )}
        </div>
      )}

      {/* Floating tooltip */}
      <Tooltip tip={tooltip} />
    </div>
  );
}
