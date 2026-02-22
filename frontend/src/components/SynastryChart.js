/**
 * SynastryChart — Overlays two natal charts on one wheel.
 * Person A (You) = blue dots, Person B (Them) = red dots.
 * Uses the same HTML/CSS approach as NatalChart for reliability.
 */
import { useState } from 'react';

const SIGNS = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
const P_SYM = { Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Rahu:'☊', Ketu:'☋' };

const COLOR_A = '#1E7FCB';
const COLOR_B = '#D07070';

function pol(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export default function SynastryChart({ chartA, chartB, nameA = 'You', nameB = 'Them', size = 560 }) {
  const [hov, setHov] = useState(null);

  if (!chartA?.planets || !chartB?.planets) return null;

  const L = chartA.lagna_sign;
  const toAng = (lon) => ((lon - L * 30 + 180) % 360 + 360) % 360;

  // Process planets for both charts
  const processChart = (chart, color, label, offset) => {
    const ps = chart.planets.map(p => ({ ...p, ang: toAng(p.longitude), color, label, offset }));
    ps.sort((a, b) => a.ang - b.ang);
    // Spread overlapping
    for (let pass = 0; pass < 5; pass++) for (let i = 0; i < ps.length; i++) {
      const j = (i + 1) % ps.length;
      let g = (ps[j].ang - ps[i].ang + 360) % 360;
      if (g < 18 && g > 0) { ps[i].ang = (ps[i].ang - (18 - g) / 2 + 360) % 360; ps[j].ang = (ps[j].ang + (18 - g) / 2) % 360; }
    }
    return ps;
  };

  const psA = processChart(chartA, COLOR_A, nameA, -18);
  const psB = processChart(chartB, COLOR_B, nameB, 18);

  const cx = size / 2, cy = size / 2;
  const R1 = size / 2 - 8, R2 = R1 - 48;
  const RpA = R2 - 42;
  const RpB = R2 - 82;

  // Detect conjunctions (planets within 10° of same planet)
  const conjunctions = [];
  for (const a of psA) {
    for (const b of psB) {
      if (a.name === b.name) {
        const diff = Math.abs(a.longitude - b.longitude) % 360;
        const d = Math.min(diff, 360 - diff);
        if (d <= 10) conjunctions.push({ planet: a.name, degA: a.ang, degB: b.ang, diff: d.toFixed(1) });
      }
    }
  }

  return (
    <div data-testid="synastry-chart">
      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLOR_A }} />
          <span className="text-xs font-medium text-[#2D2A26]">{nameA}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLOR_B }} />
          <span className="text-xs font-medium text-[#2D2A26]">{nameB}</span>
        </div>
        {conjunctions.length > 0 && (
          <span className="text-[10px] text-[#8C8882]">{conjunctions.length} conjunction{conjunctions.length > 1 ? 's' : ''}</span>
        )}
      </div>

      <div className="relative mx-auto" style={{ width: size, height: size }}>
        {/* Outer ring */}
        <div className="absolute rounded-full border-[3px] border-[#555]" style={{ left: cx - R1, top: cy - R1, width: R1 * 2, height: R1 * 2 }} />
        {/* Inner ring */}
        <div className="absolute rounded-full border-2 border-[#777]" style={{ left: cx - R2, top: cy - R2, width: R2 * 2, height: R2 * 2 }} />
        {/* Person A ring */}
        <div className="absolute rounded-full border border-dashed" style={{ left: cx - RpA, top: cy - RpA, width: RpA * 2, height: RpA * 2, borderColor: COLOR_A + '30' }} />
        {/* Person B ring */}
        <div className="absolute rounded-full border border-dashed" style={{ left: cx - RpB, top: cy - RpB, width: RpB * 2, height: RpB * 2, borderColor: COLOR_B + '30' }} />

        {/* Sign dividers + labels */}
        {SIGNS.map((s, i) => {
          const ang = ((i - L) * 30 + 180 + 360) % 360;
          const mid = ang + 15;
          const p1 = pol(cx, cy, R1, ang);
          const p2 = pol(cx, cy, R2, ang);
          const lp = pol(cx, cy, (R1 + R2) / 2, mid);
          return (
            <div key={`s${i}`}>
              <div className="absolute bg-[#888]" style={{
                left: Math.min(p1.x, p2.x), top: Math.min(p1.y, p2.y),
                width: Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2),
                height: 2, transformOrigin: '0 0',
                transform: `rotate(${Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI}deg)`,
              }} />
              <div className="absolute flex items-center justify-center" style={{ left: lp.x - 18, top: lp.y - 10, width: 36, height: 20 }}>
                <span className={`font-bold ${i === L ? 'text-black text-base' : 'text-[#444] text-sm'}`}>{s}</span>
              </div>
            </div>
          );
        })}

        {/* ASC */}
        <div className="absolute flex items-center" style={{ left: 0, top: cy - 10 }}>
          <span className="text-xs font-black font-mono text-black tracking-wider">ASC</span>
        </div>

        {/* Conjunction lines */}
        <svg className="absolute inset-0" width={size} height={size} style={{ pointerEvents: 'none' }}>
          {conjunctions.map((c, i) => {
            const pA = pol(cx, cy, RpA, c.degA);
            const pB = pol(cx, cy, RpB, c.degB);
            return (
              <line key={i} x1={pA.x} y1={pA.y} x2={pB.x} y2={pB.y}
                stroke="#F5C518" strokeWidth={1.5} opacity={0.5} strokeDasharray="4,3" />
            );
          })}
        </svg>

        {/* Person A planets (outer ring) */}
        {psA.map(p => {
          const pos = pol(cx, cy, RpA, p.ang);
          const isH = hov === `A_${p.name}`;
          return (
            <div key={`A_${p.name}`} className="absolute flex flex-col items-center cursor-pointer"
              style={{ left: pos.x - 20, top: pos.y - 24, width: 40, zIndex: isH ? 50 : 10 }}
              onMouseEnter={() => setHov(`A_${p.name}`)} onMouseLeave={() => setHov(null)}>
              <span className="text-lg font-bold leading-none" style={{ color: COLOR_A }}>{P_SYM[p.name]}</span>
              <div className="rounded-full border-2 border-white my-0.5" style={{ width: 8, height: 8, backgroundColor: COLOR_A }} />
              <span className="text-[8px] font-mono text-[#2D2A26]">{p.degree.toFixed(0)}°</span>
              {isH && (
                <div className="absolute top-full mt-1 bg-[#222] text-white rounded-lg px-3 py-2 text-center whitespace-nowrap z-50">
                  <p className="text-[10px]" style={{ color: COLOR_A }}>{nameA}'s {p.name}</p>
                  <p className="text-[9px] text-[#CCC]">{p.sign_name} {p.degree.toFixed(1)}° · H{p.house}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Person B planets (inner ring) */}
        {psB.map(p => {
          const pos = pol(cx, cy, RpB, p.ang);
          const isH = hov === `B_${p.name}`;
          return (
            <div key={`B_${p.name}`} className="absolute flex flex-col items-center cursor-pointer"
              style={{ left: pos.x - 20, top: pos.y - 24, width: 40, zIndex: isH ? 50 : 10 }}
              onMouseEnter={() => setHov(`B_${p.name}`)} onMouseLeave={() => setHov(null)}>
              <span className="text-lg font-bold leading-none" style={{ color: COLOR_B }}>{P_SYM[p.name]}</span>
              <div className="rounded-full border-2 border-white my-0.5" style={{ width: 8, height: 8, backgroundColor: COLOR_B }} />
              <span className="text-[8px] font-mono text-[#2D2A26]">{p.degree.toFixed(0)}°</span>
              {isH && (
                <div className="absolute top-full mt-1 bg-[#222] text-white rounded-lg px-3 py-2 text-center whitespace-nowrap z-50">
                  <p className="text-[10px]" style={{ color: COLOR_B }}>{nameB}'s {p.name}</p>
                  <p className="text-[9px] text-[#CCC]">{p.sign_name} {p.degree.toFixed(1)}° · H{p.house}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Conjunctions list */}
      {conjunctions.length > 0 && (
        <div className="mt-4 p-3 bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl">
          <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Conjunctions (same planet, within 10°)</p>
          <div className="flex flex-wrap gap-2">
            {conjunctions.map((c, i) => (
              <span key={i} className="px-2 py-1 rounded-full text-[10px] bg-[#F5C518]/15 text-[#2D2A26] border border-[#F5C518]/30">
                {P_SYM[c.planet]} {c.planet} ({c.diff}° apart)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
