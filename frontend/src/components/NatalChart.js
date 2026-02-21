/**
 * Prism Natal Chart v3 — VISIBLE version.
 * Bold colors on warm base. Every element must be clearly readable.
 */
import { useState } from 'react';

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_SHORT = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];

// Bold, visible colors — NOT pastel
const PLANET_COLORS = {
  Sun: '#B8860B', Moon: '#2E6B9E', Mercury: '#3D7A3D', Venus: '#A0365A',
  Mars: '#C0392B', Jupiter: '#6C3483', Saturn: '#2C3E50', Rahu: '#283593', Ketu: '#6A1B9A',
};

const PLANET_SYMBOLS = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Rahu: '☊', Ketu: '☋' };

function polar(cx, cy, r, deg) {
  const rad = (deg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export default function NatalChart({ chartData, size = 600, showForceOverlay = false }) {
  const [showAspects, setShowAspects] = useState(false);
  const [hovPlanet, setHovPlanet] = useState(null);
  const [viewMode, setViewMode] = useState('classic');

  if (!chartData?.planets) return null;

  const cx = size / 2, cy = size / 2;
  const outerR = size / 2 - 14;
  const bandInner = outerR - 42;
  const planetR = bandInner - 50;
  const lagnaSign = chartData.lagna_sign;

  const signStart = (i) => ((i - lagnaSign) * 30 + 180 + 360) % 360;
  const lonAngle = (lon) => ((lon - lagnaSign * 30 + 180) % 360 + 360) % 360;

  // Spread planets that are too close
  const placed = chartData.planets.map(p => ({ ...p, a: lonAngle(p.longitude) }));
  placed.sort((a, b) => a.a - b.a);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < placed.length; i++) {
      const j = (i + 1) % placed.length;
      let gap = (placed[j].a - placed[i].a + 360) % 360;
      if (gap < 16 && gap > 0) {
        placed[i].a = (placed[i].a - (16 - gap) / 2 + 360) % 360;
        placed[j].a = (placed[j].a + (16 - gap) / 2) % 360;
      }
    }
  }

  // GRID VIEW
  if (viewMode === 'grid') {
    return (
      <div data-testid="natal-chart-grid">
        <Controls viewMode={viewMode} setViewMode={setViewMode} showAspects={showAspects} setShowAspects={setShowAspects} lagnaSign={lagnaSign} />
        <div className="grid grid-cols-3 gap-2 mt-2">
          {chartData.planets.map(p => (
            <div key={p.name} className="p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span style={{ color: PLANET_COLORS[p.name] }} className="text-lg">{PLANET_SYMBOLS[p.name]}</span>
                <span className="text-xs font-semibold text-[#2D2A26]">{p.name}</span>
                {p.retrograde && <span className="text-[9px] text-[#C0392B] font-mono font-bold">R</span>}
              </div>
              <p className="text-[11px] text-[#2D2A26] font-medium">{p.sign_name} {p.degree.toFixed(1)}°</p>
              <p className="text-[10px] text-[#5C5852]">House {p.house} · {p.dignity}</p>
              {showForceOverlay && <p className="text-sm font-mono font-bold text-[#2D2A26] mt-1">{p.force}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Aspects
  const aspects = [];
  if (showAspects) {
    const ASP = [{ a: 60, t: 'h', o: 6 }, { a: 90, t: 't', o: 7 }, { a: 120, t: 'h', o: 8 }, { a: 180, t: 't', o: 8 }];
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const d = Math.abs(placed[i].longitude - placed[j].longitude) % 360;
        const sd = Math.min(d, 360 - d);
        for (const asp of ASP) {
          if (Math.abs(sd - asp.a) <= asp.o) {
            aspects.push({ ai: placed[i].a, bi: placed[j].a, type: asp.t });
            break;
          }
        }
      }
    }
  }

  const isMin = viewMode === 'minimal';

  return (
    <div data-testid="natal-chart">
      <Controls viewMode={viewMode} setViewMode={setViewMode} showAspects={showAspects} setShowAspects={setShowAspects} lagnaSign={lagnaSign} />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto block" style={{ background: '#F6F3ED' }}>
        {/* Outer ring */}
        <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="#C4BFB5" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={bandInner} fill="none" stroke="#C4BFB5" strokeWidth={1} />

        {/* Sign bands — alternating visible fills */}
        {Array.from({ length: 12 }, (_, i) => {
          const sa = signStart(i), ea = signStart(i + 1);
          const o1 = polar(cx, cy, outerR, sa), o2 = polar(cx, cy, outerR, ea);
          const i1 = polar(cx, cy, bandInner, sa), i2 = polar(cx, cy, bandInner, ea);
          const fill = i % 2 === 0 ? '#E8E2D8' : '#F2EDE5';
          return <path key={`b${i}`} d={`M${o1.x},${o1.y} A${outerR},${outerR} 0 0 1 ${o2.x},${o2.y} L${i2.x},${i2.y} A${bandInner},${bandInner} 0 0 0 ${i1.x},${i1.y}Z`} fill={fill} stroke="#C4BFB5" strokeWidth={0.5} />;
        })}

        {/* Sign dividers + glyphs */}
        {Array.from({ length: 12 }, (_, i) => {
          const sa = signStart(i);
          const mid = sa + 15;
          const o = polar(cx, cy, outerR, sa);
          const inner = polar(cx, cy, bandInner, sa);
          const gp = polar(cx, cy, (outerR + bandInner) / 2, mid);
          const isAsc = ((i - lagnaSign + 12) % 12) === 0;
          return (
            <g key={`s${i}`}>
              <line x1={o.x} y1={o.y} x2={inner.x} y2={inner.y} stroke="#B0A898" strokeWidth={1} />
              <text x={gp.x} y={gp.y + (isMin ? 0 : -3)} textAnchor="middle" dominantBaseline="middle"
                fill={isAsc ? '#2D2A26' : '#5C5852'} fontSize={isAsc ? 22 : 18} fontWeight={isAsc ? '800' : '500'}>
                {SIGN_SHORT[i]}
              </text>
              {!isMin && (
                <text x={gp.x} y={gp.y + 10} textAnchor="middle" dominantBaseline="middle"
                  fill="#8C8882" fontSize={11} fontFamily="JetBrains Mono, monospace">
                  {i + 1}
                </text>
              )}
            </g>
          );
        })}

        {/* Inner dashed circle */}
        <circle cx={cx} cy={cy} r={bandInner - 80} fill="none" stroke="#D8D3CB" strokeWidth={0.5} strokeDasharray="4,6" />

        {/* ASC marker */}
        {(() => {
          const a1 = polar(cx, cy, outerR + 6, 180);
          const a2 = polar(cx, cy, bandInner - 6, 180);
          return (
            <g>
              <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} stroke="#2D2A26" strokeWidth={2.5} />
              <text x={a1.x - 20} y={a1.y + 1} textAnchor="middle" fill="#2D2A26"
                fontSize={13} fontWeight="800" fontFamily="JetBrains Mono, monospace">ASC</text>
            </g>
          );
        })()}

        {/* Aspect lines */}
        {aspects.map((a, i) => {
          const p1 = polar(cx, cy, planetR, a.ai), p2 = polar(cx, cy, planetR, a.bi);
          return <line key={`a${i}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
            stroke={a.type === 'h' ? '#5A8A5A' : '#C0392B'} strokeWidth={1} opacity={0.35}
            strokeDasharray={a.type === 't' ? '5,4' : 'none'} />;
        })}

        {/* PLANETS — large, bold, unmissable */}
        {placed.map(p => {
          const pos = polar(cx, cy, planetR, p.a);
          const col = PLANET_COLORS[p.name];
          const isH = hovPlanet === p.name;
          const r = isH ? 13 : 10;
          const fOp = showForceOverlay ? 0.5 + (p.force / 100) * 0.5 : 1;

          return (
            <g key={p.name} onMouseEnter={() => setHovPlanet(p.name)} onMouseLeave={() => setHovPlanet(null)} style={{ cursor: 'pointer' }}>
              {/* Force glow */}
              {showForceOverlay && <circle cx={pos.x} cy={pos.y} r={r + 12 + (p.force / 100) * 12} fill={col} opacity={0.1} />}
              {/* White backing */}
              <circle cx={pos.x} cy={pos.y} r={r + 12} fill="#F6F3ED" />
              {/* Colored dot */}
              <circle cx={pos.x} cy={pos.y} r={r} fill={col} stroke="#F6F3ED" strokeWidth={2} opacity={fOp} />
              {/* Symbol ABOVE */}
              <text x={pos.x} y={pos.y - r - 8} textAnchor="middle" fill={col}
                fontSize={24} fontWeight="700">{PLANET_SYMBOLS[p.name]}</text>
              {/* Label BELOW */}
              {!isMin && (
                <text x={pos.x} y={pos.y + r + 14} textAnchor="middle" fill="#2D2A26"
                  fontSize={12} fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {p.degree.toFixed(0)}°{p.retrograde ? 'R' : ''}
                </text>
              )}
              {/* Hover tooltip */}
              {isH && (
                <g>
                  <rect x={pos.x > cx ? pos.x - 140 : pos.x + 16} y={pos.y - 36} width={124} height={60} rx={8}
                    fill="#2D2A26" opacity={0.95} />
                  <text x={pos.x > cx ? pos.x - 78 : pos.x + 78} y={pos.y - 18} textAnchor="middle"
                    fill="#FAF8F4" fontSize={12} fontWeight="700" fontFamily="Inter">{p.name}</text>
                  <text x={pos.x > cx ? pos.x - 78 : pos.x + 78} y={pos.y - 2} textAnchor="middle"
                    fill="#C4BFB5" fontSize={10} fontFamily="Inter">{p.sign_name} {p.degree.toFixed(1)}° · H{p.house}</text>
                  <text x={pos.x > cx ? pos.x - 78 : pos.x + 78} y={pos.y + 14} textAnchor="middle"
                    fill="#8C8882" fontSize={9} fontFamily="Inter">{p.dignity}{p.retrograde ? ' · Rx' : ''}{showForceOverlay ? ` · ${p.force}` : ''}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Controls({ viewMode, setViewMode, showAspects, setShowAspects, lagnaSign }) {
  return (
    <div className="flex items-center gap-2 mb-2 flex-wrap">
      {['classic', 'minimal', 'grid'].map(v => (
        <button key={v} onClick={() => setViewMode(v)}
          className={`px-2.5 py-1 rounded text-[9px] font-mono transition-colors ${viewMode === v ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882] hover:text-[#2D2A26]'}`}>
          {v === 'classic' ? 'Wheel' : v === 'minimal' ? 'Minimal' : 'Grid'}
        </button>
      ))}
      <label className="flex items-center gap-1 text-[10px] text-[#8C8882] cursor-pointer select-none">
        <input type="checkbox" checked={showAspects} onChange={e => setShowAspects(e.target.checked)} className="w-3 h-3 accent-[#2D2A26]" /> Aspects
      </label>
      <span className="text-[10px] text-[#8C8882] font-mono">ASC: {SIGN_NAMES[lagnaSign]}</span>
    </div>
  );
}
