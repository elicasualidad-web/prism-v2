/**
 * SynastryChart v3 — Pure SVG, React 19 safe.
 * Uses dangerouslySetInnerHTML for dynamic SVG content to avoid
 * React 19's SVG namespace regression with .map() / IIFEs.
 * Person A = violet (#8B5CF6), Person B = amber (#F59E0B).
 */
import { useState } from 'react';

const SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const signName = (idx) => SIGN_NAMES[((idx % 12) + 12) % 12] || '?';

const COLOR_A = '#8B5CF6';
const COLOR_B = '#F59E0B';
const BELT = '#2D2926';
const RING_BG = '#1F1C1A';
const DIVIDER = '#4A4540';
const SIGN_TEXT = '#C8BFB5';

const ASPECTS = [
  { name: 'Conjunction', orb: 10, color: '#FFE040', dash: '',      width: 1.8, symbol: '☌' },
  { name: 'Trine',       orb: 8,  color: '#4ADE80', dash: '6,4',   width: 1.2, symbol: '△' },
  { name: 'Sextile',     orb: 6,  color: '#38BDF8', dash: '3,5',   width: 1.0, symbol: '✶' },
  { name: 'Square',      orb: 6,  color: '#F87171', dash: '4,3',   width: 1.2, symbol: '□' },
  { name: 'Opposition',  orb: 8,  color: '#F472B6', dash: '8,3',   width: 1.3, symbol: '☍' },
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

/** Builds all dynamic SVG content as a string (bypasses React 19 SVG namespace bug) */
function buildDynamicSVG({ psA, psB, crossAspects, L, cx, cy, Rout, Rbelt, RpA, RpB }) {
  let s = '';

  // Sign belt — dividers + labels
  for (let i = 0; i < 12; i++) {
    const sym = SIGNS[(i + L) % 12] || '';
    const startAng = i * 30;
    const midAng = startAng + 15;
    const [x1, y1] = pol(cx, cy, Rbelt, startAng);
    const [x2, y2] = pol(cx, cy, Rout, startAng);
    const [lx, ly] = pol(cx, cy, (Rout + Rbelt) / 2, midAng);
    const isAsc = i === 0;
    const fill = isAsc ? '#FAF8F4' : SIGN_TEXT;
    const fw = isAsc ? '700' : '500';
    const fs = isAsc ? 15 : 12;
    s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${DIVIDER}" stroke-width="1"/>`;
    s += `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" fill="${fill}" font-weight="${fw}">${sym}</text>`;
  }

  // Aspect lines
  for (const { a, b, asp } of crossAspects) {
    const [ax, ay] = pol(cx, cy, RpA, a.ang);
    const [bx, by] = pol(cx, cy, RpB, b.ang);
    const da = asp.dash ? ` stroke-dasharray="${asp.dash}"` : '';
    s += `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${asp.color}" stroke-width="${asp.width}" stroke-opacity="0.7"${da}/>`;
  }

  // Person A planets (outer orbit)
  for (const p of psA) {
    const [px, py] = pol(cx, cy, RpA, p.ang);
    const lbl = (p.name || '').slice(0, 3);
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="13" fill="${COLOR_A}" fill-opacity="0.2"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="7" fill="${COLOR_A}" stroke="#FAF8F4" stroke-width="1.5" stroke-opacity="0.8"/>`;
    s += `<text x="${px.toFixed(2)}" y="${(py + 21).toFixed(2)}" text-anchor="middle" font-size="10" fill="${COLOR_A}" font-weight="700">${lbl}</text>`;
  }

  // Person B planets (inner orbit)
  for (const p of psB) {
    const [px, py] = pol(cx, cy, RpB, p.ang);
    const lbl = (p.name || '').slice(0, 3);
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="13" fill="${COLOR_B}" fill-opacity="0.2"/>`;
    s += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="7" fill="${COLOR_B}" stroke="#FAF8F4" stroke-width="1.5" stroke-opacity="0.8"/>`;
    s += `<text x="${px.toFixed(2)}" y="${(py + 21).toFixed(2)}" text-anchor="middle" font-size="10" fill="${COLOR_B}" font-weight="700">${lbl}</text>`;
  }

  return s;
}

export default function SynastryChart({ chartA, chartB, nameA = 'You', nameB = 'Them', size = 370 }) {
  const [hov] = useState(null); // hover disabled for now (React 19 SVG compat)

  if (!chartA?.planets?.length || !chartB?.planets?.length) return null;

  const L = chartA.lagna_sign ?? 0;
  const toAng = (lon) => ((lon - L * 30 + 360) % 360);

  const psA = spreadPlanets(chartA.planets, toAng);
  const psB = spreadPlanets(chartB.planets, toAng);

  const cx = size / 2, cy = size / 2;
  const Rout   = size / 2 - 4;
  const Rbelt  = Rout - 34;
  const RpA    = Rbelt - 28;
  const RpB    = Rbelt - 60;
  const Rcenter = RpB - 22;

  // Cross-aspects
  const crossAspects = [];
  for (const a of psA) {
    for (const b of psB) {
      const asp = getAspect(a.longitude, b.longitude);
      if (asp) crossAspects.push({ a, b, asp });
    }
  }

  const [aAsc] = pol(cx, cy, Rout, 0);
  const [, aAscY] = pol(cx, cy, Rout, 0);

  const dynamicSVG = buildDynamicSVG({ psA, psB, crossAspects, L, cx, cy, Rout, Rbelt, RpA, RpB });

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
          <circle cx={cx} cy={cy} r={Rout} fill={BELT} />
          <circle cx={cx} cy={cy} r={Rbelt} fill={RING_BG} />
          {/* Belt border rings */}
          <circle cx={cx} cy={cy} r={Rout} fill="none" stroke={DIVIDER} strokeWidth={1} />
          <circle cx={cx} cy={cy} r={Rbelt} fill="none" stroke={DIVIDER} strokeWidth={1} />

          {/* ── ALL DYNAMIC CONTENT (sign belt + planets + aspects) ── */}
          {/* Uses dangerouslySetInnerHTML to avoid React 19 SVG namespace bug */}
          <g dangerouslySetInnerHTML={{ __html: dynamicSVG }} />

          {/* Orbit rings */}
          <circle cx={cx} cy={cy} r={RpA} fill="none" stroke={COLOR_A} strokeWidth={1} strokeOpacity={0.35} strokeDasharray="3,5" />
          <circle cx={cx} cy={cy} r={RpB} fill="none" stroke={COLOR_B} strokeWidth={1} strokeOpacity={0.35} strokeDasharray="3,5" />

          {/* Inner field */}
          <circle cx={cx} cy={cy} r={Rcenter} fill="#161412" />
          <circle cx={cx} cy={cy} r={Rcenter} fill="none" stroke={DIVIDER} strokeWidth={0.6} />

          {/* ASC line */}
          <line x1={cx} y1={cy} x2={cx} y2={cy - Rout} stroke="#FAF8F4" strokeWidth={2} strokeOpacity={0.6} />
          {/* ASC label */}
          <text x={cx} y={cy - Rout + 14} textAnchor="middle" fontSize={8} fill="#FAF8F4" fontWeight="700" fontFamily="monospace" opacity={0.7}>ASC</text>
        </svg>
      </div>

      {/* Aspect summary */}
      {crossAspects.length > 0 && (
        <div className="mt-3 space-y-1" style={{ maxHeight: 120, overflowY: 'auto' }}>
          {crossAspects.slice(0, 8).map(({ a, b, asp }, i) => (
            <div key={i} className="flex items-center gap-2 px-2">
              <span className="text-[9px] font-mono" style={{ color: asp.color }}>{asp.symbol}</span>
              <span className="text-[9px] text-[#8C8882] font-mono">
                {nameA} {a.name} {asp.name.toLowerCase()} {nameB} {b.name}
                <span className="text-[#5C5852] ml-1">({asp.exact?.toFixed(1)}°)</span>
              </span>
            </div>
          ))}
          {crossAspects.length > 8 && (
            <p className="text-[8px] text-[#5C5852] font-mono px-2">+{crossAspects.length - 8} more</p>
          )}
        </div>
      )}
    </div>
  );
}
