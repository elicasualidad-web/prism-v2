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

const DYNAMICS = [
  { name: 'Steady Heat', essence: 'The pull is real — and so is the ground beneath it.', color: '#F6E6A8', feels: 'Alive and grounded at the same time.', watch: ['Taking it for granted', 'Letting effort quietly fade'], tips: ['Keep small rituals alive', 'Address tension early'], prompt: 'What keeps us steady when life gets busy?', vedic: 'Venus–Mars chemistry + Saturn support → attraction that holds.', meters: { a: 85, f: 20, s: 80, r: 75, si: 60, b: 80, al: 70, ac: 55, co: 75 } },
  { name: 'Same Rhythm', essence: 'You move through the world in similar ways.', color: '#BFD8C1', feels: 'Few explanations needed. You just get it.', watch: ['Shared avoidance', 'Comfort replacing growth'], tips: ['Introduce novelty intentionally', 'Let one person disrupt the pattern'], prompt: 'Where are we too similar?', vedic: 'Strong Moon alignment → emotional mirroring.', meters: { a: 60, f: 25, s: 70, r: 65, si: 85, b: 65, al: 55, ac: 35, co: 70 } },
  { name: 'Built Over Time', essence: 'Not loud at the start — but still standing later.', color: '#F6C8A8', feels: 'Reliable. Quiet. Lasting.', watch: ['Routine turning automatic', 'Avoiding new energy'], tips: ['Plan small adventures', 'Create intentional growth moments'], prompt: 'What would stretch us right now?', vedic: 'Saturn emphasis → durability through effort.', meters: { a: 60, f: 30, s: 85, r: 78, si: 60, b: 65, al: 75, ac: 30, co: 80 } },
  { name: 'High Heat', essence: 'You feel everything with this person.', color: '#F4B6B6', feels: 'Magnetic. Electric. Fast-moving.', watch: ['Escalation loops', 'Burnout from intensity'], tips: ['Create cooldown space', 'Separate heat from depth'], prompt: 'How do we cool down well?', vedic: 'Strong Mars/Venus + volatile Moon → intensity-driven bond.', meters: { a: 85, f: 70, s: 40, r: 50, si: 35, b: 55, al: 40, ac: 80, co: 35 } },
  { name: 'Feels Natural', essence: 'Nothing forced. Nothing performed.', color: '#B7D3F2', feels: 'Safe without effort. Comfortable and kind.', watch: ['Avoiding hard topics', 'Peace replacing honesty'], tips: ['Surface small tensions early', 'Practice vulnerability deliberately'], prompt: 'What haven\'t we said yet?', vedic: 'Harmonious Moon + Venus → gentle emotional flow.', meters: { a: 65, f: 20, s: 70, r: 82, si: 65, b: 65, al: 60, ac: 40, co: 65 } },
  { name: 'Uneven Ground', essence: 'The pull is there — but it tilts.', color: '#C9C3F5', feels: 'One person carries more. The dynamic tilts.', watch: ['Quiet resentment', 'Fixed roles forming'], tips: ['Rotate initiative', 'Check emotional load openly'], prompt: 'Does this feel equal to both of us?', vedic: 'Imbalanced house axis → asymmetry in power expression.', meters: { a: 75, f: 45, s: 50, r: 55, si: 40, b: 25, al: 35, ac: 50, co: 40 } },
  { name: 'Curious Together', essence: 'You don\'t fully get each other — and that\'s the draw.', color: '#F6E6A8', feels: 'Exciting. Exploratory. Not yet defined.', watch: ['Drifting without clarity', 'Avoiding definition'], tips: ['Have the "what is this?" conversation', 'Agree on pacing'], prompt: 'What are we becoming?', vedic: 'Strong Mercury + mutable placements → exploratory bond.', meters: { a: 70, f: 45, s: 45, r: 60, si: 50, b: 55, al: 30, ac: 55, co: 50 } },
  { name: 'We Find Our Way Back', essence: 'It breaks — and you fix it. Every time.', color: '#BFD8C1', feels: 'Resilient. You always reconnect.', watch: ['Repeating the same fight', 'Exhaustion from cycles'], tips: ['Interrupt patterns early', 'Focus on prevention, not just repair'], prompt: 'What keeps bringing us back?', vedic: 'Strong Moon–Saturn repair loop → endurance under stress.', meters: { a: 65, f: 45, s: 55, r: 85, si: 55, b: 60, al: 50, ac: 45, co: 70 } },
  { name: 'Side by Side', essence: 'Comfortable together. Not consumed by it.', color: '#D5CEBC', feels: 'Compatible. Calm. Functional.', watch: ['Emotional distance', 'Coexistence over connection'], tips: ['Schedule intentional closeness', 'Deepen shared experiences'], prompt: 'Are we truly connecting?', vedic: 'Balanced house overlay → structural compatibility.', meters: { a: 55, f: 20, s: 75, r: 60, si: 65, b: 70, al: 65, ac: 25, co: 65 } },
  { name: 'Dreamer & Doer', essence: 'You move toward the same future — in different ways.', color: '#E0D9A8', feels: 'Building together. Clear direction.', watch: ['Roles becoming fixed', 'One leading too long'], tips: ['Rotate initiative', 'Celebrate both contributions'], prompt: 'What are we building right now?', vedic: 'Saturn + Jupiter emphasis → vision + execution pairing.', meters: { a: 65, f: 25, s: 75, r: 70, si: 60, b: 65, al: 75, ac: 45, co: 60 } },
  { name: 'Tension Loop', essence: 'The same conversation keeps circling back.', color: '#C9C3F5', feels: 'Pull mixed with instability.', watch: ['Escalation without resolution', 'Opponent framing'], tips: ['Pause before reacting', 'Seek perspective if needed'], prompt: 'What are we repeating?', vedic: 'Challenged Moon–Mars patterns → reactive cycle.', meters: { a: 55, f: 75, s: 30, r: 35, si: 35, b: 30, al: 25, ac: 70, co: 30 } },
  { name: 'We Grow Each Other', essence: 'Uncomfortable — in a way that makes you better.', color: '#E2B6D5', feels: 'Stimulating. Expanding. Alive.', watch: ['Growth becoming exhausting', 'Pace mismatch'], tips: ['Align speed', 'Balance challenge with rest'], prompt: 'Is this growth mutual?', vedic: 'Dynamic Saturn–Mars interplay → constructive pressure.', meters: { a: 65, f: 50, s: 55, r: 65, si: 45, b: 55, al: 50, ac: 55, co: 55 } },
  { name: 'Handle with Care', essence: 'Beautiful — if you\'re honest with it.', color: '#D8C4E2', feels: 'Light. Harmonious. Gentle.', watch: ['Avoiding hard conversations', 'Surface harmony'], tips: ['Allow small disagreements', 'Speak before tension builds'], prompt: 'What are we protecting by staying quiet?', vedic: 'Strong Venus harmony + soft Saturn → delicate stability.', meters: { a: 75, f: 20, s: 60, r: 60, si: 60, b: 60, al: 55, ac: 40, co: 45 } },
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
  const [flipped, setFlipped] = useState(null);

  return (
    <div>
      <div className="text-center mb-6">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">The 13 Dynamics</p>
        <p className="text-sm text-[#5C5852]">A shared vocabulary for how relationships tend to move.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {DYNAMICS.map((d, i) => (
          <div key={d.name} className="cursor-pointer" onClick={() => setFlipped(flipped === i ? null : i)}>
            <div style={{ perspective: 800, height: flipped === i ? 340 : 200 }} className="transition-all duration-300">
              <div className="w-full h-full transition-transform duration-300"
                style={{ transformStyle: 'preserve-3d', transform: flipped === i ? 'rotateY(180deg)' : 'rotateY(0)' }}>

                {/* FRONT — compact grid card */}
                <div className="absolute inset-0 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] p-4 prism-shadow hover:-translate-y-0.5 hover:prism-shadow-md transition-all"
                  style={{ backfaceVisibility: 'hidden' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <ArchetypeSymbol type={d.name} color={d.color} size={24} />
                    <span className="text-sm font-medium text-[#2D2A26]">{d.name}</span>
                  </div>
                  <p className="text-[10px] text-[#5C5852] leading-relaxed mb-3">{d.essence}</p>
                  {/* 9 mini bars */}
                  <div className="flex gap-0.5 mb-2">
                    {[d.meters.a, d.meters.f, d.meters.s, d.meters.r, d.meters.si, d.meters.b, d.meters.al, d.meters.ac || 50, d.meters.co || 50].map((v, j) => (
                      <div key={j} className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${v}%`, backgroundColor: ['#E10600','#FF5A00','#FFD400','#7ED321','#00A651','#00C2D1','#2E5BFF','#6A00FF','#E10098'][j] }} />
                      </div>
                    ))}
                  </div>
                  {/* Prompt as hook */}
                  <p className="text-[9px] text-[#8C8882] italic">"{d.prompt}"</p>
                </div>

                {/* BACK — expanded details */}
                <div className="absolute inset-0 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4] p-4 prism-shadow overflow-auto"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <ArchetypeSymbol type={d.name} color={d.color} size={16} />
                    <span className="text-xs font-medium text-[#2D2A26]">{d.name}</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Feels like</p>
                      <p className="text-[10px] text-[#2D2A26]">{d.feels}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Watch for</p>
                      {d.watch.map((w, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {w}</p>)}
                    </div>
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Try this</p>
                      {d.tips.map((t, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {t}</p>)}
                    </div>
                    <div className="bg-[#F4EFE7] rounded-lg px-2 py-1.5">
                      <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Vedic lens</p>
                      <p className="text-[9px] text-[#5C5852]">{d.vedic}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
