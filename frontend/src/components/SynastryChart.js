/**
 * SynastryChart v2 — Pure SVG, sharp, editorial.
 * Person A = violet, Person B = amber.
 * Draws aspect lines between ALL planetary pairs of both charts.
 */
import { useState } from 'react';

const SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const signName = (idx) => SIGN_NAMES[((idx % 12) + 12) % 12] || '?';
const P_SYM = { Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Rahu:'☊', Ketu:'☋' };

const COLOR_A = '#8B5CF6';   // violet (brighter)
const COLOR_B = '#F59E0B';   // amber (brighter)
const RING_BG = '#1F1C1A';
const BELT = '#2D2926';
const DIVIDER = '#4A4540';
const SIGN_TEXT = '#C8BFB5';  // bright enough to read on dark belt

// Aspect definitions — brighter colors, more visible
const ASPECTS = [
  { name: 'Conjunction', orb: 10, color: '#FFE040', dash: '', width: 1.8, symbol: '☌' },
  { name: 'Trine',       orb: 8,  color: '#4ADE80', dash: '6,4', width: 1.2, symbol: '△' },
  { name: 'Sextile',     orb: 6,  color: '#38BDF8', dash: '3,5', width: 1.0, symbol: '✶' },
  { name: 'Square',      orb: 6,  color: '#F87171', dash: '4,3', width: 1.2, symbol: '□' },
  { name: 'Opposition',  orb: 8,  color: '#F472B6', dash: '8,3', width: 1.3, symbol: '☍' },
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

export default function SynastryChart({ chartA, chartB, nameA = 'You', nameB = 'Them', size = 370 }) {
  const [hov, setHov] = useState(null);

  if (!chartA?.planets || !chartB?.planets) return null;

  const L = chartA.lagna_sign ?? 0;  // 0-indexed (0=Aries), used to rotate chart so lagna is at 0° (top)
  const toAng = (lon) => ((lon - L * 30 + 360) % 360);

  // Spread overlapping planets
  const spreadPlanets = (planets, offset) => {
    const ps = planets.map(p => ({ ...p, ang: toAng(p.longitude) })).sort((a, b) => a.ang - b.ang);
    for (let pass = 0; pass < 8; pass++) {
      for (let i = 0; i < ps.length; i++) {
        const j = (i + 1) % ps.length;
        let gap = (ps[j].ang - ps[i].ang + 360) % 360;
        if (gap < 16 && gap > 0) {
          ps[i].ang = (ps[i].ang - (16 - gap) / 2 + 360) % 360;
          ps[j].ang = (ps[j].ang + (16 - gap) / 2) % 360;
        }
      }
    }
    return ps;
  };

  const psA = spreadPlanets(chartA.planets, 0);
  const psB = spreadPlanets(chartB.planets, 0);

  const cx = size / 2, cy = size / 2;
  const Rout = size / 2 - 4;   // outer edge
  const Rbelt = Rout - 34;     // inner edge of sign belt
  const RpA = Rbelt - 28;      // person A orbit
  const RpB = Rbelt - 60;      // person B orbit
  const Rcenter = RpB - 22;    // inner field for aspect lines

  // Compute all cross-aspects
  const crossAspects = [];
  for (const a of psA) {
    for (const b of psB) {
      const asp = getAspect(a.longitude, b.longitude);
      if (asp) {
        crossAspects.push({ a, b, asp });
      }
    }
  }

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

      {/* SVG Chart — responsive */}
      <div className="mx-auto w-full" style={{ maxWidth: size }}>
        <svg width="100%" viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
          <defs>
            <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2A2520" />
              <stop offset="100%" stopColor="#111009" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Background circle */}
          <circle cx={cx} cy={cy} r={Rout} fill="url(#bg-grad)" />

          {/* Sign belt ring */}
          <circle cx={cx} cy={cy} r={Rout} fill="none" stroke={DIVIDER} strokeWidth={1} />
          <circle cx={cx} cy={cy} r={Rbelt} fill="none" stroke={DIVIDER} strokeWidth={1} />
          {/* Belt fill */}
          <circle cx={cx} cy={cy} r={Rout} fill={BELT} />
          <circle cx={cx} cy={cy} r={Rbelt} fill={RING_BG} />

          {/* Sign dividers + labels — rotated so lagna sign appears at 0° (top) */}
          {SIGNS.map((_, i) => {
            const sym = SIGNS[(i + L) % 12];
            const startAng = (i * 30) % 360;
            const midAng = startAng + 15;
            const [x1, y1] = pol(cx, cy, Rbelt, startAng);
            const [x2, y2] = pol(cx, cy, Rout, startAng);
            const [lx, ly] = pol(cx, cy, (Rout + Rbelt) / 2, midAng);
            const isAsc = i === 0; // first slot = lagna sign
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={DIVIDER} strokeWidth={1} />
                {isAsc && (
                  <path d={`M ${x1} ${y1} A ${Rbelt} ${Rbelt} 0 0 1 ${pol(cx,cy,Rbelt,30)[0]} ${pol(cx,cy,Rbelt,30)[1]} L ${pol(cx,cy,Rout,30)[0]} ${pol(cx,cy,Rout,30)[1]} A ${Rout} ${Rout} 0 0 0 ${x2} ${y2} Z`}
                    fill="#FAF8F4" fillOpacity={0.08} />
                )}
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central"
                  fontSize={isAsc ? 15 : 12} fill={isAsc ? '#FAF8F4' : SIGN_TEXT}
                  fontWeight={isAsc ? '700' : '500'} style={{ userSelect: 'none' }}>
                  {sym}
                </text>
              </g>
            );
          })}

          {/* Orbit rings — dashed, visible guides */}
          <circle cx={cx} cy={cy} r={RpA} fill="none" stroke={COLOR_A} strokeWidth={0.8} strokeOpacity={0.3} strokeDasharray="3,5" />
          <circle cx={cx} cy={cy} r={RpB} fill="none" stroke={COLOR_B} strokeWidth={0.8} strokeOpacity={0.3} strokeDasharray="3,5" />

          {/* HARDCODED TEST CIRCLES — if these don't show, SVG fill is broken */}
          <circle cx={185} cy={66} r={20} fill="red" />
          <circle cx={300} cy={185} r={15} fill="lime" />
          <circle cx={185} cy={304} r={15} fill="yellow" />

          {/* PLANET POSITION TEST — renders first planet without g wrapper */}
          {psA.length > 0 && (() => {
            const p0 = psA[0];
            const [px0, py0] = pol(cx, cy, RpA, p0.ang);
            return <circle cx={px0} cy={py0} r={18} fill="magenta" opacity={1} />;
          })()}
          {/* TEST2: hardcoded inside IIFE */}
          {psA.length > 0 && (() => <circle cx={100} cy={100} r={25} fill="cyan" />)()}
          {/* TEST3: map-based circle at hardcoded pos */}
          {psA.slice(0,1).map((p, i) => <circle key={i} cx={250} cy={100} r={20} fill="orange" />)}

          {/* Inner field */}
          <circle cx={cx} cy={cy} r={Rcenter} fill="#161412" />
          <circle cx={cx} cy={cy} r={Rcenter} fill="none" stroke={DIVIDER} strokeWidth={0.6} />

          {/* ASC line */}
          {(() => {
            const [ax, ay] = pol(cx, cy, Rout, 0);
            return <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="#FAF8F4" strokeWidth={2} strokeOpacity={0.6} />;
          })()}

          {/* ── ASPECT LINES (cross-chart) ── */}
          {crossAspects.map(({ a, b, asp }, i) => {
            const [ax, ay] = pol(cx, cy, RpA, a.ang);
            const [bx, by] = pol(cx, cy, RpB, b.ang);
            return (
              <line key={i} x1={ax} y1={ay} x2={bx} y2={by}
                stroke={asp.color} strokeWidth={asp.width}
                strokeOpacity={0.7} strokeDasharray={asp.dash} />
            );
          })}

          {/* ── PERSON A PLANETS (outer orbit) ── */}
          {psA.map(p => {
            const [px, py] = pol(cx, cy, RpA, p.ang);
            const isH = hov === `A_${p.name}`;
            return (
              <g key={`A_${p.name}`}
                onMouseEnter={() => setHov(`A_${p.name}`)}
                onMouseLeave={() => setHov(null)}
                style={{ cursor: 'pointer' }}>
                {/* Ambient glow — always visible */}
                <circle cx={px} cy={py} r={12} fill={COLOR_A} fillOpacity={0.18} />
                {/* Hover glow */}
                {isH && <circle cx={px} cy={py} r={18} fill={COLOR_A} fillOpacity={0.25} />}
                {/* Solid dot with white outline */}
                <circle cx={px} cy={py} r={isH ? 9 : 7} fill={COLOR_A} stroke="#FAF8F4" strokeWidth={1.5} strokeOpacity={0.7} filter={isH ? 'url(#glow)' : ''} />
                {/* Symbol — rendered below the dot */}
                <text x={px} y={py + 20} textAnchor="middle" fontSize={10}
                  fill={COLOR_A} fontWeight="700" opacity={0.9} style={{ userSelect: 'none' }}>
                  {p.name.slice(0, 3)}
                </text>
                {/* Hover tooltip */}
                {isH && (() => {
                  const ttx = Math.min(Math.max(px - 40, 4), size - 80);
                  const tty = py > cy ? py - 52 : py + 16;
                  return (
                    <g>
                      <rect x={ttx} y={tty} width={80} height={32} rx={5}
                        fill="#1A1816" stroke={COLOR_A} strokeWidth={1} />
                      <text x={ttx + 40} y={tty + 13} textAnchor="middle" fontSize={10} fill={COLOR_A} fontWeight="700">{p.name}</text>
                      <text x={ttx + 40} y={tty + 25} textAnchor="middle" fontSize={8} fill="#C0B8B0">{signName(p.sign)} {(p.degree || 0).toFixed(0)}° H{p.house}</text>
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* ── PERSON B PLANETS (inner orbit) ── */}
          {psB.map(p => {
            const [px, py] = pol(cx, cy, RpB, p.ang);
            const isH = hov === `B_${p.name}`;
            return (
              <g key={`B_${p.name}`}
                onMouseEnter={() => setHov(`B_${p.name}`)}
                onMouseLeave={() => setHov(null)}
                style={{ cursor: 'pointer' }}>
                {/* Ambient glow — always visible */}
                <circle cx={px} cy={py} r={12} fill={COLOR_B} fillOpacity={0.18} />
                {isH && <circle cx={px} cy={py} r={18} fill={COLOR_B} fillOpacity={0.25} />}
                {/* Solid dot with white outline */}
                <circle cx={px} cy={py} r={isH ? 9 : 7} fill={COLOR_B} stroke="#FAF8F4" strokeWidth={1.5} strokeOpacity={0.7} filter={isH ? 'url(#glow)' : ''} />
                {/* Name label below dot */}
                <text x={px} y={py + 20} textAnchor="middle" fontSize={10}
                  fill={COLOR_B} fontWeight="700" opacity={0.9} style={{ userSelect: 'none' }}>
                  {p.name.slice(0, 3)}
                </text>
                {isH && (() => {
                  const ttx = Math.min(Math.max(px - 40, 4), size - 80);
                  const tty = py > cy ? py - 52 : py + 16;
                  return (
                    <g>
                      <rect x={ttx} y={tty} width={80} height={32} rx={5}
                        fill="#1A1816" stroke={COLOR_B} strokeWidth={1} />
                      <text x={ttx + 40} y={tty + 13} textAnchor="middle" fontSize={10} fill={COLOR_B} fontWeight="700">{p.name}</text>
                      <text x={ttx + 40} y={tty + 25} textAnchor="middle" fontSize={8} fill="#C0B8B0">{signName(p.sign)} {(p.degree || 0).toFixed(0)}° H{p.house}</text>
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* ASC label — near top of circle, aligned with ASC line */}
          <text x={cx} y={cy - Rout + 14} textAnchor="middle" fontSize={8} fill="#FAF8F4" fontWeight="700" fontFamily="monospace" opacity={0.7}>ASC</text>
        </svg>
      </div>

      {/* DEBUG HTML — will remove after identifying issue */}
      <div style={{ background: '#000', color: '#FFD400', fontFamily: 'monospace', fontSize: 11, padding: '6px 10px', borderRadius: 6, marginTop: 8, lineHeight: 1.6 }}>
        <div>A:{psA.length} B:{psB.length} L:{String(L)} type:{typeof L}</div>
        <div>ang0:{String(psA[0]?.ang)} lon0:{String(psA[0]?.longitude)}</div>
        <div>lagna_raw:{String(chartA?.lagna_sign)} typeof:{typeof chartA?.lagna_sign}</div>
        <div>planets_arr:{Array.isArray(chartA?.planets) ? 'yes' : 'NO!'} len:{chartA?.planets?.length}</div>
      </div>

      {/* Aspect summary */}
      {crossAspects.length > 0 && (
        <div className="mt-3 space-y-1" style={{ maxHeight: 120, overflowY: 'auto' }}>
          {crossAspects.slice(0, 8).map(({ a, b, asp }, i) => (
            <div key={i} className="flex items-center gap-2 px-2">
              <span className="text-[9px] font-mono" style={{ color: asp.color }}>{asp.symbol}</span>
              <span className="text-[9px] text-[#8C8882] font-mono">
                {nameA} {P_SYM[a.name]}{a.name} {asp.name.toLowerCase()} {nameB} {P_SYM[b.name]}{b.name}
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
