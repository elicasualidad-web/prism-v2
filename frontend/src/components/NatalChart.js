/**
 * Prism Natal Chart v4 — SIMPLE AND VISIBLE.
 * No arc paths. Just lines, circles, and text.
 */
import { useState } from 'react';

const SIGNS = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
const SIGN_FULL = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const P_COL = { Sun:'#B8860B', Moon:'#2E6B9E', Mercury:'#3D7A3D', Venus:'#A0365A', Mars:'#C0392B', Jupiter:'#6C3483', Saturn:'#2C3E50', Rahu:'#283593', Ketu:'#6A1B9A' };
const P_SYM = { Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Rahu:'☊', Ketu:'☋' };

function pol(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

export default function NatalChart({ chartData, size = 580, showForceOverlay = false }) {
  const [hov, setHov] = useState(null);
  const [viewMode, setViewMode] = useState('classic');
  const [showAsp, setShowAsp] = useState(false);

  if (!chartData?.planets) return null;
  const cx = size/2, cy = size/2, R1 = size/2-10, R2 = R1-50, Rp = R2-55, Ri = R2-100;
  const L = chartData.lagna_sign;
  const toAng = (lon) => ((lon - L*30 + 180) % 360 + 360) % 360;

  // Spread planets
  const ps = chartData.planets.map(p => ({...p, ang: toAng(p.longitude)}));
  ps.sort((a,b) => a.ang - b.ang);
  for (let pass=0; pass<5; pass++) for (let i=0; i<ps.length; i++) {
    const j = (i+1) % ps.length;
    let g = (ps[j].ang - ps[i].ang + 360) % 360;
    if (g < 18 && g > 0) { ps[i].ang = (ps[i].ang - (18-g)/2 + 360) % 360; ps[j].ang = (ps[j].ang + (18-g)/2) % 360; }
  }

  if (viewMode === 'grid') return (
    <div data-testid="natal-chart-grid">
      <Ctrl v={viewMode} sv={setViewMode} sa={showAsp} ssa={setShowAsp} l={L} />
      <div className="grid grid-cols-3 gap-2 mt-2">
        {chartData.planets.map(p => (
          <div key={p.name} className="p-3 rounded-lg border-2 border-[#D8D3CB] bg-[#F6F3ED] text-center">
            <span style={{color:P_COL[p.name]}} className="text-2xl">{P_SYM[p.name]}</span>
            <p className="text-sm font-bold text-[#2D2A26]">{p.name}{p.retrograde ? ' R' : ''}</p>
            <p className="text-xs text-[#2D2A26]">{p.sign_name} {p.degree.toFixed(1)}°</p>
            <p className="text-[10px] text-[#5C5852]">House {p.house} · {p.dignity}</p>
            {showForceOverlay && <p className="text-sm font-mono font-bold mt-1">{p.force}</p>}
          </div>
        ))}
      </div>
    </div>
  );

  // Aspects
  const asps = [];
  if (showAsp) {
    const ASPT = [{a:60,t:'h',o:6},{a:90,t:'t',o:7},{a:120,t:'h',o:8},{a:180,t:'t',o:8}];
    for (let i=0;i<ps.length;i++) for (let j=i+1;j<ps.length;j++) {
      const d = Math.abs(ps[i].longitude-ps[j].longitude)%360, sd = Math.min(d,360-d);
      for (const asp of ASPT) if (Math.abs(sd-asp.a)<=asp.o) { asps.push({ai:ps[i].ang,bi:ps[j].ang,t:asp.t}); break; }
    }
  }

  return (
    <div data-testid="natal-chart">
      <Ctrl v={viewMode} sv={setViewMode} sa={showAsp} ssa={setShowAsp} l={L} />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto block" style={{background:'#F6F3ED'}}>
        {/* Rings */}
        <circle cx={cx} cy={cy} r={R1} fill="none" stroke="#444" strokeWidth={3}/>
        <circle cx={cx} cy={cy} r={R2} fill="none" stroke="#444" strokeWidth={2.5}/>
        <circle cx={cx} cy={cy} r={Ri} fill="none" stroke="#888" strokeWidth={0.5} strokeDasharray="5,8"/>

        {/* 12 sign dividers + labels */}
        {SIGNS.map((s, i) => {
          const a = ((i - L)*30 + 180 + 360) % 360;
          const [x1,y1] = pol(cx,cy,R1,a), [x2,y2] = pol(cx,cy,R2,a);
          const mid = a + 15;
          const [lx,ly] = pol(cx,cy,(R1+R2)/2, mid);
          const [hx,hy] = pol(cx,cy,R2+16, mid);
          const isAsc = i === L;
          return (
            <g key={`s${i}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#444" strokeWidth={2.5}/>
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
                fill={isAsc ? '#000' : '#333'} fontSize={isAsc ? 20 : 16} fontWeight={isAsc ? '900' : '600'}
                fontFamily="Inter, sans-serif">{s}</text>
              {viewMode !== 'minimal' && (
                <text x={hx} y={hy} textAnchor="middle" dominantBaseline="middle"
                  fill="#444" fontSize={12} fontFamily="JetBrains Mono, monospace">{i+1}</text>
              )}
            </g>
          );
        })}

        {/* ASC arrow */}
        {(() => {
          const [x1,y1] = pol(cx,cy,R1+8,180), [x2,y2] = pol(cx,cy,R2-8,180);
          return (<g>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth={3}/>
            <text x={x1-22} y={y1+1} textAnchor="middle" fill="#000" fontSize={13} fontWeight="900" fontFamily="JetBrains Mono">ASC</text>
          </g>);
        })()}

        {/* Aspects */}
        {asps.map((a,i) => {
          const [x1,y1]=pol(cx,cy,Rp,a.ai), [x2,y2]=pol(cx,cy,Rp,a.bi);
          return <line key={`a${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a.t==='h'?'#4A8A4A':'#C04040'} strokeWidth={1.2} opacity={0.4} strokeDasharray={a.t==='t'?'6,4':''}/>;
        })}

        {/* PLANETS — BIG and BOLD */}
        {ps.map(p => {
          const [px,py] = pol(cx,cy,Rp,p.ang);
          const c = P_COL[p.name];
          const isH = hov === p.name;
          const r = isH ? 14 : 11;

          return (
            <g key={p.name} onMouseEnter={()=>setHov(p.name)} onMouseLeave={()=>setHov(null)} style={{cursor:'pointer'}}>
              {showForceOverlay && <circle cx={px} cy={py} r={r+10+(p.force/100)*15} fill={c} opacity={0.1}/>}
              <circle cx={px} cy={py} r={r+4} fill="#F6F3ED"/>
              <circle cx={px} cy={py} r={r} fill={c} stroke="#F6F3ED" strokeWidth={3}/>
              <text x={px} y={py-r-8} textAnchor="middle" fill={c} fontSize={22} fontWeight="800">{P_SYM[p.name]}</text>
              {viewMode !== 'minimal' && (
                <text x={px} y={py+r+14} textAnchor="middle" fill="#000" fontSize={11} fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {p.degree.toFixed(0)}°{p.retrograde?'R':''}
                </text>
              )}
              {isH && (() => {
                const tx = px > cx ? px-145 : px+18, ty = py-40;
                return (<g>
                  <rect x={tx} y={ty} width={128} height={66} rx={8} fill="#000" opacity={0.95}/>
                  <text x={tx+64} y={ty+18} textAnchor="middle" fill="#FFF" fontSize={13} fontWeight="700">{p.name}</text>
                  <text x={tx+64} y={ty+34} textAnchor="middle" fill="#CCC" fontSize={11}>{p.sign_name} {p.degree.toFixed(1)}° · H{p.house}</text>
                  <text x={tx+64} y={ty+50} textAnchor="middle" fill="#999" fontSize={10}>{p.dignity}{p.retrograde?' · Rx':''}{showForceOverlay?` · ${p.force}`:''}</text>
                </g>);
              })()}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Ctrl({v,sv,sa,ssa,l}) {
  return (
    <div className="flex items-center gap-2 mb-2 flex-wrap">
      {['classic','minimal','grid'].map(m => (
        <button key={m} onClick={()=>sv(m)} className={`px-2.5 py-1 rounded text-[9px] font-mono ${v===m?'bg-[#2D2A26] text-white':'bg-[#F4EFE7] text-[#8C8882]'}`}>
          {m==='classic'?'Wheel':m==='minimal'?'Minimal':'Grid'}
        </button>
      ))}
      <label className="flex items-center gap-1 text-[10px] text-[#8C8882] cursor-pointer"><input type="checkbox" checked={sa} onChange={e=>ssa(e.target.checked)} className="w-3 h-3"/> Aspects</label>
      <span className="text-[10px] text-[#8C8882] font-mono">ASC: {SIGN_FULL[l]}</span>
    </div>
  );
}
