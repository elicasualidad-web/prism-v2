import { useState } from 'react';
import { Heart, Sparkles, Blocks } from 'lucide-react';

const LENS_DATA = {
  closeness: {
    name: 'Closeness',
    icon: Heart,
    color: '#E40303',
    bgLight: '#E40303',
    definition: 'How you approach emotional depth and 1:1 bonding.',
    high: 'Bonds fast, wants emotional depth, drawn to vulnerability.',
    low: 'Needs space, opens slowly, protects inner world.',
    usedFor: 'Who feels safe to go deep with',
    examples: {
      high: [
        'I prefer 1:1 time over group hangs.',
        'I bond through vulnerability.',
        'I feel distant if it stays surface-level.',
      ],
      low: [
        'I need alone time to recharge after closeness.',
        'I show care through actions, not words.',
        'Too much too fast makes me pull back.',
      ],
    },
    drivers: [
      { planet: 'Venus', label: 'Bonding drive', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional access', weight: 'primary' },
      { planet: 'Ketu', label: 'Letting go ability', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Space', mid: 'Balanced', high: 'Depth' },
  },
  friendship: {
    name: 'Friendship',
    subtitle: 'Pace',
    icon: Sparkles,
    color: '#1E7FCB',
    bgLight: '#1E7FCB',
    definition: 'How you build and maintain platonic bonds.',
    high: 'Quick to warm up, socially fluid, easy rapport.',
    low: 'Selective with energy, slow to trust, fewer but deeper.',
    usedFor: 'Who you\'ll actually enjoy spending time with',
    examples: {
      high: [
        'I make friends easily in new environments.',
        'I enjoy loose, spontaneous plans.',
        'I energize around people.',
      ],
      low: [
        'My inner circle is small and intentional.',
        'I take months to really trust someone.',
        'I prefer quality time over social frequency.',
      ],
    },
    drivers: [
      { planet: 'Mercury', label: 'Communication ease', weight: 'primary' },
      { planet: 'Jupiter', label: 'Openness & warmth', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional rhythm', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Selective', mid: 'Balanced', high: 'Open' },
  },
  build: {
    name: 'Build',
    subtitle: 'Together',
    icon: Blocks,
    color: '#2D9B2D',
    bgLight: '#2D9B2D',
    definition: 'How you work alongside others toward shared goals.',
    high: 'Natural team player, co-creates well, shares the load.',
    low: 'Prefers solo execution, needs clear role separation.',
    usedFor: 'Who you can actually build something with',
    examples: {
      high: [
        'I thrive on shared projects and goals.',
        'I delegate naturally and trust the team.',
        'Collaboration energizes me.',
      ],
      low: [
        'I do my best work alone.',
        'I need clear ownership and boundaries.',
        'Group decisions slow me down.',
      ],
    },
    drivers: [
      { planet: 'Saturn', label: 'Structure & discipline', weight: 'primary' },
      { planet: 'Mars', label: 'Execution drive', weight: 'primary' },
      { planet: 'Sun', label: 'Leadership', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Solo', mid: 'Flexible', high: 'Team' },
  },
};

const LENS_KEYS = ['closeness', 'friendship', 'build'];

function getRangeLabel(value, labels) {
  if (value <= 33) return labels.low;
  if (value <= 66) return labels.mid;
  return labels.high;
}

export default function LensExplorer({ scores, forces, compact = false }) {
  const [active, setActive] = useState('closeness');
  const lens = LENS_DATA[active];
  const Icon = lens.icon;
  const score = scores?.[active];
  const hasScores = scores && typeof score === 'number';
  const isHigh = score >= 60;
  const examples = isHigh ? lens.examples.high : lens.examples.low;

  return (
    <div data-testid="lens-explorer">
      {/* Pills */}
      <div className="flex gap-2 mb-4" data-testid="lens-pills">
        {LENS_KEYS.map(key => {
          const l = LENS_DATA[key];
          const LIcon = l.icon;
          const isActive = active === key;
          const s = scores?.[key];
          return (
            <button
              key={key}
              onClick={() => setActive(key)}
              data-testid={`lens-pill-${key}`}
              className={`flex-1 flex flex-col items-center gap-1.5 px-3 py-3 rounded-xl border transition-all duration-300 ${
                isActive
                  ? 'border-transparent shadow-md scale-[1.02]'
                  : 'border-[#EAE5DD] bg-[#FAF8F4] hover:border-[#2D2A26]/20'
              }`}
              style={isActive ? { backgroundColor: l.color + '12', borderColor: l.color + '40', boxShadow: `0 4px 20px ${l.color}15` } : {}}
            >
              <LIcon className="w-4 h-4" strokeWidth={1.5} style={{ color: isActive ? l.color : '#8C8882' }} />
              <span className={`text-xs font-medium ${isActive ? 'text-[#2D2A26]' : 'text-[#5C5852]'}`}>
                {l.name}
              </span>
              {l.subtitle && <span className="text-[9px] text-[#8C8882] -mt-1">{l.subtitle}</span>}
              {/* Mini score bar */}
              {typeof s === 'number' && (
                <div className="w-full mt-1">
                  <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${s}%`, backgroundColor: l.color }} />
                  </div>
                  <div className="flex justify-between mt-0.5">
                    <span className="text-[8px] text-[#8C8882]">{l.rangeLabels.low}</span>
                    <span className="text-[9px] font-mono font-medium" style={{ color: l.color }}>{Math.round(s)}</span>
                    <span className="text-[8px] text-[#8C8882]">{l.rangeLabels.high}</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Active lens panel */}
      <div
        className="rounded-xl border p-5 transition-all duration-300 animate-fade-in"
        style={{ backgroundColor: lens.color + '08', borderColor: lens.color + '25' }}
        data-testid={`lens-panel-${active}`}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Icon className="w-5 h-5" strokeWidth={1.5} style={{ color: lens.color }} />
          <h4 className="text-sm font-medium text-[#2D2A26]">{lens.name}{lens.subtitle ? ` ${lens.subtitle}` : ''}</h4>
          {hasScores && (
            <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-mono font-medium"
              style={{ backgroundColor: lens.color + '18', color: lens.color }}>
              {getRangeLabel(score, lens.rangeLabels)}
            </span>
          )}
        </div>

        {/* Definition */}
        <p className="text-sm text-[#2D2A26] mb-3">{lens.definition}</p>

        {/* High / Low */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className={`rounded-lg p-3 ${isHigh && hasScores ? 'ring-1' : ''}`} style={{ backgroundColor: '#FAF8F4', ringColor: isHigh && hasScores ? lens.color + '40' : 'transparent' }}>
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">High</p>
            <p className="text-xs text-[#2D2A26]">{lens.high}</p>
          </div>
          <div className={`rounded-lg p-3 ${!isHigh && hasScores ? 'ring-1' : ''}`} style={{ backgroundColor: '#FAF8F4', ringColor: !isHigh && hasScores ? lens.color + '40' : 'transparent' }}>
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Low</p>
            <p className="text-xs text-[#2D2A26]">{lens.low}</p>
          </div>
        </div>

        {/* "Used for" callout */}
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-[#FAF8F4]">
          <span className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">Used for:</span>
          <span className="text-xs text-[#2D2A26] italic">"{lens.usedFor}"</span>
        </div>

        {/* Example sentences */}
        {hasScores && (
          <div className="mb-4">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">
              Sounds like you ({isHigh ? 'high' : 'low'} {lens.name.toLowerCase()})
            </p>
            <div className="space-y-1.5">
              {examples.map((ex, i) => (
                <p key={i} className="text-xs text-[#5C5852] flex items-start gap-2">
                  <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: lens.color }} />
                  {ex}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Planet drivers (compact "why this score?") */}
        {hasScores && forces && (
          <details className="group">
            <summary className="text-[10px] text-[#8C8882] hover:text-[#2D2A26] cursor-pointer transition-colors" data-testid={`lens-why-${active}`}>
              Why this score?
            </summary>
            <div className="mt-2 p-3 rounded-lg bg-[#FAF8F4] space-y-1.5 animate-fade-in">
              {lens.drivers.map(d => (
                <div key={d.planet} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${d.weight === 'primary' ? '' : 'opacity-50'}`} style={{ backgroundColor: lens.color }} />
                    <span className="text-xs text-[#2D2A26]">{d.planet}</span>
                    <span className="text-[10px] text-[#8C8882]">{d.label}</span>
                  </div>
                  <span className="text-xs font-mono text-[#5C5852]">{Math.round(forces[d.planet] || 0)}</span>
                </div>
              ))}
              <p className="text-[10px] text-[#8C8882] pt-1 border-t border-[#EAE5DD] mt-2">
                {lens.drivers.filter(d => d.weight === 'primary').map(d => d.planet).join(' + ')} drive your {lens.name.toLowerCase()} style.
              </p>
            </div>
          </details>
        )}

        {/* No scores — landing page mode */}
        {!hasScores && (
          <div className="space-y-1.5">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">What it sounds like</p>
            {lens.examples.high.slice(0, 2).map((ex, i) => (
              <p key={i} className="text-xs text-[#5C5852] flex items-start gap-2">
                <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: lens.color }} />
                <span className="italic">{ex}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export { LENS_DATA, getRangeLabel };
