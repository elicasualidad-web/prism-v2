/**
 * Prism Natal Chart — SVG sidereal whole-sign chart renderer.
 * Warm off-white + pastel + calm minimal aesthetic.
 */
import { useState } from 'react';

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_SHORT = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
const SIGN_GLYPHS = ['\u2648','\u2649','\u264A','\u264B','\u264C','\u264D','\u264E','\u264F','\u2650','\u2651','\u2652','\u2653'];

const PLANET_COLORS = {
  Sun: '#A07020', Moon: '#3878A8', Mercury: '#4A7848', Venus: '#A84878',
  Mars: '#B85030', Jupiter: '#6850A0', Saturn: '#484E58', Rahu: '#3840A0', Ketu: '#684890',
};

const PLANET_GLYPHS = {
  Sun: '\u2609', Moon: '\u263D', Mercury: '\u263F', Venus: '\u2640',
  Mars: '\u2642', Jupiter: '\u2643', Saturn: '\u2644', Rahu: '\u260A', Ketu: '\u260B',
};

const ASPECT_ANGLES = [
  { angle: 60, name: 'sextile', type: 'harmonic', orb: 6 },
  { angle: 90, name: 'square', type: 'tension', orb: 7 },
  { angle: 120, name: 'trine', type: 'harmonic', orb: 8 },
  { angle: 180, name: 'opposition', type: 'tension', orb: 8 },
];
const ASPECT_COLORS = { harmonic: '#8CB89A', tension: '#C47A9E', neutral: '#C4BFB8' };

function polar(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export default function NatalChart({ chartData, size = 460, showForceOverlay = false }) {
  const [showAspects, setShowAspects] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [viewMode, setViewMode] = useState('classic');

  if (!chartData?.planets) return null;

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 16;
  const signBandOuter = outerR;
  const signBandInner = outerR - 40;
  const planetR = signBandInner - 40;
  const innerR = signBandInner - 80;

  const lagnaSign = chartData.lagna_sign;

  function signStartAngle(signIndex) {
    return ((signIndex - lagnaSign) * 30 + 180 + 360) % 360;
  }

  function lonToAngle(lon) {
    const offset = lagnaSign * 30;
    return ((lon - offset + 180) % 360 + 360) % 360;
  }

  // Spread overlapping planets
  function spreadPlanets(planets) {
    const placed = planets.map(p => ({ ...p, renderAngle: lonToAngle(p.longitude) }));
    placed.sort((a, b) => a.renderAngle - b.renderAngle);
    const minGap = 14;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < placed.length; i++) {
        const next = placed[(i + 1) % placed.length];
        let diff = (next.renderAngle - placed[i].renderAngle + 360) % 360;
        if (diff < minGap && diff > 0) {
          placed[i].renderAngle = (placed[i].renderAngle - (minGap - diff) / 2 + 360) % 360;
          next.renderAngle = (next.renderAngle + (minGap - diff) / 2) % 360;
        }
      }
    }
    return placed;
  }

  // Grid view
  if (viewMode === 'grid') {
    return (
      <div data-testid="natal-chart-grid">
        <div className="flex items-center gap-2 mb-3">
          <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
          <span className="text-[10px] text-[#8C8882]">ASC: {SIGN_NAMES[lagnaSign]}</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {chartData.planets.map(p => (
            <div key={p.name} className="p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span style={{ color: PLANET_COLORS[p.name] }} className="text-lg">{PLANET_GLYPHS[p.name]}</span>
                <span className="text-xs font-medium text-[#2D2A26]">{p.name}</span>
                {p.retrograde && <span className="text-[9px] text-[#C47A5A] font-mono">R</span>}
              </div>
              <p className="text-[10px] text-[#5C5852]">{p.sign_name} {p.degree.toFixed(1)}°</p>
              <p className="text-[10px] text-[#8C8882]">House {p.house} · {p.dignity}</p>
              {showForceOverlay && <p className="text-xs font-mono font-medium text-[#2D2A26] mt-1">{p.force}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const placedPlanets = spreadPlanets(chartData.planets);
  const isMinimal = viewMode === 'minimal';

  // Compute aspects
  const aspects = [];
  if (showAspects) {
    for (let i = 0; i < placedPlanets.length; i++) {
      for (let j = i + 1; j < placedPlanets.length; j++) {
        const diff = Math.abs(placedPlanets[i].longitude - placedPlanets[j].longitude) % 360;
        const shortDiff = Math.min(diff, 360 - diff);
        for (const asp of ASPECT_ANGLES) {
          if (Math.abs(shortDiff - asp.angle) <= asp.orb) {
            aspects.push({ a: placedPlanets[i], b: placedPlanets[j], type: asp.type });
            break;
          }
        }
      }
    }
  }

  return (
    <div data-testid="natal-chart">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
        <label className="flex items-center gap-1.5 text-[10px] text-[#8C8882] cursor-pointer select-none">
          <input type="checkbox" checked={showAspects} onChange={e => setShowAspects(e.target.checked)} className="w-3 h-3 accent-[#2D2A26]" />
          Aspects
        </label>
        <span className="text-[10px] text-[#8C8882] font-mono">ASC: {SIGN_NAMES[lagnaSign]}</span>
      </div>

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto block">
        {/* Outer background */}
        <circle cx={cx} cy={cy} r={outerR} fill="#FAF8F4" stroke="#D8D3CB" strokeWidth={1} />

        {/* Sign band background */}
        {Array.from({ length: 12 }, (_, i) => {
          const startA = signStartAngle(i);
          const endA = signStartAngle(i + 1);
          const s1 = polar(cx, cy, signBandOuter, startA);
          const s2 = polar(cx, cy, signBandOuter, endA);
          const i1 = polar(cx, cy, signBandInner, startA);
          const i2 = polar(cx, cy, signBandInner, endA);
          const large = 0;
          const fill = i % 2 === 0 ? '#EBE6DC' : '#F6F3ED';
          const d = `M ${s1.x} ${s1.y} A ${signBandOuter} ${signBandOuter} 0 ${large} 1 ${s2.x} ${s2.y} L ${i2.x} ${i2.y} A ${signBandInner} ${signBandInner} 0 ${large} 0 ${i1.x} ${i1.y} Z`;
          return <path key={`band-${i}`} d={d} fill={fill} stroke="#D8D3CB" strokeWidth={0.5} />;
        })}

        {/* Sign glyphs + names */}
        {Array.from({ length: 12 }, (_, i) => {
          const mid = signStartAngle(i) + 15;
          const glyphPos = polar(cx, cy, (signBandOuter + signBandInner) / 2 + 2, mid);
          const isAsc = i === lagnaSign;
          return (
            <g key={`sign-${i}`}>
              <text x={glyphPos.x} y={glyphPos.y} textAnchor="middle" dominantBaseline="middle"
                fill={isAsc ? '#2D2A26' : '#6A655E'} fontSize={isAsc ? 15 : 13}
                fontWeight={isAsc ? '700' : '400'}>
                {SIGN_GLYPHS[i]}
              </text>
              {!isMinimal && (
                <text x={glyphPos.x} y={glyphPos.y + 11} textAnchor="middle" dominantBaseline="middle"
                  fill="#B0AAA2" fontSize={7} fontFamily="Inter, sans-serif">
                  {SIGN_SHORT[i]}
                </text>
              )}
            </g>
          );
        })}

        {/* Inner circle */}
        <circle cx={cx} cy={cy} r={signBandInner} fill="none" stroke="#D8D3CB" strokeWidth={0.5} />
        <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#EAE5DD" strokeWidth={0.5} strokeDasharray="3,5" />

        {/* House numbers */}
        {!isMinimal && Array.from({ length: 12 }, (_, i) => {
          const mid = signStartAngle(lagnaSign) + i * 30 + 15;
          const pos = polar(cx, cy, signBandInner - 12, (i * 30 + 195) % 360);
          return (
            <text key={`house-${i}`} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
              fill="#C4BFB8" fontSize={9} fontFamily="JetBrains Mono, monospace">
              {i + 1}
            </text>
          );
        })}

        {/* ASC arrow */}
        {(() => {
          const a1 = polar(cx, cy, signBandOuter + 4, 180);
          const a2 = polar(cx, cy, signBandInner - 4, 180);
          return (
            <g>
              <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} stroke="#2D2A26" strokeWidth={2} />
              <text x={a1.x - 18} y={a1.y + 1} textAnchor="middle" dominantBaseline="middle"
                fill="#2D2A26" fontSize={8} fontWeight="700" fontFamily="JetBrains Mono, monospace">ASC</text>
            </g>
          );
        })()}

        {/* Aspect lines */}
        {aspects.map((asp, i) => {
          const aPos = polar(cx, cy, planetR, asp.a.renderAngle);
          const bPos = polar(cx, cy, planetR, asp.b.renderAngle);
          return (
            <line key={`asp-${i}`} x1={aPos.x} y1={aPos.y} x2={bPos.x} y2={bPos.y}
              stroke={ASPECT_COLORS[asp.type]} strokeWidth={0.8} opacity={0.5}
              strokeDasharray={asp.type === 'tension' ? '4,3' : 'none'} />
          );
        })}

        {/* Planets */}
        {placedPlanets.map(p => {
          const pos = polar(cx, cy, planetR, p.renderAngle);
          const color = PLANET_COLORS[p.name];
          const forceOpacity = showForceOverlay ? 0.4 + (p.force / 100) * 0.6 : 1;
          const glowR = showForceOverlay ? 6 + (p.force / 100) * 16 : 0;
          const isHov = hoveredPlanet === p.name;
          const dotR = isHov ? 8 : 6;

          return (
            <g key={p.name}
              onMouseEnter={() => setHoveredPlanet(p.name)}
              onMouseLeave={() => setHoveredPlanet(null)}
              style={{ cursor: 'pointer' }}>
              {/* Force glow */}
              {showForceOverlay && <circle cx={pos.x} cy={pos.y} r={glowR} fill={color} opacity={0.15} />}
              {/* White backing for contrast */}
              <circle cx={pos.x} cy={pos.y} r={dotR + 6} fill="#FAF8F4" opacity={0.9} />
              {/* Planet dot */}
              <circle cx={pos.x} cy={pos.y} r={dotR} fill={color} stroke="#FAF8F4" strokeWidth={2} opacity={forceOpacity} />
              {/* Glyph above */}
              <text x={pos.x} y={pos.y - 15} textAnchor="middle" fill={color}
                fontSize={16} fontWeight="700" opacity={forceOpacity}>
                {PLANET_GLYPHS[p.name]}
              </text>
              {/* Name + degree below */}
              {!isMinimal && (
                <text x={pos.x} y={pos.y + 16} textAnchor="middle" fill="#2D2A26"
                  fontSize={8} fontWeight="500" fontFamily="JetBrains Mono, monospace">
                  {p.name.slice(0, 3)} {p.degree.toFixed(0)}°{p.retrograde ? 'R' : ''}
                </text>
              )}
              {/* Hover tooltip */}
              {isHov && (
                <g>
                  <rect x={pos.x > cx ? pos.x - 130 : pos.x + 14} y={pos.y - 32} width={116} height={56} rx={8}
                    fill="#2D2A26" opacity={0.92} />
                  <text x={pos.x > cx ? pos.x - 72 : pos.x + 72} y={pos.y - 16} textAnchor="middle"
                    fill="#FAF8F4" fontSize={11} fontWeight="600" fontFamily="Inter">{p.name}</text>
                  <text x={pos.x > cx ? pos.x - 72 : pos.x + 72} y={pos.y} textAnchor="middle"
                    fill="#C4BFB8" fontSize={9} fontFamily="Inter">
                    {p.sign_name} {p.degree.toFixed(1)}° · H{p.house}
                  </text>
                  <text x={pos.x > cx ? pos.x - 72 : pos.x + 72} y={pos.y + 14} textAnchor="middle"
                    fill="#8C8882" fontSize={8} fontFamily="Inter">
                    {p.dignity}{p.retrograde ? ' · Rx' : ''}{showForceOverlay ? ` · ${p.force}` : ''}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ViewToggle({ viewMode, setViewMode }) {
  return (
    <div className="flex gap-1">
      {[
        { key: 'classic', label: 'Wheel' },
        { key: 'minimal', label: 'Minimal' },
        { key: 'grid', label: 'Grid' },
      ].map(v => (
        <button key={v.key} onClick={() => setViewMode(v.key)}
          className={`px-2.5 py-1 rounded text-[9px] font-mono transition-colors ${
            viewMode === v.key ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882] hover:text-[#2D2A26]'
          }`}>
          {v.label}
        </button>
      ))}
    </div>
  );
}
