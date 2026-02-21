/**
 * Prism Natal Chart — HTML/CSS rendered (not SVG).
 * Uses absolutely positioned divs for guaranteed visibility.
 */
import { useState, useEffect } from 'react';

const SIGNS = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
const SIGN_FULL = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const P_COL = { Sun:'#B8860B', Moon:'#2E6B9E', Mercury:'#3D7A3D', Venus:'#A0365A', Mars:'#C0392B', Jupiter:'#6C3483', Saturn:'#2C3E50', Rahu:'#283593', Ketu:'#6A1B9A' };
const P_SYM = { Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Rahu:'☊', Ketu:'☋' };

function pol(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export default function NatalChart({ chartData, size = 560, showForceOverlay = false }) {
  const [hov, setHov] = useState(null);
  const [viewMode, setViewMode] = useState('classic');
  const [showAsp, setShowAsp] = useState(false);

  if (!chartData?.planets) return null;
  const L = chartData.lagna_sign;
  const toAng = (lon) => ((lon - L * 30 + 180) % 360 + 360) % 360;

  // Spread planets
  const ps = chartData.planets.map(p => ({ ...p, ang: toAng(p.longitude) }));
  ps.sort((a, b) => a.ang - b.ang);
  for (let pass = 0; pass < 5; pass++) for (let i = 0; i < ps.length; i++) {
    const j = (i + 1) % ps.length;
    let g = (ps[j].ang - ps[i].ang + 360) % 360;
    if (g < 20 && g > 0) { ps[i].ang = (ps[i].ang - (20 - g) / 2 + 360) % 360; ps[j].ang = (ps[j].ang + (20 - g) / 2) % 360; }
  }

  const cx = size / 2, cy = size / 2;
  const R1 = size / 2 - 8, R2 = R1 - 52, Rp = R2 - 50, Ri = R2 - 90;

  // GRID VIEW
  if (viewMode === 'grid') return (
    <div data-testid="natal-chart-grid">
      <Controls v={viewMode} sv={setViewMode} sa={showAsp} ssa={setShowAsp} l={L} />
      <div className="grid grid-cols-3 gap-2 mt-2">
        {chartData.planets.map(p => (
          <div key={p.name} className="p-3 rounded-lg border-2 border-[#D8D3CB] bg-[#F6F3ED] text-center">
            <span style={{ color: P_COL[p.name] }} className="text-2xl">{P_SYM[p.name]}</span>
            <p className="text-sm font-bold text-[#2D2A26]">{p.name}{p.retrograde ? ' R' : ''}</p>
            <p className="text-xs text-[#2D2A26]">{p.sign_name} {p.degree.toFixed(1)}°</p>
            <p className="text-[10px] text-[#5C5852]">House {p.house} · {p.dignity}</p>
            {showForceOverlay && <p className="text-sm font-mono font-bold mt-1">{p.force}</p>}
          </div>
        ))}
      </div>
    </div>
  );

  // WHEEL VIEW — using positioned HTML divs instead of SVG
  return (
    <div data-testid="natal-chart">
      <Controls v={viewMode} sv={setViewMode} sa={showAsp} ssa={setShowAsp} l={L} />
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        {/* Outer ring */}
        <div className="absolute rounded-full border-[3px] border-[#555]" style={{ left: size / 2 - R1, top: size / 2 - R1, width: R1 * 2, height: R1 * 2 }} />
        {/* Inner ring */}
        <div className="absolute rounded-full border-2 border-[#777]" style={{ left: size / 2 - R2, top: size / 2 - R2, width: R2 * 2, height: R2 * 2 }} />
        {/* Center dashed ring */}
        <div className="absolute rounded-full border border-dashed border-[#BBB]" style={{ left: size / 2 - Ri, top: size / 2 - Ri, width: Ri * 2, height: Ri * 2 }} />

        {/* Sign dividers + labels */}
        {SIGNS.map((s, i) => {
          const ang = ((i - L) * 30 + 180 + 360) % 360;
          const mid = ang + 15;
          // Divider line points
          const p1 = pol(cx, cy, R1, ang);
          const p2 = pol(cx, cy, R2, ang);
          // Label position
          const lp = pol(cx, cy, (R1 + R2) / 2, mid);
          const isAsc = i === L;

          return (
            <div key={`s${i}`}>
              {/* Divider line using a rotated thin div */}
              <div className="absolute bg-[#888]" style={{
                left: Math.min(p1.x, p2.x), top: Math.min(p1.y, p2.y),
                width: Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2),
                height: 2,
                transformOrigin: '0 0',
                transform: `rotate(${Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI}deg)`,
              }} />
              {/* Sign label */}
              <div className="absolute flex items-center justify-center" style={{
                left: lp.x - 20, top: lp.y - 12, width: 40, height: 24,
              }}>
                <span className={`font-bold ${isAsc ? 'text-black text-lg' : 'text-[#333] text-base'}`}
                  style={{ fontFamily: 'Inter, sans-serif' }}>
                  {s}
                </span>
              </div>
              {/* House number */}
              {viewMode !== 'minimal' && (() => {
                const hp = pol(cx, cy, R2 + 16, mid);
                return (
                  <div className="absolute flex items-center justify-center" style={{ left: hp.x - 10, top: hp.y - 8, width: 20, height: 16 }}>
                    <span className="text-[10px] font-mono text-[#888]">{i + 1}</span>
                  </div>
                );
              })()}
            </div>
          );
        })}

        {/* ASC label */}
        <div className="absolute flex items-center" style={{ left: 0, top: cy - 10 }}>
          <span className="text-xs font-black font-mono text-black tracking-wider">ASC</span>
        </div>

        {/* Aspect lines (using SVG overlay just for lines) */}
        {showAsp && (
          <svg className="absolute inset-0" width={size} height={size} style={{ pointerEvents: 'none' }}>
            {(() => {
              const asps = [];
              const ASPT = [{ a: 60, t: 'h', o: 6 }, { a: 90, t: 't', o: 7 }, { a: 120, t: 'h', o: 8 }, { a: 180, t: 't', o: 8 }];
              for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
                const d = Math.abs(ps[i].longitude - ps[j].longitude) % 360, sd = Math.min(d, 360 - d);
                for (const asp of ASPT) if (Math.abs(sd - asp.a) <= asp.o) { asps.push({ ai: ps[i].ang, bi: ps[j].ang, t: asp.t }); break; }
              }
              return asps.map((a, i) => {
                const p1 = pol(cx, cy, Rp, a.ai), p2 = pol(cx, cy, Rp, a.bi);
                return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={a.t === 'h' ? '#4A8A4A' : '#C04040'} strokeWidth={1.2} opacity={0.4} strokeDasharray={a.t === 't' ? '6,4' : ''} />;
              });
            })()}
          </svg>
        )}

        {/* PLANETS — HTML positioned divs */}
        {ps.map(p => {
          const pos = pol(cx, cy, Rp, p.ang);
          const c = P_COL[p.name];
          const isH = hov === p.name;

          return (
            <div key={p.name}
              className="absolute flex flex-col items-center cursor-pointer"
              style={{ left: pos.x - 24, top: pos.y - 32, width: 48, zIndex: isH ? 50 : 10 }}
              onMouseEnter={() => setHov(p.name)}
              onMouseLeave={() => setHov(null)}
            >
              {/* Symbol */}
              <span className="text-2xl font-bold leading-none" style={{ color: c }}>{P_SYM[p.name]}</span>
              {/* Dot */}
              <div className="rounded-full border-2 border-white my-0.5"
                style={{ width: isH ? 16 : 12, height: isH ? 16 : 12, backgroundColor: c, boxShadow: showForceOverlay ? `0 0 ${p.force / 5}px ${c}40` : 'none' }} />
              {/* Degree */}
              {viewMode !== 'minimal' && (
                <span className="text-[10px] font-bold font-mono text-[#222] leading-tight">
                  {p.degree.toFixed(0)}°{p.retrograde ? 'R' : ''}
                </span>
              )}

              {/* Hover tooltip */}
              {isH && (
                <div className="absolute top-full mt-1 bg-[#222] text-white rounded-lg px-3 py-2 text-center whitespace-nowrap z-50">
                  <p className="text-xs font-bold">{p.name}</p>
                  <p className="text-[10px] text-[#CCC]">{p.sign_name} {p.degree.toFixed(1)}° · H{p.house}</p>
                  <p className="text-[10px] text-[#999]">{p.dignity}{p.retrograde ? ' · Rx' : ''}{showForceOverlay ? ` · Force: ${p.force}` : ''}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Controls({ v, sv, sa, ssa, l }) {
  return (
    <div className="flex items-center gap-2 mb-2 flex-wrap">
      {['classic', 'minimal', 'grid'].map(m => (
        <button key={m} onClick={() => sv(m)} className={`px-2.5 py-1 rounded text-[9px] font-mono ${v === m ? 'bg-[#2D2A26] text-white' : 'bg-[#F4EFE7] text-[#8C8882]'}`}>
          {m === 'classic' ? 'Wheel' : m === 'minimal' ? 'Minimal' : 'Grid'}
        </button>
      ))}
      <label className="flex items-center gap-1 text-[10px] text-[#8C8882] cursor-pointer"><input type="checkbox" checked={sa} onChange={e => ssa(e.target.checked)} className="w-3 h-3" /> Aspects</label>
      <span className="text-[10px] text-[#8C8882] font-mono">ASC: {SIGN_FULL[l]}</span>
    </div>
  );
}
