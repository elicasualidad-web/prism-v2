import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import EmotionalWeather from '../components/EmotionalWeather';
import PlutchikWheel from '../components/PlutchikWheel';
import MatchTypeProfile from '../components/MatchTypeProfile';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { ArrowRight, Search, X, FileText } from 'lucide-react';

export default function Compare() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [personA, setPersonA] = useState(null);
  const [personB, setPersonB] = useState(null);
  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');
  const [resultsA, setResultsA] = useState([]);
  const [resultsB, setResultsB] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  // Pre-fill from URL params
  useEffect(() => {
    const a = searchParams.get('a');
    const b = searchParams.get('b');
    if (a && b) {
      // Load users by ID and auto-generate
      Promise.all([
        api.searchUsers('').then(users => users.find(u => u.user_id === a)),
        api.searchUsers('').then(users => users.find(u => u.user_id === b)),
      ]).then(([ua, ub]) => {
        if (ua) setPersonA(ua);
        if (ub) setPersonB(ub);
      });
    }
  }, [searchParams]);

  // Auto-generate when both selected
  useEffect(() => {
    if (personA && personB && personA.user_id !== personB.user_id) {
      generateReport();
    }
  }, [personA, personB]);

  useEffect(() => {
    if (searchA.length >= 1) api.searchUsers(searchA).then(setResultsA).catch(() => {});
    else api.searchUsers('').then(r => setResultsA(r.slice(0, 10))).catch(() => {});
  }, [searchA]);

  useEffect(() => {
    if (searchB.length >= 1) api.searchUsers(searchB).then(setResultsB).catch(() => {});
    else api.searchUsers('').then(r => setResultsB(r.slice(0, 10))).catch(() => {});
  }, [searchB]);

  const generateReport = async () => {
    if (!personA || !personB) return;
    setLoading(true);
    try {
      const data = await api.getPairInterpretation(personA.user_id, personB.user_id);
      setReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const rj = report?.report_json;
  const sections = rj?.sections;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="compare-page">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8 animate-fade-in">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2">Compare Any Two People</p>
          <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight">
            See how any two people move together.
          </h1>
          <p className="text-sm text-[#5C5852] mt-1">Pick two profiles — get the full dynamic.</p>
        </div>

        {/* Person Selectors */}
        <div className="grid md:grid-cols-2 gap-4 mb-8 animate-fade-in-delay-1">
          <PersonPicker
            label="Person A"
            person={personA}
            setPerson={setPersonA}
            search={searchA}
            setSearch={setSearchA}
            results={resultsA.filter(r => r.user_id !== personB?.user_id)}
          />
          <PersonPicker
            label="Person B"
            person={personB}
            setPerson={setPersonB}
            search={searchB}
            setSearch={setSearchB}
            results={resultsB.filter(r => r.user_id !== personA?.user_id)}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Report */}
        {report && !loading && rj && (
          <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4EFE7] border border-[#EAE5DD] text-xs text-[#8C8882] font-mono uppercase tracking-wider mb-3">
                <FileText className="w-3 h-3" strokeWidth={1.5} /> Full Report
              </div>
              <h2 className="text-2xl font-light text-[#2D2A26]">
                {sections?.[1]?.persona_a?.name} <span className="text-[#8C8882]">+</span> {sections?.[1]?.persona_b?.name}
              </h2>
              <div className="flex justify-center gap-3 mt-2 text-xs text-[#8C8882]">
                <span>Pattern: <strong className="text-[#2D2A26]">{rj.loop_type?.replace(/_/g, ' ')}</strong></span>
                <span>Polarity: <strong className="text-[#2D2A26]">{rj.polarity_key?.replace(/_/g, ' ')}</strong></span>
              </div>
            </div>

            {/* Emotional Weather */}
            {report.plutchik && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-2 h-8 rounded-full bg-[#F6E6A8]" />
                  <h3 className="text-lg font-medium text-[#2D2A26]">Emotional weather</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex justify-center">
                    <PlutchikWheel goodVector={report.plutchik.good_state?.vector} stressVector={report.plutchik.stress_state?.vector} size={240} />
                  </div>
                  <EmotionalWeather plutchik={report.plutchik} />
                </div>
              </div>
            )}

            {/* Report Sections */}
            {sections?.map((sec) => (
              <ReportSection key={sec.id} section={sec} />
            ))}

            {/* View as standalone report */}
            {personA && personB && (
              <div className="text-center pt-4">
                <Button variant="outline" onClick={() => navigate(`/report/${personB.user_id}`)}
                  className="border-[#EAE5DD] rounded-lg gap-2 text-sm">
                  <FileText className="w-4 h-4" strokeWidth={1.5} /> Open as Full Report Page
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function PersonPicker({ label, person, setPerson, search, setSearch, results }) {
  const [open, setOpen] = useState(!person);

  if (person && !open) {
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center text-sm text-[#8C8882]">
            {person.display_name?.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-[#2D2A26]">{person.display_name}</p>
            {person.city && <p className="text-[10px] text-[#8C8882]">{person.city}</p>}
          </div>
        </div>
        <button onClick={() => { setPerson(null); setOpen(true); }} className="text-[#8C8882] hover:text-[#2D2A26] transition-colors">
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow">
      <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{label}</p>
      <div className="relative mb-2">
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name..."
          className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg pr-8 text-sm"
          autoComplete="off"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
      </div>
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {results.map(r => (
          <button key={r.user_id} onClick={() => { setPerson(r); setOpen(false); setSearch(''); }}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-[#F4EFE7] transition-colors text-left">
            <div className="w-7 h-7 rounded-md bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center text-[10px] text-[#8C8882] flex-shrink-0">
              {r.display_name?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#2D2A26] truncate">{r.display_name}</p>
              {r.city && <p className="text-[9px] text-[#8C8882]">{r.city}</p>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// Simplified report section renderer (reused from Report.js patterns)
function ReportSection({ section: sec }) {
  const COLORS = { core_polarity: '#6B3FA0', psych_core: '#E40303', friction_pattern: '#FF8C00', attraction: '#D63384', scores: '#1E7FCB', make_it_work: '#2D9B2D', breaks_it: '#E40303', power_dynamic: '#F6E6A8', honest_read: '#FF8C00', one_line_truth: '#6B3FA0' };
  const color = COLORS[sec.id] || '#EAE5DD';

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-2 h-6 rounded-full" style={{ backgroundColor: color }} />
        <h3 className="text-base font-medium text-[#2D2A26]">{sec.title}</h3>
      </div>

      {sec.id === 'core_polarity' && (
        <div>
          {sec.lines?.map((l, i) => <p key={i} className="text-sm text-[#2D2A26] mb-1">{l}</p>)}
          {sec.capstone && <p className="text-sm text-[#5C5852] italic mt-3 pl-3 border-l-2 border-[#C9C3F5]">{sec.capstone}</p>}
        </div>
      )}

      {sec.id === 'psych_core' && ['persona_a', 'persona_b'].map(key => {
        const p = sec[key]; if (!p) return null;
        return (
          <div key={key} className="mb-4 last:mb-0">
            <p className="text-sm font-medium text-[#2D2A26] mb-2">{p.name}</p>
            {p.bonding_lines?.map((b, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">{b}</p>)}
            {p.stress_lines?.length > 0 && (
              <div className="mt-2">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Under stress</p>
                {p.stress_lines.map((s, i) => <p key={i} className="text-xs text-[#5C5852]">· {s}</p>)}
              </div>
            )}
            {p.attachment_line && <p className="text-xs text-[#5C5852] italic mt-2">{p.attachment_line}</p>}
          </div>
        );
      })}

      {sec.id === 'friction_pattern' && (
        <div>
          <p className="text-sm text-[#5C5852] mb-3">{sec.intro}</p>
          <ol className="space-y-1 mb-3">
            {sec.steps?.map((s, i) => <li key={i} className="text-sm text-[#2D2A26]">{s.replace(/^\d+\.\s*\d*\.\s*/, '').replace(/^\t/, '')}</li>)}
          </ol>
          {sec.tagline && <p className="text-sm text-[#5C5852] italic">{sec.tagline}</p>}
        </div>
      )}

      {sec.id === 'scores' && (
        <div className="grid grid-cols-2 gap-3">
          {[{l:'Safety',v:sec.security,r:sec.raw?.security},{l:'Chemistry',v:sec.tension},{l:'Long-term',v:sec.long_term,r:sec.raw?.long_term},{l:'Recovery',v:sec.recovery}].map(s => (
            <div key={s.l} className="text-center p-3 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
              <div className="text-lg font-medium text-[#2D2A26]">{s.v}{s.r != null && <span className="text-xs font-mono text-[#8C8882] ml-1">({Math.round(s.r)})</span>}</div>
              <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{s.l}</div>
            </div>
          ))}
        </div>
      )}

      {['make_it_work','breaks_it','attraction','power_dynamic','honest_read'].includes(sec.id) && (
        <div>
          {sec.intro && <p className="text-sm text-[#5C5852] mb-2">{sec.intro}</p>}
          {sec.bullets?.map((b, i) => <p key={i} className="text-sm text-[#5C5852] mb-1">· {b.replace(/^[•\-]\s*/, '')}</p>)}
          {sec.lines?.map((l, i) => <p key={i} className="text-sm text-[#2D2A26] mb-1">{l}</p>)}
          {sec.capstone && <p className="text-sm text-[#5C5852] italic mt-2">{sec.capstone}</p>}
          {sec.closer && <p className="text-sm text-[#5C5852] italic mt-2">{sec.closer}</p>}
          {sec.warning && <p className="text-xs text-[#2D2A26] mt-2 p-2 rounded-lg bg-[#F4B6B6]/10 border border-[#F4B6B6]/20">{sec.warning}</p>}
          {sec.magnetism_bullets?.map((b, i) => <p key={i} className="text-xs text-[#5C5852]">· {b.replace(/^[•\-]\s*/, '')}</p>)}
          {sec.if_unstructured_intro && <p className="text-xs text-[#5C5852] mt-2">{sec.if_unstructured_intro}</p>}
          {sec.if_unstructured_bullets?.map((b, i) => <p key={i} className="text-xs text-[#5C5852]">· {b.replace(/^[•\-]\s*/, '')}</p>)}
        </div>
      )}

      {sec.id === 'one_line_truth' && sec.line && (
        <div className="bg-[#F4EFE7] rounded-lg p-4 text-center">
          <p className="text-base text-[#2D2A26] italic">"{sec.line}"</p>
        </div>
      )}
    </div>
  );
}
