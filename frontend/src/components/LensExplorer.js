import { useState } from 'react';
import LensDial from './LensDial';

const LENS_DATA = {
  closeness: {
    name: 'Closeness',
    icon: null,
    color: '#E40303',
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
      { planet: 'Venus', label: 'Bonding drive', driverKey: 'bonding_drive', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional access', driverKey: 'emotional_access', weight: 'primary' },
      { planet: 'Ketu', label: 'Letting go ability', driverKey: 'letting_go', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Space', mid: 'Balanced', high: 'Depth' },
  },
  friendship: {
    name: 'Friendship',
    subtitle: 'Pace',
    icon: null,
    color: '#1E7FCB',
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
      { planet: 'Mercury', label: 'Communication ease', driverKey: 'communication_ease', weight: 'primary' },
      { planet: 'Jupiter', label: 'Openness & warmth', driverKey: 'openness_warmth', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional rhythm', driverKey: 'emotional_rhythm', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Selective', mid: 'Balanced', high: 'Open' },
  },
  build: {
    name: 'Build',
    subtitle: 'Together',
    icon: null,
    color: '#2D9B2D',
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
      { planet: 'Saturn', label: 'Structure & discipline', driverKey: 'structure_discipline', weight: 'primary' },
      { planet: 'Mars', label: 'Execution drive', driverKey: 'execution_drive', weight: 'primary' },
      { planet: 'Sun', label: 'Leadership', driverKey: 'leadership', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Solo', mid: 'Flexible', high: 'Team' },
  },
};

function getRangeLabel(value, labels) {
  if (value <= 33) return labels.low;
  if (value <= 66) return labels.mid;
  return labels.high;
}

// Returns translated LENS_DATA using t() function
function getTranslatedLensData(t) {
  const keys = ['closeness', 'friendship', 'build'];
  const result = {};
  keys.forEach(key => {
    const base = LENS_DATA[key];
    result[key] = {
      ...base,
      name: t(`lens.${key}.name`, { defaultValue: base.name }),
      subtitle: base.subtitle ? t(`lens.${key}.subtitle`, { defaultValue: base.subtitle }) : undefined,
      definition: t(`lens.${key}.definition`, { defaultValue: base.definition }),
      high: t(`lens.${key}.high`, { defaultValue: base.high }),
      low: t(`lens.${key}.low`, { defaultValue: base.low }),
      usedFor: t(`lens.${key}.used_for`, { defaultValue: base.usedFor }),
      rangeLabels: {
        low: t(`lens.${key}.range_low`, { defaultValue: base.rangeLabels.low }),
        mid: t(`lens.${key}.range_mid`, { defaultValue: base.rangeLabels.mid }),
        high: t(`lens.${key}.range_high`, { defaultValue: base.rangeLabels.high }),
      },
      examples: {
        high: [0,1,2].map(i => t(`lens.${key}.ex_high.${i}`, { defaultValue: base.examples.high[i] || '' })).filter(Boolean),
        low: [0,1,2].map(i => t(`lens.${key}.ex_low.${i}`, { defaultValue: base.examples.low[i] || '' })).filter(Boolean),
      },
      drivers: base.drivers.map(d => ({
        ...d,
        label: t(`person_card.driver_labels.${d.driverKey}`, { defaultValue: d.label }),
      })),
    };
  });
  return result;
}

export default function LensExplorer({ scores, forces }) {
  const [active, setActive] = useState('closeness');

  return (
    <LensDial
      active={active}
      onChange={setActive}
      scores={scores}
      forces={forces}
      showPanel={true}
    />
  );
}

export { LENS_DATA, getRangeLabel, getTranslatedLensData };
