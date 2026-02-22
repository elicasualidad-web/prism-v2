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
      { planet: 'Venus', label: 'Bonding drive', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional access', weight: 'primary' },
      { planet: 'Ketu', label: 'Letting go ability', weight: 'secondary' },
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
      { planet: 'Mercury', label: 'Communication ease', weight: 'primary' },
      { planet: 'Jupiter', label: 'Openness & warmth', weight: 'primary' },
      { planet: 'Moon', label: 'Emotional rhythm', weight: 'secondary' },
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
      { planet: 'Saturn', label: 'Structure & discipline', weight: 'primary' },
      { planet: 'Mars', label: 'Execution drive', weight: 'primary' },
      { planet: 'Sun', label: 'Leadership', weight: 'secondary' },
    ],
    rangeLabels: { low: 'Solo', mid: 'Flexible', high: 'Team' },
  },
};

function getRangeLabel(value, labels) {
  if (value <= 33) return labels.low;
  if (value <= 66) return labels.mid;
  return labels.high;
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

export { LENS_DATA, getRangeLabel };
