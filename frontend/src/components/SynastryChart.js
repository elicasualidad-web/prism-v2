/**
 * SynastryChart v4
 * - React 19 safe (dangerouslySetInnerHTML for dynamic SVG)
 * - Aspect lines cross through center inner circle
 * - Custom SVG path zodiac icons
 * - Expandable aspect list
 */
import { useState } from 'react';

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const signName = (idx) => SIGN_NAMES[((idx % 12) + 12) % 12] || '?';

// Custom SVG path icons for each zodiac sign (in -8..8 coord space, stroke only)
const SIGN_PATHS = [
  "M-5,6 C-5,3,-7,-2,0,-5 C7,-2,5,3,5,6",                                         // 0  Aries
  "M0,6 A5.5,5.5,0,1,0,0.01,6 M-3.5,0 C-5,-6,5,-6,3.5,0",                         // 1  Taurus
  "M-5,-6 L-5,6 M5,-6 L5,6 M-5,-6 L5,-6 M-5,6 L5,6",                               // 2  Gemini
  "M1.5,0 A4,4,0,1,1,7,0 M-1.5,0 A4,4,0,1,0,-7,0",                                // 3  Cancer
  "M-0.5,1 A5,5,0,1,0,5,0 C7.5,0,7.5,6,4.5,6",                                    // 4  Leo
  "M-6,-6 L-6,5 Q-6,7,-3,7 Q0,7,0,5 L0,-6 M0,5 Q0,7,3,7 Q6,6,6,3",               // 5  Virgo
  "M-7,4 L7,4 M-5,-1 A5.5,5.5,0,0,1,5,-1",                                         // 6  Libra
  "M-6,-6 L-6,5 Q-6,7,-3,7 Q0,7,0,5 L0,-6 M0,5 Q0,7,3,7 Q5.5,5,5.5,2 L8.5,5",   // 7  Scorpio
  "M-6,6 L6,-6 M1,-6 L6,-6 L6,-1",                                                  // 8  Sagittarius
  "M-6,-4 C-2,2,2,2,0,6 C-2,8,-3,6,-2,4 C-1,2,2,2.5,3,0 C5,-5,3,-7,0,-6",        // 9  Capricorn
  "M-7,-2 Q-3.5,-7,0,-2 Q3.5,3,7,-2 M-7,2 Q-3.5,-3,0,2 Q3.5,7,7,2",              // 10 Aquarius
  "M-5,-7 C1,-1,-1,1,-5,7 M5,-7 C-1,-1,1,1,5,7 M-5,0 L5,0",                       // 11 Pisces
];

const COLOR_A = '#8B5CF6';
const COLOR_B = '#F59E0B';
const BELT    = '#2D2926';
const RING_BG = '#1F1C1A';
const DIVIDER = '#4A4540';
const SIGN_ACCENT = '#FAF8F4';
const SIGN_DIM    = '#8A8078';

const ASPECTS = [
  { name: 'Conjunction', orb: 10, color: '#FFE040', dash: '',    width: 1.6, symbol: '☌' },
  { name: 'Trine',       orb: 8,  color: '#4ADE80', dash: '6,4', width: 1.1, symbol: '△' },
  { name: 'Sextile',     orb: 6,  color: '#38BDF8', dash: '3,5', width: 0.9, symbol: '✶' },
  { name: 'Square',      orb: 6,  color: '#F87171', dash: '4,3', width: 1.1, symbol: '□' },
  { name: 'Opposition',  orb: 8,  color: '#F472B6', dash: '8,3', width: 1.2, symbol: '☍' },
];

function getAspect(lon1, lon2) {
  let diff = Math.abs(lon1 - lon2) % 360;
  if (diff > 180) diff = 360 - diff;
  for (const asp of ASPECTS) {
    const targets = asp.name === 'Trine' ? [120] : asp.name === 'Sextile' ? [60] : asp.name === 'Square' ? [90] : asp.name === 'Opposition' ? [180] : [0];
    for (const t of targets) {
      if (Math.abs(diff - t) <= asp.orb) return { ...asp, exact: diff };
    }
  }
  return null;
}

function pol(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function spreadPlanets(planets, toAng) {
  const ps = planets.map(p => ({ ...p, ang: toAng(p.longitude) })).sort((a, b) => a.ang - b.ang);
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < ps.length; i++) {
      const j = (i + 1) % ps.length;
      const gap = (ps[j].ang - ps[i].ang + 360) % 360;
      if (gap < 16 && gap > 0) {
        ps[i].ang = (ps[i].ang - (16 - gap) / 2 + 360) % 360;
        ps[j].ang = (ps[j].ang + (16 - gap) / 2) % 360;
      }
    }
  }
  return ps;
}

function buildDynamicSVG({ psA, psB, crossAspects, L, cx, cy, Rout, Rbelt, RpA, RpB }) {
  let s = '';

  // ── Sign belt: custom path icons + dividers ──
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
    // Divider line
    s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${DIVIDER}" stroke-width="1"/>`;
    // Custom sign icon (scaled path centered at belt midpoint)
    const scale = isAsc ? 0.85 : 0.72;
    s += `<g transform="translate(${lx.toFixed(2)},${ly.toFixed(2)}) scale(${scale})">`;
    s += `<path d="${pathD}" fill="none" stroke="${strokeC}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `</g>`;
  }

  // ── Aspect lines — drawn through inner field ──
  // Each line goes from planet A pos to planet B pos (chord through interior)
  for (const { a, b, asp } of crossAspects) {
    const [ax, ay] = pol(cx, cy, RpA, a.ang);
    const [bx, by] = pol(cx, cy, RpB, b.ang);
    const da = asp.dash ? ` stroke-dasharray="${asp.dash}"` : '';
    s += `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${asp.color}" stroke-width="${asp.width}" stroke-opacity="0.65"${da}/>`;
  }

  // ── Person A planets (outer orbit) ──
  for (const p of psA) {
    const [px, py] = pol(cx, cy, RpA, p.ang);
    const lbl = (p.name || '').slice(0, 3);
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="12" fill="${COLOR_A}" fill-opacity="0.18"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="7" fill="${COLOR_A}" stroke="#FAF8F4" stroke-width="1.5" stroke-opacity="0.75"/>`;
    s += `<text x="${px.toFixed(2)}" y="${(py + 21).toFixed(2)}" text-anchor="middle" font-size="10" fill="${COLOR_A}" font-weight="700">${lbl}</text>`;
  }

  // ── Person B planets (inner orbit) ──
  for (const p of psB) {
    const [px, py] = pol(cx, cy, RpB, p.ang);
    const lbl = (p.name || '').slice(0, 3);
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="12" fill="${COLOR_B}" fill-opacity="0.18"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="7" fill="${COLOR_B}" stroke="#FAF8F4" stroke-width="1.5" stroke-opacity="0.75"/>`;
    s += `<text x="${px.toFixed(2)}" y="${(py + 21).toFixed(2)}" text-anchor="middle" font-size="10" fill="${COLOR_B}" font-weight="700">${lbl}</text>`;
  }

  return s;
}

export default function SynastryChart({ chartA, chartB, nameA = 'You', nameB = 'Them', size = 370 }) {
  const [showAll, setShowAll] = useState(false);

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

  const visibleAspects = showAll ? crossAspects : crossAspects.slice(0, 8);
  const extra = crossAspects.length - 8;

  return (
    <div data-testid="synastry-chart">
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
        <span className="text-[9px] font-mono text-[#5C5852]">
          {crossAspects.length} aspect{crossAspects.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* SVG Chart */}
      <div className="mx-auto w-full" style={{ maxWidth: size }}>
        <svg width="100%" viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
          <defs>
            <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2A2520" />
              <stop offset="100%" stopColor="#111009" />
            </radialGradient>
          </defs>

          {/* Background */}
          <circle cx={cx} cy={cy} r={Rout} fill="url(#bg-grad)" />
          {/* Belt fill */}
          <circle cx={cx} cy={cy} r={Rout}  fill={BELT} />
          <circle cx={cx} cy={cy} r={Rbelt} fill={RING_BG} />
          {/* Belt border rings */}
          <circle cx={cx} cy={cy} r={Rout}  fill="none" stroke={DIVIDER} strokeWidth={1} />
          <circle cx={cx} cy={cy} r={Rbelt} fill="none" stroke={DIVIDER} strokeWidth={1} />

          {/* Inner field — rendered BEFORE dynamic SVG so aspect lines cross through it */}
          <circle cx={cx} cy={cy} r={Rcenter} fill="#161412" />
          <circle cx={cx} cy={cy} r={Rcenter} fill="none" stroke={DIVIDER} strokeWidth={0.5} />

          {/* ── ALL DYNAMIC CONTENT (sign icons + aspect lines + planets) ── */}
          <g dangerouslySetInnerHTML={{ __html: dynamicSVG }} />

          {/* Orbit rings — rendered on top of dynamic content */}
          <circle cx={cx} cy={cy} r={RpA} fill="none" stroke={COLOR_A} strokeWidth={1} strokeOpacity={0.25} strokeDasharray="3,6" />
          <circle cx={cx} cy={cy} r={RpB} fill="none" stroke={COLOR_B} strokeWidth={1} strokeOpacity={0.25} strokeDasharray="3,6" />

          {/* ASC marker — just a small tick, no full line */}
          <line x1={cx} y1={cy - Rbelt - 2} x2={cx} y2={cy - Rout + 2} stroke="#FAF8F4" strokeWidth={2} strokeOpacity={0.7} />
          <text x={cx} y={cy - Rout + 14} textAnchor="middle" fontSize={8} fill="#FAF8F4" fontWeight="700" fontFamily="monospace" opacity={0.6}>ASC</text>
        </svg>
      </div>

      {/* Aspect summary — expandable */}
      {crossAspects.length > 0 && (
        <div className="mt-3 px-1">
          <div className={`space-y-1 ${showAll ? '' : ''}`}>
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
            <button
              onClick={() => setShowAll(true)}
              className="mt-2 text-[9px] font-mono text-[#8C8882] hover:text-[#FAF8F4] transition-colors flex items-center gap-1 group"
            >
              <span className="text-[#5C5852] group-hover:text-[#8C8882]">+{extra} more</span>
              <span className="text-[#3C3830] group-hover:text-[#5C5852]">→</span>
            </button>
          )}
          {showAll && extra > 0 && (
            <button
              onClick={() => setShowAll(false)}
              className="mt-2 text-[9px] font-mono text-[#5C5852] hover:text-[#8C8882] transition-colors"
            >
              ↑ collapse
            </button>
          )}
        </div>
      )}
    </div>
  );
}
