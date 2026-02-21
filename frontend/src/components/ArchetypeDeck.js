/**
 * ArchetypeDeck — horizontal carousel of 13 dynamic cards with flip interaction.
 * Replaces the accordion list on the landing page.
 */
import { useState, useRef } from 'react';

const DYNAMICS = [
  { name: 'Steady Heat', essence: 'The pull is real — and so is the ground beneath it.', color: '#F6E6A8', feels: 'Alive and grounded at the same time.', watch: ['Taking it for granted', 'Letting effort quietly fade'], tips: ['Keep small rituals alive', 'Address tension early'], prompt: 'What keeps us steady when life gets busy?', vedic: 'Venus–Mars chemistry + Saturn support → attraction that holds.', meters: { a: 85, f: 20, s: 80, r: 75, si: 60, b: 80, al: 70 } },
  { name: 'Same Rhythm', essence: 'You move through the world in similar ways.', color: '#BFD8C1', feels: 'Few explanations needed. You just get it.', watch: ['Shared avoidance', 'Comfort replacing growth'], tips: ['Introduce novelty intentionally', 'Let one person disrupt the pattern'], prompt: 'Where are we too similar?', vedic: 'Strong Moon alignment → emotional mirroring.', meters: { a: 60, f: 25, s: 70, r: 65, si: 85, b: 65, al: 55 } },
  { name: 'Built Over Time', essence: 'Not loud at the start — but still standing later.', color: '#F6C8A8', feels: 'Reliable. Quiet. Lasting.', watch: ['Routine turning automatic', 'Avoiding new energy'], tips: ['Plan small adventures', 'Create intentional growth moments'], prompt: 'What would stretch us right now?', vedic: 'Saturn emphasis → durability through effort.', meters: { a: 60, f: 30, s: 85, r: 78, si: 60, b: 65, al: 75 } },
  { name: 'High Heat', essence: 'You feel everything with this person.', color: '#F4B6B6', feels: 'Magnetic. Electric. Fast-moving.', watch: ['Escalation loops', 'Burnout from intensity'], tips: ['Create cooldown space', 'Separate heat from depth'], prompt: 'How do we cool down well?', vedic: 'Strong Mars/Venus + volatile Moon → intensity-driven bond.', meters: { a: 85, f: 70, s: 40, r: 50, si: 35, b: 55, al: 40 } },
  { name: 'Feels Natural', essence: 'Nothing forced. Nothing performed.', color: '#B7D3F2', feels: 'Safe without effort. Comfortable and kind.', watch: ['Avoiding hard topics', 'Peace replacing honesty'], tips: ['Surface small tensions early', 'Practice vulnerability deliberately'], prompt: 'What haven\'t we said yet?', vedic: 'Harmonious Moon + Venus → gentle emotional flow.', meters: { a: 65, f: 20, s: 70, r: 82, si: 65, b: 65, al: 60 } },
  { name: 'Uneven Ground', essence: 'The pull is there — but it tilts.', color: '#C9C3F5', feels: 'One person carries more. The dynamic tilts.', watch: ['Quiet resentment', 'Fixed roles forming'], tips: ['Rotate initiative', 'Check emotional load openly'], prompt: 'Does this feel equal to both of us?', vedic: 'Imbalanced house axis → asymmetry in power expression.', meters: { a: 75, f: 45, s: 50, r: 55, si: 40, b: 25, al: 35 } },
  { name: 'Curious Together', essence: 'You don\'t fully get each other — and that\'s the draw.', color: '#F6E6A8', feels: 'Exciting. Exploratory. Not yet defined.', watch: ['Drifting without clarity', 'Avoiding definition'], tips: ['Have the "what is this?" conversation', 'Agree on pacing'], prompt: 'What are we becoming?', vedic: 'Strong Mercury + mutable placements → exploratory bond.', meters: { a: 70, f: 45, s: 45, r: 60, si: 50, b: 55, al: 30 } },
  { name: 'We Find Our Way Back', essence: 'It breaks — and you fix it. Every time.', color: '#BFD8C1', feels: 'Resilient. You always reconnect.', watch: ['Repeating the same fight', 'Exhaustion from cycles'], tips: ['Interrupt patterns early', 'Focus on prevention, not just repair'], prompt: 'What keeps bringing us back?', vedic: 'Strong Moon–Saturn repair loop → endurance under stress.', meters: { a: 65, f: 45, s: 55, r: 85, si: 55, b: 60, al: 50 } },
  { name: 'Side by Side', essence: 'Comfortable together. Not consumed by it.', color: '#D5CEBC', feels: 'Compatible. Calm. Functional.', watch: ['Emotional distance', 'Coexistence over connection'], tips: ['Schedule intentional closeness', 'Deepen shared experiences'], prompt: 'Are we truly connecting?', vedic: 'Balanced house overlay → structural compatibility.', meters: { a: 55, f: 20, s: 75, r: 60, si: 65, b: 70, al: 65 } },
  { name: 'Dreamer & Doer', essence: 'You move toward the same future — in different ways.', color: '#E0D9A8', feels: 'Building together. Clear direction.', watch: ['Roles becoming fixed', 'One leading too long'], tips: ['Rotate initiative', 'Celebrate both contributions'], prompt: 'What are we building right now?', vedic: 'Saturn + Jupiter emphasis → vision + execution pairing.', meters: { a: 65, f: 25, s: 75, r: 70, si: 60, b: 65, al: 75 } },
  { name: 'Tension Loop', essence: 'The same conversation keeps circling back.', color: '#C9C3F5', feels: 'Pull mixed with instability.', watch: ['Escalation without resolution', 'Opponent framing'], tips: ['Pause before reacting', 'Seek perspective if needed'], prompt: 'What are we repeating?', vedic: 'Challenged Moon–Mars patterns → reactive cycle.', meters: { a: 55, f: 75, s: 30, r: 35, si: 35, b: 30, al: 25 } },
  { name: 'We Grow Each Other', essence: 'Uncomfortable — in a way that makes you better.', color: '#E2B6D5', feels: 'Stimulating. Expanding. Alive.', watch: ['Growth becoming exhausting', 'Pace mismatch'], tips: ['Align speed', 'Balance challenge with rest'], prompt: 'Is this growth mutual?', vedic: 'Dynamic Saturn–Mars interplay → constructive pressure.', meters: { a: 65, f: 50, s: 55, r: 65, si: 45, b: 55, al: 50 } },
  { name: 'Handle with Care', essence: 'Beautiful — if you\'re honest with it.', color: '#D8C4E2', feels: 'Light. Harmonious. Gentle.', watch: ['Avoiding hard conversations', 'Surface harmony'], tips: ['Allow small disagreements', 'Speak before tension builds'], prompt: 'What are we protecting by staying quiet?', vedic: 'Strong Venus harmony + soft Saturn → delicate stability.', meters: { a: 75, f: 20, s: 60, r: 60, si: 60, b: 60, al: 55 } },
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
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipped, setFlipped] = useState(null);
  const scrollRef = useRef(null);

  const scrollTo = (idx) => {
    setActiveIdx(idx);
    setFlipped(null);
    scrollRef.current?.children[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div>
      {/* Header */}
      <div className="text-center mb-6">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">The 13 Dynamics</p>
        <p className="text-sm text-[#5C5852]">A shared vocabulary for how relationships tend to move.</p>
      </div>

      {/* Carousel */}
      <div className="relative">
        <div ref={scrollRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 px-8 scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
          onScroll={(e) => {
            const el = e.target;
            const cardW = 320;
            const idx = Math.round(el.scrollLeft / cardW);
            if (idx !== activeIdx) { setActiveIdx(idx); setFlipped(null); }
          }}>
          {DYNAMICS.map((d, i) => (
            <div key={d.name} className="snap-center flex-shrink-0" style={{ width: 300 }}>
              <div className="relative" style={{ perspective: 800, height: 380 }}>
                <div className={`w-full h-full transition-all duration-300 ${i === activeIdx ? 'scale-100' : 'scale-[0.92] opacity-70'}`}
                  style={{ transformStyle: 'preserve-3d', transform: flipped === i ? 'rotateY(180deg)' : 'rotateY(0)' }}>

                  {/* FRONT */}
                  <div className="absolute inset-0 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] p-5 cursor-pointer prism-shadow flex flex-col"
                    style={{ backfaceVisibility: 'hidden' }}
                    onClick={() => setFlipped(flipped === i ? null : i)}>
                    <div className="w-3 h-3 rounded-full mb-3" style={{ backgroundColor: d.color, boxShadow: `0 0 12px ${d.color}50` }} />
                    <h3 className="text-lg font-medium text-[#2D2A26] mb-1">{d.name}</h3>
                    <p className="text-xs text-[#5C5852] mb-4 leading-relaxed">{d.essence}</p>

                    {/* 7 mini arc meters */}
                    <div className="grid grid-cols-4 gap-x-3 gap-y-1.5 mb-4">
                      {[
                        { l: 'Attraction', v: d.meters.a, c: '#F4B6B6' },
                        { l: 'Friction', v: d.meters.f, c: '#F6C8A8' },
                        { l: 'Stability', v: d.meters.s, c: '#BFD8C1' },
                        { l: 'Reconnect', v: d.meters.r, c: '#B7D3F2' },
                        { l: 'Similarity', v: d.meters.si, c: '#C9C3F5' },
                        { l: 'Balance', v: d.meters.b, c: '#E2B6D5' },
                        { l: 'Alignment', v: d.meters.al, c: '#D4C89E' },
                      ].map(m => (
                        <div key={m.l} className="flex flex-col items-center">
                          <MiniMeter value={m.v} color={m.c} />
                          <span className="text-[7px] text-[#8C8882] mt-0.5">{m.l}</span>
                        </div>
                      ))}
                    </div>

                    {/* Conversation prompt as hook */}
                    <div className="bg-[#F4EFE7] rounded-lg px-3 py-2.5 mt-auto">
                      <p className="text-[10px] text-[#2D2A26] italic leading-relaxed">"{d.prompt}"</p>
                    </div>

                    <p className="text-[8px] text-[#B0AAA2] text-center mt-2">Tap to explore</p>
                  </div>

                  {/* BACK */}
                  <div className="absolute inset-0 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] p-5 cursor-pointer prism-shadow flex flex-col"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    onClick={() => setFlipped(null)}>
                    <div className="w-3 h-3 rounded-full mb-2" style={{ backgroundColor: d.color }} />
                    <h3 className="text-base font-medium text-[#2D2A26] mb-3">{d.name}</h3>

                    <div className="space-y-3 flex-1">
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Feels like</p>
                        <p className="text-xs text-[#2D2A26]">{d.feels}</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Watch for</p>
                        {d.watch.map((w, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {w}</p>)}
                      </div>
                      <div>
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Try this</p>
                        {d.tips.map((t, j) => <p key={j} className="text-[10px] text-[#5C5852]">· {t}</p>)}
                      </div>
                      <div className="bg-[#F4EFE7] rounded-lg px-3 py-2">
                        <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Vedic lens</p>
                        <p className="text-[10px] text-[#5C5852]">{d.vedic}</p>
                      </div>
                    </div>

                    <p className="text-[8px] text-[#B0AAA2] text-center mt-2">Tap to flip back</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dot navigation */}
      <div className="flex justify-center gap-1.5 mt-4">
        {DYNAMICS.map((d, i) => (
          <button key={i} onClick={() => scrollTo(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === activeIdx ? 'scale-125' : 'opacity-40'}`}
            style={{ backgroundColor: d.color }} />
        ))}
      </div>

      {/* Grid below */}
      <div className="mt-10">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4 text-center">All 13 at a glance</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {DYNAMICS.map((d, i) => (
            <button key={d.name} onClick={() => { scrollTo(i); window.scrollTo({ top: document.querySelector('[data-testid="archetype-deck"]')?.offsetTop - 80, behavior: 'smooth' }); }}
              className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-3 text-left hover:-translate-y-0.5 hover:prism-shadow transition-all">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs font-medium text-[#2D2A26]">{d.name}</span>
              </div>
              <p className="text-[10px] text-[#5C5852] leading-relaxed mb-2">{d.essence}</p>
              {/* Mini meter row */}
              <div className="flex gap-0.5">
                {[d.meters.a, d.meters.f, d.meters.s, d.meters.r, d.meters.si, d.meters.b, d.meters.al].map((v, j) => (
                  <div key={j} className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${v}%`, backgroundColor: ['#F4B6B6','#F6C8A8','#BFD8C1','#B7D3F2','#C9C3F5','#E2B6D5','#D4C89E'][j] }} />
                  </div>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
