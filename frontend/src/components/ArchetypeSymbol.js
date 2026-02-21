/**
 * ArchetypeSymbol — Minimal geometric symbols for each of the 13 Prism relationship archetypes.
 * All symbols: thin-line stroke, no fill, rounded joins, derived from triangle/arc language.
 * Scales cleanly to 16px. Inherits accent color via `color` prop.
 */

/* Saturated stroke colors per archetype — pastels are invisible as thin strokes on light bg */
const STROKE_MAP = {
  'Steady Heat': '#C9A830',
  'Same Rhythm': '#6BA577',
  'Built Over Time': '#C88B5C',
  'High Heat': '#D07070',
  'Feels Natural': '#6A9FD0',
  'Uneven Ground': '#9B8DC9',
  'Curious Together': '#C9A830',
  'We Find Our Way Back': '#6BA577',
  'Side by Side': '#A09880',
  'Dreamer & Doer': '#A9A05A',
  'Tension Loop': '#9B8DC9',
  'We Grow Each Other': '#C48BA5',
  'Handle with Care': '#B09DC0',
};

const SYMBOLS = {
  'Steady Heat': (
    <>
      <polygon points="12,3 3,21 21,21" />
      <line x1="12" y1="16" x2="12" y2="9" />
    </>
  ),
  'Same Rhythm': (
    <>
      <path d="M 3,10 Q 7,18 11,10" />
      <path d="M 13,10 Q 17,18 21,10" />
    </>
  ),
  'Built Over Time': (
    <>
      <line x1="4" y1="18" x2="20" y2="18" />
      <line x1="6.5" y1="12" x2="17.5" y2="12" />
      <line x1="9" y1="6" x2="15" y2="6" />
    </>
  ),
  'High Heat': (
    <>
      <polygon points="12,3 3,21 21,21" />
      <line x1="7" y1="18" x2="17" y2="6" />
    </>
  ),
  'Feels Natural': (
    <>
      <path d="M 12,4 Q 2,12 12,20" />
      <path d="M 12,4 Q 22,12 12,20" />
    </>
  ),
  'Uneven Ground': (
    <>
      <line x1="3" y1="15" x2="21" y2="11" />
      <line x1="3" y1="15" x2="12" y2="15" />
    </>
  ),
  'Curious Together': (
    <>
      <polygon points="3,7 3,17 10,12" />
      <polygon points="21,7 21,17 14,12" />
    </>
  ),
  'We Find Our Way Back': (
    <>
      <path d="M 16.5,4.5 A 8,8 0 1 0 19.5,8" />
      <line x1="17.5" y1="5.5" x2="19" y2="7" />
    </>
  ),
  'Side by Side': (
    <>
      <line x1="9" y1="4" x2="9" y2="20" />
      <line x1="15" y1="4" x2="15" y2="20" />
    </>
  ),
  'Dreamer & Doer': (
    <>
      <polygon points="12,3 3,21 21,21" />
      <line x1="12" y1="3" x2="12" y2="14" />
      <line x1="8.5" y1="12" x2="15.5" y2="12" />
    </>
  ),
  'Tension Loop': (
    <>
      <polygon points="12,3 4.2,7.5 4.2,16.5 12,21 19.8,16.5 19.8,7.5" />
      <line x1="19.8" y1="7.5" x2="22" y2="6" />
    </>
  ),
  'We Grow Each Other': (
    <>
      <polygon points="6,21 12,10 18,21" />
      <polygon points="6,17 12,6 18,17" />
    </>
  ),
  'Handle with Care': (
    <>
      <polygon points="12,3 3,21 21,21" />
      <line x1="10" y1="19" x2="11.5" y2="15.5" />
    </>
  ),
};

export default function ArchetypeSymbol({ type, color, size = 24 }) {
  const paths = SYMBOLS[type];
  if (!paths) return null;

  const strokeColor = color && color !== '#EAE5DD' ? STROKE_MAP[type] || color : STROKE_MAP[type] || '#2D2A26';
  const sw = size <= 18 ? 2 : 1.5;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-shrink-0"
      data-testid={`archetype-symbol-${type.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {paths}
    </svg>
  );
}
