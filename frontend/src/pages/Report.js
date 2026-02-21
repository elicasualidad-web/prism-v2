import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import EmotionalWeather from '../components/EmotionalWeather';
import PlutchikWheel from '../components/PlutchikWheel';
import { ArrowLeft, FileText } from 'lucide-react';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5'
};

const SECTION_COLORS = {
  core_polarity: '#C9C3F5',
  psych_core: '#F4B6B6',
  friction_pattern: '#F6C8A8',
  attraction: '#E2B6D5',
  scores: '#B7D3F2',
  make_it_work: '#BFD8C1',
  breaks_it: '#F4B6B6',
  power_dynamic: '#F6E6A8',
  honest_read: '#F6C8A8',
  one_line_truth: '#C9C3F5',
};

export default function Report() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getInterpretation(userId)
      .then(setData)
      .catch(() => navigate('/discover'))
      .finally(() => setLoading(false));
  }, [userId, navigate]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data) return null;

  const rj = data.report_json;
  const sections = rj.sections;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="report-page">
      <Navigation />
      <main className="max-w-3xl mx-auto px-6 py-8">
        <button
          data-testid="report-back-btn"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
        </button>

        {/* Title */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4EFE7] border border-[#EAE5DD] text-xs text-[#8C8882] font-mono uppercase tracking-wider mb-4">
            <FileText className="w-3 h-3" strokeWidth={1.5} /> Full Report
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-[#2D2A26] tracking-tight">
            {rj.user_a && sections[1]?.persona_a?.name} <span className="text-[#8C8882]">x</span> {rj.user_b && sections[1]?.persona_b?.name}
          </h1>
          <p className="text-sm text-[#5C5852] mt-2">
            Core Mechanics + Psychological Profile + Attachment Map
          </p>
          <div className="flex justify-center gap-3 mt-3 text-xs text-[#8C8882]">
            <span>Loop: <strong className="text-[#2D2A26]">{rj.loop_type?.replace(/_/g, ' ')}</strong></span>
            <span>Polarity: <strong className="text-[#2D2A26]">{rj.polarity_key?.replace(/_/g, ' ')}</strong></span>
          </div>
        </div>

        {/* Sections */}
        {/* Emotional Weather + Plutchik Wheel */}
        {data.plutchik && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-2 h-8 rounded-full bg-[#F6E6A8]" />
              <h2 className="text-xl font-medium text-[#2D2A26] tracking-tight">Emotional weather</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left: Plutchik Wheel */}
              <div className="flex justify-center">
                <PlutchikWheel
                  goodVector={data.plutchik.good_state?.vector}
                  stressVector={data.plutchik.stress_state?.vector}
                  size={260}
                />
              </div>
              {/* Right: Emotion bars + dyads */}
              <EmotionalWeather plutchik={data.plutchik} />
            </div>
          </div>
        )}

        <div className="space-y-6">
          {sections.map((sec, idx) => (
            <ReportSection key={sec.id} section={sec} index={idx} />
          ))}
        </div>
      </main>
    </div>
  );
}

function ReportSection({ section: sec, index }) {
  const color = SECTION_COLORS[sec.id] || '#EAE5DD';
  const delay = Math.min(index * 0.05, 0.3);

  return (
    <div
      className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow"
      style={{ animationDelay: `${delay}s` }}
      data-testid={`report-section-${sec.id}`}
    >
      {/* Section header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-2 h-8 rounded-full" style={{ backgroundColor: color }} />
        <h2 className="text-xl font-medium text-[#2D2A26] tracking-tight">
          {sec.title}
        </h2>
      </div>

      {/* Core Polarity */}
      {sec.id === 'core_polarity' && (
        <div>
          {sec.lines?.map((l, i) => (
            <p key={i} className="text-[#2D2A26] leading-relaxed mb-2">{l}</p>
          ))}
          {sec.capstone && (
            <p className="text-[#5C5852] italic mt-4 pl-4 border-l-2 border-[#C9C3F5]">{sec.capstone}</p>
          )}
        </div>
      )}

      {/* Psych Core */}
      {/* Psych Core — Humanized: bonding + stress + attachment */}
      {sec.id === 'psych_core' && (
        <div className="space-y-8">
          {['persona_a', 'persona_b'].map(key => {
            const p = sec[key];
            if (!p) return null;
            return (
              <div key={key}>
                <h3 className="text-lg font-medium text-[#2D2A26] mb-3">{p.name}</h3>
                {/* How they bond */}
                <ul className="space-y-2 mb-4">
                  {p.bonding_lines?.map((b, i) => (
                    <li key={i} className="text-sm text-[#5C5852] leading-relaxed">{b}</li>
                  ))}
                </ul>
                {/* Under stress */}
                {p.stress_lines?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] mb-2">Under stress</p>
                    <ul className="space-y-1.5">
                      {p.stress_lines.map((sl, i) => (
                        <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#F6C8A8]" />
                          {sl}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* Attachment line */}
                {p.attachment_line && (
                  <p className="text-sm text-[#5C5852] italic pl-4 border-l-2 border-[#C9C3F5]">
                    {p.attachment_line}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Friction Pattern */}
      {sec.id === 'friction_pattern' && (
        <div>
          <p className="text-sm text-[#5C5852] mb-4">{sec.intro}</p>
          <div className="bg-[#F4EFE7] rounded-xl p-5 mb-4">
            <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] mb-3">
              Loop: {sec.loop_type?.replace(/_/g, ' ')}
            </p>
            <ol className="space-y-2">
              {sec.steps?.map((step, i) => (
                <li key={i} className="text-sm text-[#2D2A26] flex items-start gap-3">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#F6C8A8]/30 flex items-center justify-center text-xs text-[#5C5852] font-mono">
                    {i + 1}
                  </span>
                  <span>{step.replace(/^\d+\.\s*\d*\.\s*/, '').replace(/^\t/, '')}</span>
                </li>
              ))}
            </ol>
          </div>
          {sec.tagline && (
            <p className="text-[#5C5852] italic text-sm pl-4 border-l-2 border-[#F6C8A8]">{sec.tagline}</p>
          )}
        </div>
      )}

      {/* Attraction */}
      {sec.id === 'attraction' && (
        <div>
          <p className="text-sm text-[#5C5852] mb-4">{sec.intro}</p>
          <ul className="space-y-1.5 mb-4">
            {sec.bullets?.map((b, i) => (
              <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#E2B6D5]" />
                {b.replace(/^[•\-]\s*/, '')}
              </li>
            ))}
          </ul>
          {sec.capstone && <p className="text-sm text-[#2D2A26] mb-4">{sec.capstone}</p>}
          {sec.magnetism_bullets?.length > 0 && (
            <div className="bg-[#F4EFE7] rounded-xl p-4 mb-3">
              <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] mb-2">Magnetism</p>
              <ul className="space-y-1">
                {sec.magnetism_bullets.map((b, i) => (
                  <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#E2B6D5]" />
                    {b.replace(/^[•\-]\s*/, '')}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {sec.warning && (
            <p className="text-sm font-medium text-[#2D2A26] mt-3 p-3 rounded-lg bg-[#F4B6B6]/15 border border-[#F4B6B6]/30">
              {sec.warning}
            </p>
          )}
        </div>
      )}

      {/* Scores — with numbers */}
      {sec.id === 'scores' && (
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Emotional Security', value: sec.security, raw: sec.raw?.security, color: '#BFD8C1' },
            { label: 'Sexual Tension', value: sec.tension, color: '#E2B6D5' },
            { label: 'Long-term Stability', value: sec.long_term, raw: sec.raw?.long_term, color: '#B7D3F2' },
            { label: 'Conflict Recovery', value: sec.recovery, color: '#F6E6A8' },
          ].map(s => (
            <div key={s.label} className="text-center p-4 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
              <div className="text-xl font-medium text-[#2D2A26]">
                {s.value}
                {s.raw != null && <span className="text-sm font-mono text-[#8C8882] ml-1">({Math.round(s.raw)})</span>}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Make It Work / Breaks It */}
      {(sec.id === 'make_it_work' || sec.id === 'breaks_it') && (
        <div>
          {sec.intro && <p className="text-sm text-[#5C5852] mb-4">{sec.intro}</p>}
          <ul className="space-y-1.5 mb-4">
            {sec.bullets?.map((b, i) => (
              <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                  style={{ backgroundColor: sec.id === 'make_it_work' ? '#BFD8C1' : '#F4B6B6' }} />
                {b.replace(/^[•\-]\s*/, '')}
              </li>
            ))}
          </ul>
          {sec.capstone && (
            <p className="text-[#5C5852] italic text-sm pl-4 border-l-2"
              style={{ borderColor: sec.id === 'make_it_work' ? '#BFD8C1' : '#F4B6B6' }}>
              {sec.capstone}
            </p>
          )}
        </div>
      )}

      {/* Power Dynamic */}
      {sec.id === 'power_dynamic' && (
        <div>
          {sec.lines?.map((l, i) => (
            <p key={i} className="text-[#2D2A26] leading-relaxed mb-2">{l}</p>
          ))}
          {sec.if_unstructured_intro && (
            <div className="mt-4">
              <p className="text-sm text-[#5C5852] mb-2">{sec.if_unstructured_intro}</p>
              <ul className="space-y-1.5">
                {sec.if_unstructured_bullets?.map((b, i) => (
                  <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#F6E6A8]" />
                    {b.replace(/^[•\-]\s*/, '')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Honest Read */}
      {sec.id === 'honest_read' && (
        <div>
          {sec.intro && <p className="text-sm text-[#5C5852] mb-4">{sec.intro}</p>}
          <ul className="space-y-1.5 mb-4">
            {sec.bullets?.map((b, i) => (
              <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#F6C8A8]" />
                {b.replace(/^[•\-]\s*/, '')}
              </li>
            ))}
          </ul>
          {sec.closer && (
            <p className="text-[#5C5852] italic text-sm pl-4 border-l-2 border-[#F6C8A8]">{sec.closer}</p>
          )}
        </div>
      )}

      {/* One-Line Truth */}
      {sec.id === 'one_line_truth' && sec.line && (
        <div className="bg-[#F4EFE7] rounded-xl p-6 text-center">
          <p className="text-lg text-[#2D2A26] italic leading-relaxed">
            "{sec.line}"
          </p>
        </div>
      )}
    </div>
  );
}
