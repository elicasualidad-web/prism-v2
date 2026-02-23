/**
 * ArchetypeDeck — horizontal carousel of 13 dynamic cards with flip interaction.
 * Replaces the accordion list on the landing page.
 */
import { useState } from 'react';
import ArchetypeSymbol from './ArchetypeSymbol';
import { useI18n } from '../contexts/I18nContext';

const DYNAMICS = [
  { name: 'Steady Heat', color: '#F6E6A8', meters: { a: 85, f: 20, s: 80, r: 75, si: 60, b: 80, al: 70, ac: 55, co: 75 }, vedic: 'Venus–Mars chemistry + Saturn support → attraction that holds.' },
  { name: 'Same Rhythm', color: '#BFD8C1', meters: { a: 60, f: 25, s: 70, r: 65, si: 85, b: 65, al: 55, ac: 35, co: 70 }, vedic: 'Strong Moon alignment → emotional mirroring.' },
  { name: 'Built Over Time', color: '#F6C8A8', meters: { a: 60, f: 30, s: 85, r: 78, si: 60, b: 65, al: 75, ac: 30, co: 80 }, vedic: 'Saturn emphasis → durability through effort.' },
  { name: 'High Heat', color: '#F4B6B6', meters: { a: 85, f: 70, s: 40, r: 50, si: 35, b: 55, al: 40, ac: 80, co: 35 }, vedic: 'Strong Mars/Venus + volatile Moon → intensity-driven bond.' },
  { name: 'Feels Natural', color: '#B7D3F2', meters: { a: 65, f: 20, s: 70, r: 82, si: 65, b: 65, al: 60, ac: 40, co: 65 }, vedic: 'Harmonious Moon + Venus → gentle emotional flow.' },
  { name: 'Uneven Ground', color: '#C9C3F5', meters: { a: 75, f: 45, s: 50, r: 55, si: 40, b: 25, al: 35, ac: 50, co: 40 }, vedic: 'Imbalanced house axis → asymmetry in power expression.' },
  { name: 'Curious Together', color: '#F6E6A8', meters: { a: 70, f: 45, s: 45, r: 60, si: 50, b: 55, al: 30, ac: 55, co: 50 }, vedic: 'Strong Mercury + mutable placements → exploratory bond.' },
  { name: 'We Find Our Way Back', color: '#BFD8C1', meters: { a: 65, f: 45, s: 55, r: 85, si: 55, b: 60, al: 50, ac: 45, co: 70 }, vedic: 'Strong Moon–Saturn repair loop → endurance under stress.' },
  { name: 'Side by Side', color: '#D5CEBC', meters: { a: 55, f: 20, s: 75, r: 60, si: 65, b: 70, al: 65, ac: 25, co: 65 }, vedic: 'Balanced house overlay → structural compatibility.' },
  { name: 'Dreamer & Doer', color: '#E0D9A8', meters: { a: 65, f: 25, s: 75, r: 70, si: 60, b: 65, al: 75, ac: 45, co: 60 }, vedic: 'Saturn + Jupiter emphasis → vision + execution pairing.' },
  { name: 'Tension Loop', color: '#C9C3F5', meters: { a: 55, f: 75, s: 30, r: 35, si: 35, b: 30, al: 25, ac: 70, co: 30 }, vedic: 'Challenged Moon–Mars patterns → reactive cycle.' },
  { name: 'We Grow Each Other', color: '#E2B6D5', meters: { a: 65, f: 50, s: 55, r: 65, si: 45, b: 55, al: 50, ac: 55, co: 55 }, vedic: 'Dynamic Saturn–Mars interplay → constructive pressure.' },
  { name: 'Handle with Care', color: '#D8C4E2', meters: { a: 75, f: 20, s: 60, r: 60, si: 60, b: 60, al: 55, ac: 40, co: 45 }, vedic: 'Strong Venus harmony + soft Saturn → delicate stability.' },
];

function MiniMeter({ value, color }) {
  const pct = Math.max(0, Math.min(100, value));
  const angle = (pct / 100) * 180;
  const r = 12;
  const endX = 14 + r * Math.cos((180 - angle) * Math.PI / 180);
  const endY = 14 - r * Math.sin((180 - angle) * Math.PI / 180);
  return (
    <svg width={28} height={16} viewBox="0 0 28 16">
      <path d={`M 2 14 A 12 12 0 0 1 26 14`} fill="none" stroke="#EAE5DD" strokeWidth={2.5} strokeLinecap="round" />
      <path d={`M 2 14 A 12 12 0 ${angle > 90 ? 1 : 0} 1 ${endX} ${endY}`} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}


export default function ArchetypeDeck() {
  const { t } = useI18n();
  const [flipped, setFlipped] = useState(null);

  return (
    <div>
      <div className="text-center mb-6">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">{t('landing.the_13_dynamics')}</p>
        <p className="text-sm text-[#5C5852]">{t('landing.dynamics_subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {DYNAMICS.map((d, i) => {
          const dyn = t(`dynamics.${d.name}`, { defaultValue: {} });
          const name = t(`dynamics.${d.name}.name`, { defaultValue: '' }) || d.name;
          const essence = (typeof dyn === 'object' && dyn.essence) ? dyn.essence : d.name;
          const feels = (typeof dyn === 'object' && dyn.feels) ? dyn.feels : '';
          const watch = (typeof dyn === 'object' && Array.isArray(dyn.watch)) ? dyn.watch : [];
          const tips = (typeof dyn === 'object' && Array.isArray(dyn.tips)) ? dyn.tips : [];
          const prompt = (typeof dyn === 'object' && dyn.prompt) ? dyn.prompt : '';

          return (
            <div key={d.name} className="cursor-pointer" onClick={() => setFlipped(flipped === i ? null : i)}>
              <div style={{ perspective: 800, height: flipped === i ? 340 : 200 }} className="transition-all duration-300">
                <div className="w-full h-full transition-transform duration-300"
                  style={{ transformStyle: 'preserve-3d', transform: flipped === i ? 'rotateY(180deg)' : 'rotateY(0)' }}>

                  {/* FRONT — compact grid card */}
                  <div className="absolute inset-0 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] p-4 prism-shadow hover:-translate-y-0.5 hover:prism-shadow-md transition-all"
                    style={{ backfaceVisibility: 'hidden' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <ArchetypeSymbol type={d.name} color={d.color} size={24} />
                      <span className="text-sm font-medium text-[#2D2A26]">{name}</span>
                    </div>
                    <p className="text-[10px] text-[#5C5852] leading-relaxed mb-3">{essence}</p>
                    {/* 9 mini bars */}
                    <div className="flex gap-0.5 mb-2">
                      {[d.meters.a, d.meters.f, d.meters.s, d.meters.r, d.meters.si, d.meters.b, d.meters.al, d.meters.ac || 50, d.meters.co || 50].map((v, j) => (
                        <div key={j} className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${v}%`, backgroundColor: ['#E10600','#FF5A00','#FFD400','#7ED321','#00A651','#00C2D1','#2E5BFF','#6A00FF','#E10098'][j] }} />
                        </div>
                      ))}
                    </div>
                    {/* Prompt as hook */}
                    {prompt && <p className="text-[9px] text-[#8C8882] italic">"{prompt}"</p>}
                  </div>

                  {/* BACK — expanded details */}
                  <div className="absolute inset-0 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] p-4 prism-shadow overflow-auto"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <ArchetypeSymbol type={d.name} color={d.color} size={16} />
                      <span className="text-xs font-medium text-[#2D2A26]">{name}</span>
                    </div>
                    <div className="space-y-2">
                      {feels && <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Feels like</p>
                        <p className="text-[10px] text-[#2D2A26]">{feels}</p>
                      </div>}
                      {watch.length > 0 && <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Watch for</p>
                        {watch.map((w, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {w}</p>)}
                      </div>}
                      {tips.length > 0 && <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Try this</p>
                        {tips.map((tip, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {tip}</p>)}
                      </div>}
                      <div className="bg-[#F4EFE7] rounded-lg px-2 py-1.5">
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Vedic lens</p>
                        <p className="text-[9px] text-[#5C5852]">{d.vedic}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
