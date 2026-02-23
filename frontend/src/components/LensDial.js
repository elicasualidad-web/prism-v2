import { useState, useRef } from 'react';
import { Heart, Sparkles, Blocks } from 'lucide-react';
import { LENS_DATA, getRangeLabel, getTranslatedLensData } from './LensExplorer';
import { useI18n } from '../contexts/I18nContext';

const LENS_KEYS = ['closeness', 'friendship', 'build'];

const CORNERS = {
  closeness: { x: 50, y: 8 },    // top
  friendship: { x: 8, y: 82 },   // bottom-left
  build: { x: 92, y: 82 },       // bottom-right
};

// Indicator positions — inside the triangle, offset inward from corners
const INNER = {
  closeness: { x: 50, y: 28 },
  friendship: { x: 25, y: 68 },
  build: { x: 75, y: 68 },
};

// Label positions — outside the triangle edges, pushed further out
const LABEL_POS = {
  closeness: { left: '50%', top: '-18px', transform: 'translateX(-50%)' },
  friendship: { left: '-20px', bottom: '-18px' },
  build: { right: '-20px', bottom: '-18px' },
};

const ICONS = { closeness: Heart, friendship: Sparkles, build: Blocks };

export default function LensDial({ active, onChange, scores, forces, showPanel = true }) {
  const { t } = useI18n();
  const translatedLens = getTranslatedLensData(t);
  const [hovering, setHovering] = useState(null);
  const lens = translatedLens[active];
  const Icon = ICONS[active];
  const score = scores?.[active];
  const hasScores = scores && typeof score === 'number';
  const isHigh = score >= 60;
  const examples = isHigh ? lens.examples.high : lens.examples.low;
  const pos = INNER[active];

  return (
    <div data-testid="lens-dial">
      {/* Triangle selector */}
      <div className="relative mx-auto" style={{ width: 230, height: 210 }} data-testid="lens-triangle">
        {/* Triangle shape — SVG */}
        <svg viewBox="0 0 100 90" className="absolute" style={{ left: 15, top: 25, width: 200, height: 170 }}>
          {/* Triangle outline */}
          <polygon
            points="50,5 5,85 95,85"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="text-[#EAE5DD]"
          />
          {/* Gradient fill based on active lens */}
          <polygon
            points="50,5 5,85 95,85"
            fill={lens.color + '08'}
            stroke="none"
          />
          {/* Connection lines from indicator to other inner positions */}
          {LENS_KEYS.filter(k => k !== active).map(k => {
            const c = INNER[k];
            return (
              <line key={k} x1={pos.x} y1={pos.y} x2={c.x} y2={c.y}
                stroke="currentColor" className="text-[#EAE5DD]" strokeWidth="0.8" strokeDasharray="3,3" />
            );
          })}
          {/* Small dots at each inner position */}
          {LENS_KEYS.map(k => {
            const c = INNER[k];
            const l = translatedLens[k];
            const isAct = active === k;
            return isAct ? null : (
              <circle key={k} cx={c.x} cy={c.y} r="3" fill={l.color + '30'} stroke={l.color + '50'} strokeWidth="0.5" />
            );
          })}
          {/* Active indicator — animated circle */}
          <circle
            cx={pos.x} cy={pos.y} r="7"
            fill={lens.color}
            className="transition-all duration-500 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${lens.color}50)` }}
          />
          <circle
            cx={pos.x} cy={pos.y} r="3.5"
            fill="white"
            className="transition-all duration-500 ease-out"
          />
        </svg>


        {/* Corner labels — outside the triangle */}
        {LENS_KEYS.map(key => {
          const l = translatedLens[key];
          const LIcon = ICONS[key];
          const isActive = active === key;
          const isHov = hovering === key;
          const s = scores?.[key];

          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              onMouseEnter={() => setHovering(key)}
              onMouseLeave={() => setHovering(null)}
              data-testid={`dial-${key}`}
              className={`absolute flex flex-col items-center gap-0.5 transition-all duration-300 ${isActive ? 'scale-110' : isHov ? 'scale-105' : 'opacity-60 hover:opacity-100'}`}
              style={LABEL_POS[key]}
            >
              <LIcon className="w-4 h-4" strokeWidth={1.5} style={{ color: isActive ? l.color : '#8C8882' }} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-[#2D2A26]' : 'text-[#8C8882]'}`}>
                {l.name}
              </span>
              {typeof s === 'number' && (
                <span className="text-[9px] font-mono" style={{ color: isActive ? l.color : '#8C8882' }}>
                  {Math.round(s)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel — active lens details */}
      {showPanel && (
        <div
          className="mt-4 rounded-xl border p-4 transition-all duration-300 animate-fade-in"
          style={{ backgroundColor: lens.color + '08', borderColor: lens.color + '25' }}
          data-testid={`dial-panel-${active}`}
        >
          <div className="flex items-center gap-2 mb-2">
            <Icon className="w-4 h-4" strokeWidth={1.5} style={{ color: lens.color }} />
            <span className="text-sm font-medium text-[#2D2A26]">{lens.name}{lens.subtitle ? ` ${lens.subtitle}` : ''}</span>
            {hasScores && (
              <span className="ml-auto px-2 py-0.5 rounded-full text-[9px] font-mono font-medium"
                style={{ backgroundColor: lens.color + '18', color: lens.color }}>
                {getRangeLabel(score, lens.rangeLabels)} · {Math.round(score)}
              </span>
            )}
          </div>

          <p className="text-xs text-[#2D2A26] mb-3">{lens.definition}</p>

          {/* High / Low compact */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className={`rounded-lg px-3 py-2 bg-[#FAF8F4] ${isHigh && hasScores ? 'ring-1' : ''}`}
              style={{ ringColor: isHigh && hasScores ? lens.color + '40' : 'transparent' }}>
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-0.5">{t('lens.high_label')}</p>
              <p className="text-[10px] text-[#2D2A26]">{lens.high}</p>
            </div>
            <div className={`rounded-lg px-3 py-2 bg-[#FAF8F4] ${!isHigh && hasScores ? 'ring-1' : ''}`}
              style={{ ringColor: !isHigh && hasScores ? lens.color + '40' : 'transparent' }}>
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-0.5">{t('lens.low_label')}</p>
              <p className="text-[10px] text-[#2D2A26]">{lens.low}</p>
            </div>
          </div>

          {/* Used for */}
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#FAF8F4] mb-3">
            <span className="text-[8px] font-mono uppercase text-[#8C8882]">{t('lens.sorts_by')}:</span>
            <span className="text-[10px] text-[#2D2A26] italic">"{lens.usedFor}"</span>
          </div>

          {/* Examples */}
          {hasScores ? (
            <div className="mb-3">
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-1.5">
                {t('lens.sounds_like_you')} ({isHigh ? t('lens.high_label').toLowerCase() : t('lens.low_label').toLowerCase()})
              </p>
              {examples.map((ex, i) => (
                <p key={i} className="text-[10px] text-[#5C5852] flex items-start gap-1.5 mb-1">
                  <span className="w-1 h-1 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: lens.color }} />
                  {ex}
                </p>
              ))}
            </div>
          ) : (
            <div className="mb-3">
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-1.5">{t('lens.what_it_sounds_like')}</p>
              {lens.examples.high.slice(0, 2).map((ex, i) => (
                <p key={i} className="text-[10px] text-[#5C5852] italic flex items-start gap-1.5 mb-1">
                  <span className="w-1 h-1 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: lens.color }} />
                  {ex}
                </p>
              ))}
            </div>
          )}

          {/* Why this score? */}
          {hasScores && forces && (
            <details className="group">
              <summary className="text-[9px] text-[#8C8882] hover:text-[#2D2A26] cursor-pointer transition-colors" data-testid={`dial-why-${active}`}>
                {t('lens.why_this_score')}
              </summary>
              <div className="mt-2 p-2.5 rounded-lg bg-[#FAF8F4] space-y-1 animate-fade-in">
                {lens.drivers.map(d => (
                  <div key={d.planet} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1 h-1 rounded-full ${d.weight === 'primary' ? '' : 'opacity-50'}`} style={{ backgroundColor: lens.color }} />
                      <span className="text-[10px] text-[#2D2A26]">{d.planet}</span>
                      <span className="text-[9px] text-[#8C8882]">{d.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#5C5852]">{Math.round(forces[d.planet] || 0)}</span>
                  </div>
                ))}
                <p className="text-[9px] text-[#8C8882] pt-1 border-t border-[#EAE5DD]">
                  {lens.drivers.filter(d => d.weight === 'primary').map(d => d.planet).join(' + ')} {t('lens.shape_your_style', { lens: lens.name.toLowerCase() })}
                </p>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
