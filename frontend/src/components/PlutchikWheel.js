/**
 * Plutchik Wheel — radial SVG visualization of 8 emotions.
 * Two overlapping "petals" — good state (filled) and stress state (outline).
 */

const EMOTIONS_ORDER = ['joy', 'trust', 'fear', 'surprise', 'sadness', 'disgust', 'anger', 'anticipation'];

const COLORS = {
  joy: '#F6E6A8', trust: '#2D9B2D', fear: '#6B3FA0', surprise: '#1E7FCB',
  sadness: '#93B8E0', disgust: '#D63384', anger: '#E40303', anticipation: '#FF8C00',
};

const LABELS = {
  joy: 'Joy', trust: 'Trust', fear: 'Fear', surprise: 'Surprise',
  sadness: 'Sadness', disgust: 'Disgust', anger: 'Anger', anticipation: 'Anticipation',
};

export default function PlutchikWheel({ goodVector, stressVector, size = 280 }) {
  if (!goodVector) return null;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 36; // leave room for labels
  const angleStep = (2 * Math.PI) / 8;
  const startAngle = -Math.PI / 2; // start from top

  function polarToXY(angle, radius) {
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  }

  function buildPath(vector) {
    const points = EMOTIONS_ORDER.map((emo, i) => {
      const val = (vector[emo] || 0) / 100;
      const r = val * maxR;
      const angle = startAngle + i * angleStep;
      return polarToXY(angle, r);
    });
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  }

  // Grid circles
  const gridLevels = [25, 50, 75, 100];

  return (
    <div className="flex flex-col items-center" data-testid="plutchik-wheel">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Grid circles */}
        {gridLevels.map(level => (
          <circle
            key={level}
            cx={cx} cy={cy}
            r={(level / 100) * maxR}
            fill="none" stroke="#EAE5DD" strokeWidth={0.5}
            strokeDasharray={level === 100 ? "none" : "2,3"}
          />
        ))}

        {/* Grid lines (spokes) */}
        {EMOTIONS_ORDER.map((emo, i) => {
          const angle = startAngle + i * angleStep;
          const end = polarToXY(angle, maxR + 4);
          return (
            <line key={emo} x1={cx} y1={cy} x2={end.x} y2={end.y}
              stroke="#EAE5DD" strokeWidth={0.5} />
          );
        })}

        {/* Stress state (outline, behind) */}
        {stressVector && (
          <path
            d={buildPath(stressVector)}
            fill="none"
            stroke="#F4B6B6"
            strokeWidth={1.5}
            strokeDasharray="4,3"
            opacity={0.7}
          />
        )}

        {/* Good state (filled) */}
        <path
          d={buildPath(goodVector)}
          fill="#BFD8C1"
          fillOpacity={0.2}
          stroke="#BFD8C1"
          strokeWidth={1.5}
        />

        {/* Dots on good state vertices */}
        {EMOTIONS_ORDER.map((emo, i) => {
          const val = (goodVector[emo] || 0) / 100;
          const r = val * maxR;
          const angle = startAngle + i * angleStep;
          const p = polarToXY(angle, r);
          return (
            <circle key={`dot-${emo}`} cx={p.x} cy={p.y} r={3}
              fill={COLORS[emo]} stroke="#FAF8F4" strokeWidth={1} />
          );
        })}

        {/* Labels */}
        {EMOTIONS_ORDER.map((emo, i) => {
          const angle = startAngle + i * angleStep;
          const labelR = maxR + 20;
          const p = polarToXY(angle, labelR);
          const val = Math.round(goodVector[emo] || 0);
          return (
            <text key={`label-${emo}`} x={p.x} y={p.y}
              textAnchor="middle" dominantBaseline="middle"
              fill="#5C5852" fontSize={9} fontFamily="Inter, sans-serif">
              {LABELS[emo]}
            </text>
          );
        })}

        {/* Center value labels for good state */}
        {EMOTIONS_ORDER.map((emo, i) => {
          const val = goodVector[emo] || 0;
          if (val < 30) return null;
          const angle = startAngle + i * angleStep;
          const r = (val / 100) * maxR * 0.6;
          const p = polarToXY(angle, r);
          return (
            <text key={`val-${emo}`} x={p.x} y={p.y}
              textAnchor="middle" dominantBaseline="middle"
              fill="#2D2A26" fontSize={9} fontFamily="JetBrains Mono, monospace"
              fontWeight="500">
              {Math.round(val)}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-[2px] bg-[#BFD8C1] rounded" />
          <span className="text-[10px] text-[#8C8882]">Good state</span>
        </div>
        {stressVector && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] bg-[#F4B6B6] rounded" style={{ borderTop: '1px dashed #F4B6B6' }} />
            <span className="text-[10px] text-[#8C8882]">Stress state</span>
          </div>
        )}
      </div>
    </div>
  );
}
