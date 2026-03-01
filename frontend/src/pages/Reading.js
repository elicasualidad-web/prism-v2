import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, RefreshCw, Send } from 'lucide-react';

const SECTION_COLORS = {
  core_os: '#2D2A26',
  cognitive: '#1E7FCB',
  emotional: '#6B3FA0',
  attachment: '#E40303',
  conflict: '#FF5A00',
  shadow: '#D63384',
  power: '#FFD400',
  relationship: '#7ED321',
  business: '#00C2D1',
  nervous_system: '#6A00FF',
  core_fear: '#E10098',
  core_strength: '#2D9B2D',
};

const API = process.env.REACT_APP_BACKEND_URL;

function BulletList({ items, color }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-1.5 mt-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-[#2D2A26]">
          <span className="w-1 h-1 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: color }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SectionBlock({ section, index }) {
  const color = SECTION_COLORS[section.id] || '#2D2A26';
  const [open, setOpen] = useState(index < 4);

  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${open ? 'border-[#2D2A26]/15 bg-[#FAF8F4]' : 'border-[#EAE5DD] bg-[#FAF8F4]'}`}>
      <button onClick={() => setOpen(!open)}
        className="w-full text-left px-6 py-4 flex items-center justify-between"
        data-testid={`reading-section-${section.id}`}>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
          <div>
            <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-[#8C8882]">{String(index + 1).padStart(2, '0')}</span>
            <p className="text-sm font-medium text-[#2D2A26]">{section.title}</p>
          </div>
        </div>
        <span className="text-[#8C8882] text-sm">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="px-6 pb-6 space-y-4 animate-fade-in border-t border-[#EAE5DD]">
          {/* Core OS */}
          {section.id === 'core_os' && (
            <>
              <p className="text-base font-medium text-[#2D2A26] pt-4">{section.headline}</p>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Thrives on</p>
                  <BulletList items={section.thrives} color="#2D9B2D" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Struggles with</p>
                  <BulletList items={section.struggles} color="#E40303" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Needs</p>
                  <BulletList items={section.needs} color="#1E7FCB" />
                </div>
              </div>
              {section.note && (
                <div className="bg-[#F4EFE7] rounded-xl px-4 py-3 mt-2">
                  <p className="text-sm text-[#2D2A26] italic">{section.note}</p>
                </div>
              )}
            </>
          )}

          {/* Cognitive */}
          {section.id === 'cognitive' && (
            <>
              <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] pt-4">Style</p>
              <p className="text-base font-medium text-[#2D2A26]">{section.style}</p>
              <div className="grid md:grid-cols-3 gap-4 mt-2">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Patterns</p>
                  <BulletList items={section.patterns} color={color} />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Prefers</p>
                  <BulletList items={section.prefers} color="#2D9B2D" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Dislikes</p>
                  <BulletList items={section.dislikes} color="#E40303" />
                </div>
              </div>
            </>
          )}

          {/* Emotional */}
          {section.id === 'emotional' && (
            <>
              <p className="text-base font-medium text-[#2D2A26] pt-4">{section.headline}</p>
              <div className="grid md:grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Capacity</p>
                  <BulletList items={section.capacity} color={color} />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">When hurt</p>
                  <BulletList items={section.when_hurt} color="#E40303" />
                </div>
              </div>
              {section.note && (
                <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                  <p className="text-sm text-[#2D2A26] italic">{section.note}</p>
                </div>
              )}
            </>
          )}

          {/* Attachment */}
          {section.id === 'attachment' && (
            <>
              <p className="text-base font-medium text-[#2D2A26] pt-4">{section.primary}</p>
              <div className="grid md:grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Bonds through</p>
                  <BulletList items={section.bonds_through} color="#2D9B2D" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Detaches when</p>
                  <BulletList items={section.detaches_when} color="#E40303" />
                </div>
              </div>
              {section.does_not && (
                <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                  <p className="text-sm text-[#2D2A26]">Does not {section.does_not}</p>
                </div>
              )}
            </>
          )}

          {/* Conflict */}
          {section.id === 'conflict' && (
            <>
              <div className="grid md:grid-cols-2 gap-4 pt-4">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Escalates when</p>
                  <BulletList items={section.escalates_when} color="#FF5A00" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Default response</p>
                  <BulletList items={section.default_response} color={color} />
                </div>
              </div>
              {section.shadow && (
                <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                  <p className="text-sm text-[#2D2A26] italic">{section.shadow}</p>
                </div>
              )}
            </>
          )}

          {/* Shadow */}
          {section.id === 'shadow' && (
            <>
              <div className="pt-4">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Under stress</p>
                <BulletList items={section.under_stress} color="#D63384" />
              </div>
              <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Internal narrative</p>
                <p className="text-sm text-[#2D2A26]">{section.internal_narrative}</p>
              </div>
              <div className="bg-[#2D2A26] rounded-xl px-4 py-3">
                <p className="text-[9px] font-mono uppercase text-[#FAF8F4]/50 mb-1">Growth edge</p>
                <p className="text-sm text-[#FAF8F4]">{section.growth_edge}</p>
              </div>
            </>
          )}

          {/* Power & Identity */}
          {section.id === 'power' && (
            <>
              <div className="pt-4">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Identity tied to</p>
                <BulletList items={section.tied_to} color={color} />
              </div>
              <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                <p className="text-sm text-[#2D2A26]">Would rather {section.would_rather}</p>
              </div>
              <div className="bg-[#FFF3E0] border border-[#FFD400]/30 rounded-xl px-4 py-3">
                <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">Risk</p>
                <p className="text-sm text-[#2D2A26] italic">{section.risk}</p>
              </div>
            </>
          )}

          {/* Relationship */}
          {section.id === 'relationship' && (
            <>
              <div className="grid md:grid-cols-2 gap-4 pt-4">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Attracted to</p>
                  <BulletList items={section.attracted_to} color="#7ED321" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Repelled by</p>
                  <BulletList items={section.repelled_by} color="#E40303" />
                </div>
              </div>
              <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                <p className="text-sm text-[#2D2A26] italic">{section.pattern}</p>
              </div>
            </>
          )}

          {/* Business */}
          {section.id === 'business' && (
            <>
              <div className="grid md:grid-cols-2 gap-4 pt-4">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Best as</p>
                  <BulletList items={section.best_as} color="#00C2D1" />
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Struggles when</p>
                  <BulletList items={section.struggles_when} color="#FF5A00" />
                </div>
              </div>
              <div className="bg-[#F4EFE7] rounded-xl px-4 py-3">
                <p className="text-sm text-[#2D2A26]">Needs: {section.needs}</p>
              </div>
            </>
          )}

          {/* Nervous System */}
          {section.id === 'nervous_system' && (
            <>
              <div className="grid grid-cols-3 gap-3 pt-4">
                {[
                  { label: 'Threat', val: section.threat, color: '#E40303' },
                  { label: 'Chaos', val: section.chaos, color: '#FF5A00' },
                  { label: 'Pressure', val: section.pressure, color: '#6A00FF' },
                ].map(x => (
                  <div key={x.label} className="bg-[#F4EFE7] rounded-xl p-3">
                    <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">{x.label}</p>
                    <p className="text-xs text-[#2D2A26]">{x.val}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">Calm requires</p>
                <BulletList items={section.calm_requires} color={color} />
              </div>
            </>
          )}

          {/* Core Fear */}
          {section.id === 'core_fear' && (
            <>
              <div className="pt-4">
                <BulletList items={section.fears} color="#E10098" />
              </div>
            </>
          )}

          {/* Core Strength */}
          {section.id === 'core_strength' && (
            <>
              <p className="text-xl font-light text-[#2D2A26] pt-4">{section.strength}</p>
              <p className="text-sm text-[#5C5852] leading-relaxed">{section.detail}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function Reading() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [engineOut, setEngineOut] = useState(null);
  const [asking, setAsking] = useState(false);

  const fetchReading = async (forceRefresh = false) => {
    setLoading(true);
    try {
      if (forceRefresh) await api.clearReadingCache();
      const r = await api.getPersonalReading();
      setReading(r);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const askEngine = async () => {
    const q = question.trim();
    if (!q) return;
    setAsking(true);
    try {
      const res = await api.engineQuery({ query: q, mode: 'self' });
      setEngineOut(res);
    } catch (e) {
      console.error(e);
      setEngineOut({ error: e?.message || 'Engine query failed' });
    } finally {
      setAsking(false);
    }
  };

  useEffect(() => { fetchReading(); }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="flex items-center justify-center h-64">
        <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  if (!reading) return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="max-w-2xl mx-auto px-6 py-12 text-center">
        <p className="text-[#5C5852]">No reading available. Make sure your birth data is complete.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <main className="max-w-3xl mx-auto px-6 py-10">

        <div className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back
          </button>
          <button onClick={() => fetchReading(true)} className="flex items-center gap-1.5 text-[10px] font-mono text-[#8C8882] hover:text-[#2D2A26] transition-colors"
            data-testid="refresh-reading">
            <RefreshCw className="w-3 h-3" strokeWidth={1.5} /> Regenerate
          </button>
        </div>

        {/* Source Light Terminal (Phase 1) */}
        <div className="mb-10 rounded-2xl border border-[#EAE5DD] bg-[#FAF8F4] p-6">
          <p className="text-[9px] font-mono uppercase tracking-[0.35em] text-[#8C8882] mb-4">Prism Core — Jyotish Engine Access</p>
          <div className="flex flex-col items-center mb-5">
            <div className="w-0 h-0 border-l-[42px] border-r-[42px] border-b-[72px] border-l-transparent border-r-transparent border-b-[#2D2A26] opacity-90" />
            <p className="text-xs text-[#8C8882] mt-3">Source Light</p>
          </div>

          <div className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') askEngine(); }}
              placeholder="Ask anything about your chart..."
              className="flex-1 rounded-xl border border-[#EAE5DD] bg-white px-4 py-2.5 text-sm outline-none"
            />
            <button onClick={askEngine} disabled={asking} className="px-4 rounded-xl border border-[#2D2A26] text-[#2D2A26] text-sm flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5" /> {asking ? 'Thinking…' : 'Ask'}
            </button>
          </div>

          {engineOut && (
            <div className="mt-5 space-y-3">
              {engineOut.error ? (
                <p className="text-sm text-[#E40303]">{engineOut.error}</p>
              ) : (
                <>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-1">Direct answer</p>
                    <p className="text-sm text-[#2D2A26]">{engineOut.direct_answer}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-1">Drivers</p>
                    <ul className="space-y-1">
                      {(engineOut.drivers || []).slice(0, 5).map((d, i) => <li key={i} className="text-sm text-[#2D2A26]">• {d.factor}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-1">Actions</p>
                    <ul className="space-y-1">
                      {(engineOut.actions || []).map((a, i) => <li key={i} className="text-sm text-[#2D2A26]">• {a}</li>)}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Hero */}
        <div className="mb-10">
          <p className="text-[9px] font-mono uppercase tracking-[0.35em] text-[#8C8882] mb-3">Pure Core Mechanics Reading</p>
          <h1 className="text-4xl font-light text-[#2D2A26] tracking-tight mb-2">{reading.name}</h1>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SECTION_COLORS.core_os }} />
            <p className="text-sm text-[#5C5852]">{reading.dominant_label} dominant</p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-3 mb-10">
          {reading.sections.map((section, i) => (
            <SectionBlock key={section.id} section={section} index={i} />
          ))}
        </div>

        {/* One-Line Truth */}
        <div className="bg-[#2D2A26] rounded-2xl p-8 text-center">
          <p className="text-[9px] font-mono uppercase tracking-[0.35em] text-[#FAF8F4]/40 mb-4">One-Line Truth</p>
          <p className="text-lg font-light text-[#FAF8F4] leading-relaxed max-w-lg mx-auto">
            {reading.one_line_truth}
          </p>
        </div>

        <p className="text-center text-[9px] text-[#8C8882] font-mono mt-6">
          Generated from your birth chart · Pure mechanics, no AI
        </p>
      </main>
    </div>
  );
}
