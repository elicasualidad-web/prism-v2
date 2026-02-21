/**
 * Prism Natal Chart — SVG sidereal whole-sign chart renderer.
 * Warm off-white + pastel + calm minimal aesthetic.
 */
import { useState } from 'react';

const SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_GLYPHS = ['\u2648','\u2649','\u264A','\u264B','\u264C','\u264D','\u264E','\u264F','\u2650','\u2651','\u2652','\u2653'];

const PLANET_COLORS = {
  Sun: '#D4A843', Moon: '#93B8E0', Mercury: '#A8C4A0', Venus: '#D4A0B8',
  Mars: '#D4A08A', Jupiter: '#B8A0D4', Saturn: '#8C9098', Rahu: '#7B82B8', Ketu: '#A890B8',
};

const PLANET_GLYPHS = {
  Sun: '\u2609', Moon: '\u263D', Mercury: '\u263F', Venus: '\u2640',
  Mars: '\u2642', Jupiter: '\u2643', Saturn: '\u2644', Rahu: '\u260A', Ketu: '\u260B',
};

const ASPECT_ANGLES = [
  { angle: 0, name: 'conjunction', type: 'neutral', orb: 8 },
  { angle: 60, name: 'sextile', type: 'harmonic', orb: 6 },
  { angle: 90, name: 'square', type: 'tension', orb: 7 },
  { angle: 120, name: 'trine', type: 'harmonic', orb: 8 },
  { angle: 180, name: 'opposition', type: 'tension', orb: 8 },
];

const ASPECT_COLORS = { harmonic: '#BFD8C1', tension: '#D4A0B8', neutral: '#DDD8D0' };

function polar(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export default function NatalChart({ chartData, size = 500, showForceOverlay = false }) {
  const [showAspects, setShowAspects] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [viewMode, setViewMode] = useState('classic'); // classic | minimal | grid

  if (!chartData?.planets) return null;

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 20;
  const signR = outerR - 30;    // inner edge of sign band
  const houseR = signR - 8;     // house number ring
  const planetR = signR - 45;   // planet placement ring
  const innerR = signR - 80;    // inner circle

  const lagnaSign = chartData.lagna_sign;
  // In whole-sign: sign 1 starts at lagna_sign. ASC degree within that sign.
  // Rotate so house 1 (lagna sign) is at the left (180°)
  const ascOffset = lagnaSign * 30;

  function signAngle(signIndex) {
    return ((signIndex - lagnaSign) * 30 + 180) % 360;
  }

  function lonToAngle(lon) {
    return (lon - ascOffset + 180) % 360;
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
                {p.retrograde && <span className="text-[9px] text-[#D4A08A]">R</span>}
              </div>
              <p className="text-[10px] text-[#5C5852]">{p.sign_name} {p.degree.toFixed(1)}°</p>
              <p className="text-[10px] text-[#8C8882]">House {p.house} · {p.dignity}</p>
              {showForceOverlay && <p className="text-xs font-mono text-[#2D2A26] mt-1">{p.force}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Compute aspects
  const aspects = [];
  if (showAspects) {
    const planets = chartData.planets;
    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        const diff = Math.abs(planets[i].longitude - planets[j].longitude) % 360;
        const shortDiff = Math.min(diff, 360 - diff);
        for (const asp of ASPECT_ANGLES) {
          if (asp.angle === 0) continue; // skip conjunctions for cleanliness
          if (Math.abs(shortDiff - asp.angle) <= asp.orb) {
            aspects.push({ a: planets[i], b: planets[j], type: asp.type, name: asp.name });
            break;
          }
        }
      }
    }
  }

  const isMinimal = viewMode === 'minimal';

  return (
    <div data-testid="natal-chart">
      <div className="flex items-center gap-2 mb-3">
        <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
        <label className="flex items-center gap-1.5 text-[10px] text-[#8C8882] cursor-pointer">
          <input type="checkbox" checked={showAspects} onChange={e => setShowAspects(e.target.checked)} className="w-3 h-3" />
          Aspects
        </label>
        <span className="text-[10px] text-[#8C8882]">ASC: {SIGN_NAMES[lagnaSign]}</span>
      </div>

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
        {/* Background */}
        <circle cx={cx} cy={cy} r={outerR} fill="#FAF8F4" stroke="#EAE5DD" strokeWidth={1} />

        {/* Sign segments */}
        {Array.from({ length: 12 }, (_, i) => {
          const startA = signAngle(i);
          const endA = signAngle(i + 1);
          const mid = startA + 15;
          const p1o = polar(cx, cy, outerR, startA);
          const p1i = polar(cx, cy, signR, startA);
          const labelPos = polar(cx, cy, (outerR + signR) / 2, mid);
          const isLagna = i === lagnaSign;
          return (
            <g key={`sign-${i}`}>
              <line x1={p1o.x} y1={p1o.y} x2={p1i.x} y2={p1i.y} stroke="#EAE5DD" strokeWidth={0.5} />
              {!isMinimal && (
                <text x={labelPos.x} y={labelPos.y} textAnchor="middle" dominantBaseline="middle"
                  fill={isLagna ? '#2D2A26' : '#8C8882'} fontSize={isLagna ? 11 : 9}
                  fontWeight={isLagna ? '600' : '400'} fontFamily="Inter, sans-serif">
                  {SIGN_GLYPHS[i]}
                </text>
              )}
            </g>
          );
        })}

        {/* Inner circles */}
        <circle cx={cx} cy={cy} r={signR} fill="none" stroke="#EAE5DD" strokeWidth={0.5} />
        <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#EAE5DD" strokeWidth={0.5} strokeDasharray="2,4" />

        {/* House numbers */}
        {!isMinimal && Array.from({ length: 12 }, (_, i) => {
          const mid = signAngle(lagnaSign) + i * 30 + 15;
          const pos = polar(cx, cy, houseR, (i * 30 + 195) % 360);
          return (
            <text key={`house-${i}`} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
              fill="#C4BFB8" fontSize={8} fontFamily="JetBrains Mono, monospace">
              {i + 1}
            </text>
          );
        })}

        {/* ASC marker */}
        {(() => {
          const ascAngle = 180; // ASC is always at left in this layout
          const p1 = polar(cx, cy, outerR + 2, ascAngle);
          const p2 = polar(cx, cy, outerR - 12, ascAngle);
          return (
            <g>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#2D2A26" strokeWidth={1.5} />
              <text x={p1.x - 16} y={p1.y} textAnchor="middle" dominantBaseline="middle"
                fill="#2D2A26" fontSize={9} fontWeight="600" fontFamily="JetBrains Mono, monospace">
                ASC
              </text>
            </g>
          );
        })()}

        {/* Aspect lines */}
        {aspects.map((asp, i) => {
          const aPos = polar(cx, cy, planetR, lonToAngle(asp.a.longitude));
          const bPos = polar(cx, cy, planetR, lonToAngle(asp.b.longitude));
          return (
            <line key={`asp-${i}`} x1={aPos.x} y1={aPos.y} x2={bPos.x} y2={bPos.y}
              stroke={ASPECT_COLORS[asp.type]} strokeWidth={0.7} opacity={0.4}
              strokeDasharray={asp.type === 'tension' ? '3,3' : 'none'} />
          );
        })}

        {/* Planets */}
        {chartData.planets.map(p => {
          const angle = lonToAngle(p.longitude);
          const pos = polar(cx, cy, planetR, angle);
          const color = PLANET_COLORS[p.name];
          const forceScale = showForceOverlay ? 0.3 + (p.force / 100) * 0.7 : 1;
          const glowR = showForceOverlay ? 4 + (p.force / 100) * 12 : 0;
          const isHovered = hoveredPlanet === p.name;

          return (
            <g key={p.name}
              onMouseEnter={() => setHoveredPlanet(p.name)}
              onMouseLeave={() => setHoveredPlanet(null)}
              style={{ cursor: 'pointer' }}>
              {/* Force glow */}
              {showForceOverlay && glowR > 0 && (
                <circle cx={pos.x} cy={pos.y} r={glowR} fill={color} opacity={0.15} />
              )}
              {/* Planet dot */}
              <circle cx={pos.x} cy={pos.y} r={isHovered ? 6 : 4} fill={color}
                stroke="#FAF8F4" strokeWidth={1.5} opacity={forceScale} />
              {/* Glyph */}
              <text x={pos.x} y={pos.y - 10} textAnchor="middle" fill={color}
                fontSize={isMinimal ? 14 : 11} fontFamily="serif">
                {PLANET_GLYPHS[p.name]}
              </text>
              {/* Retrograde */}
              {p.retrograde && (
                <text x={pos.x + 8} y={pos.y - 6} fill="#D4A08A" fontSize={7} fontFamily="JetBrains Mono">R</text>
              )}
              {/* Hover tooltip */}
              {isHovered && (
                <g>
                  <rect x={pos.x + 12} y={pos.y - 28} width={120} height={52} rx={6}
                    fill="#FAF8F4" stroke="#EAE5DD" strokeWidth={0.5} />
                  <text x={pos.x + 18} y={pos.y - 14} fill="#2D2A26" fontSize={10} fontWeight="600" fontFamily="Inter">{p.name}</text>
                  <text x={pos.x + 18} y={pos.y} fill="#5C5852" fontSize={9} fontFamily="Inter">
                    {p.sign_name} {p.degree.toFixed(1)}° · H{p.house}
                  </text>
                  <text x={pos.x + 18} y={pos.y + 14} fill="#8C8882" fontSize={8} fontFamily="Inter">
                    {p.dignity}{p.retrograde ? ' · Retrograde' : ''}{showForceOverlay ? ` · Force: ${p.force}` : ''}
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
          className={`px-2 py-0.5 rounded text-[9px] font-mono transition-colors ${
            viewMode === v.key ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882] hover:text-[#2D2A26]'
          }`}>
          {v.label}
        </button>
      ))}
    </div>
  );
}
