import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { ArrowRight, Heart, Sparkles, Blocks } from 'lucide-react';

const API = process.env.REACT_APP_BACKEND_URL;

export default function ShareCard() {
  const { shareId } = useParams();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/s/${shareId}`)
      .then(r => r.ok ? r.json() : null)
      .then(setCard)
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) return <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;
  if (!card) return <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center"><p className="text-[#5C5852]">Card not found.</p></div>;

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <nav className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
        <div className="max-w-lg mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="" className="h-7 w-7 object-contain rounded-lg" />
            <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
          </div>
          <a href="/" className="bg-[#2D2A26] text-[#FAF8F4] px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} /> Create Yours
          </a>
        </div>
      </nav>

      <main className="max-w-lg mx-auto px-6 py-12">
        {card.type === 'signature' && <SignatureCard card={card} />}
        {card.type === 'dynamic' && <DynamicCard card={card} />}
        {card.type === 'insight' && <InsightCard card={card} />}

        {/* CTA */}
        <div className="mt-10 text-center">
          <p className="text-xs text-[#8C8882] mb-4">Prism maps how you relate — through behavioral geometry, not guessing.</p>
          <a href="/" className="inline-flex items-center gap-2 bg-[#2D2A26] text-[#FAF8F4] px-6 py-3 rounded-lg text-sm">
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} /> See your dynamic
          </a>
        </div>
      </main>
    </div>
  );
}

function SignatureCard({ card }) {
  const d = card.data || {};
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 text-center" data-testid="share-signature">
      <p className="text-[9px] font-mono uppercase tracking-[0.4em] text-[#8C8882] mb-6">{t('share.prism_signature')}</p>

      {card.owner_picture && <img src={card.owner_picture} alt="" className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-[#EAE5DD]" />}
      <h1 className="text-2xl font-light text-[#2D2A26] mb-1">{card.owner_name}</h1>
      {d.sun_sign && <p className="text-xs text-[#8C8882] mb-6">{d.sun_sign}</p>}

      {/* Lens scores */}
      <div className="flex justify-center gap-6 mb-6">
        {[
          { label: 'Closeness', value: d.closeness, icon: Heart, color: '#E40303' },
          { label: 'Friendship', value: d.friendship, icon: Sparkles, color: '#1E7FCB' },
          { label: 'Build', value: d.build, icon: Blocks, color: '#2D9B2D' },
        ].map(l => {
          const Icon = l.icon;
          return (
            <div key={l.label} className="text-center">
              <Icon className="w-4 h-4 mx-auto mb-1" style={{ color: l.color }} strokeWidth={1.5} />
              <div className="text-2xl font-light text-[#2D2A26]">{Math.round(l.value)}</div>
              <div className="text-[9px] text-[#8C8882]">{l.label}</div>
            </div>
          );
        })}
      </div>

      {/* Mini lens bars */}
      <div className="space-y-1.5 max-w-xs mx-auto">
        {[
          { val: d.closeness, color: '#E40303' },
          { val: d.friendship, color: '#1E7FCB' },
          { val: d.build, color: '#2D9B2D' },
        ].map((b, i) => (
          <div key={i} className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${b.val}%`, backgroundColor: b.color }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function DynamicCard({ card }) {
  const d = card.data || {};
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 text-center" data-testid="share-dynamic">
      <p className="text-[9px] font-mono uppercase tracking-[0.4em] text-[#8C8882] mb-6">Dynamic</p>

      <h1 className="text-2xl font-light text-[#2D2A26] mb-1">
        {card.owner_name} <span className="text-[#8C8882]">×</span> {card.other_name}
      </h1>

      <div className="flex items-center justify-center gap-2 my-4">
        <ArchetypeSymbol type={d.match_type} size={22} />
        <span className="text-lg font-light text-[#2D2A26]">{d.match_type}</span>
      </div>

      {d.tagline && <p className="text-sm text-[#5C5852] italic mb-6">"{d.tagline}"</p>}

      {/* Polarity bar */}
      <div className="max-w-xs mx-auto">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[8px] font-mono text-[#E40303]">Pull {Math.round(d.attraction)}</span>
          <span className="text-[8px] font-mono text-[#FF8C00]">Friction {Math.round(d.friction)}</span>
          <span className="text-[8px] font-mono text-[#2D9B2D]">Ground {Math.round(d.stability)}</span>
        </div>
        <div className="flex gap-0.5 h-2 rounded-full overflow-hidden">
          <div className="rounded-l-full" style={{ width: `${d.attraction}%`, backgroundColor: '#E40303' }} />
          <div style={{ width: `${d.friction}%`, backgroundColor: '#FF8C00' }} />
          <div className="rounded-r-full" style={{ width: `${d.stability}%`, backgroundColor: '#2D9B2D' }} />
        </div>
      </div>
    </div>
  );
}

function InsightCard({ card }) {
  const d = card.data || {};
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-10 text-center" data-testid="share-insight">
      <p className="text-[9px] font-mono uppercase tracking-[0.4em] text-[#8C8882] mb-8">Prism Insight</p>

      <p className="text-xl font-light text-[#2D2A26] leading-relaxed max-w-sm mx-auto italic">
        "{d.quote}"
      </p>

      <div className="w-8 h-px bg-[#2D2A26]/20 mx-auto mt-8 mb-4" />
      <p className="text-xs text-[#8C8882]">{card.owner_name}</p>
    </div>
  );
}
