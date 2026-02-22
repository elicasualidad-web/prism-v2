/**
 * ArchetypeSymbol v2 — Master Triangle System.
 * All 13 symbols are variations of one equilateral triangle.
 * Same bounding box, same stroke weight, unified geometric language.
 *
 * Base triangle: points at (12,3), (3,21), (21,21)
 * Each archetype modifies the interior or edges of this triangle.
 */

/* Saturated stroke colors per archetype */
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

/* Base triangle path — shared by all */
const BASE = "M 12 3 L 3 21 L 21 21 Z";

/* Steady Heat: triangle + centered flame line rising from base */
function SteadyHeat() {
  return (<g><path d={BASE} /><line x1="12" y1="17" x2="12" y2="10" /></g>);
}

/* Same Rhythm: triangle + two mirrored inner arcs */
function SameRhythm() {
  return (<g><path d={BASE} /><path d="M 8,16 Q 10,11 12,16" /><path d="M 12,16 Q 14,11 16,16" /></g>);
}

/* Built Over Time: triangle + three stacked horizontal layers */
function BuiltOverTime() {
  return (<g><path d={BASE} /><line x1="6" y1="18" x2="18" y2="18" /><line x1="7.5" y1="14" x2="16.5" y2="14" /><line x1="9" y1="10" x2="15" y2="10" /></g>);
}

/* High Heat: triangle + diagonal energy slash */
function HighHeat() {
  return (<g><path d={BASE} /><line x1="7" y1="18" x2="17" y2="7" /></g>);
}

/* Feels Natural: triangle + soft inner vesica overlap */
function FeelsNatural() {
  return (<g><path d={BASE} /><path d="M 9,17 Q 12,9 15,17" /><path d="M 9,17 Q 12,12 15,17" /></g>);
}

/* Uneven Ground: triangle with tilted base (rotated slightly) */
function UnevenGround() {
  return (<g><path d="M 12 3 L 2 20 L 21 22 Z" /></g>);
}

/* Curious Together: triangle + two small inner triangles facing each other */
function CuriousTogether() {
  return (<g><path d={BASE} /><path d="M 7,17 L 7,12 L 10.5,14.5 Z" /><path d="M 17,17 L 17,12 L 13.5,14.5 Z" /></g>);
}

/* We Find Our Way Back: triangle with gap at one vertex + bridge line */
function WeFindOurWayBack() {
  return (<g><path d="M 12 3 L 3 21 L 9 21" /><path d="M 15 21 L 21 21 L 12 3" /><line x1="10" y1="20" x2="14" y2="20" strokeDasharray="2,1.5" /></g>);
}

/* Side by Side: two small triangles standing parallel */
function SideBySide() {
  return (<g><path d="M 8 6 L 3 21 L 13 21 Z" /><path d="M 16 6 L 11 21 L 21 21 Z" /></g>);
}

/* Dreamer & Doer: triangle + vertical axis + horizontal cross (direction structured by action) */
function DreamerAndDoer() {
  return (<g><path d={BASE} /><line x1="12" y1="3" x2="12" y2="15" /><line x1="8" y1="13" x2="16" y2="13" /></g>);
}

/* Tension Loop: triangle with a circular loop inside */
function TensionLoop() {
  return (<g><path d={BASE} /><circle cx="12" cy="15" r="4" /><line x1="14.8" y1="12.2" x2="16" y2="11" /></g>);
}

/* We Grow Each Other: two overlapping triangles, second offset upward */
function WeGrowEachOther() {
  return (<g><path d="M 12 8 L 5 21 L 19 21 Z" /><path d="M 12 3 L 7 15 L 17 15 Z" /></g>);
}

/* Handle with Care: triangle + small interior crack near base */
function HandleWithCare() {
  return (<g><path d={BASE} /><path d="M 10 19 L 11 16 L 12 18 L 13 15.5" /></g>);
}

const SYMBOL_COMPONENTS = {
  'Steady Heat': SteadyHeat,
  'Same Rhythm': SameRhythm,
  'Built Over Time': BuiltOverTime,
  'High Heat': HighHeat,
  'Feels Natural': FeelsNatural,
  'Uneven Ground': UnevenGround,
  'Curious Together': CuriousTogether,
  'We Find Our Way Back': WeFindOurWayBack,
  'Side by Side': SideBySide,
  'Dreamer & Doer': DreamerAndDoer,
  'Tension Loop': TensionLoop,
  'We Grow Each Other': WeGrowEachOther,
  'Handle with Care': HandleWithCare,
};

export default function ArchetypeSymbol({ type, color, size = 24 }) {
  const SymbolComponent = SYMBOL_COMPONENTS[type];
  if (!SymbolComponent) return null;

  const strokeColor = STROKE_MAP[type] || color || '#2D2A26';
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
      <SymbolComponent />
    </svg>
  );
}
