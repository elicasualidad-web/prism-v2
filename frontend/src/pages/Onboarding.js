import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { ArrowRight, ArrowLeft, MapPin, Search, Zap, Network } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_STEPS = 7;

const RELATIONSHIP_STYLES = [
  { value: 'loyal',       label: 'Loyal',        desc: 'Deep, consistent, long-term' },
  { value: 'intense',     label: 'Intense',       desc: 'High charge, high investment' },
  { value: 'independent', label: 'Independent',   desc: 'Parallel growth, low enmeshment' },
  { value: 'cyclical',    label: 'Cyclical',       desc: 'Rhythmic closeness and distance' },
];
const CONFLICT_STYLES = [
  { value: 'direct',      label: 'Direct',        desc: 'Name it immediately' },
  { value: 'avoidant',    label: 'Avoidant',       desc: 'Smooth before confronting' },
  { value: 'analytical',  label: 'Analytical',    desc: 'Understand before reacting' },
  { value: 'emotional',   label: 'Emotional',     desc: 'Feel fully before resolving' },
];
const LIFE_PACINGS = [
  { value: 'stable',        label: 'Stable',          desc: 'Consistent, low disruption' },
  { value: 'growth_driven', label: 'Growth-driven',   desc: 'Always building something' },
  { value: 'reactive',      label: 'Reactive',         desc: 'Shaped by what comes' },
  { value: 'adaptive',      label: 'Adaptive',         desc: 'Intentional flexibility' },
];
const INTENTS = [
  { value: 'romantic',       label: 'Romantic connection',      icon: '❤' },
  { value: 'partnership',    label: 'Long-term partnership',    icon: '⟡' },
  { value: 'friendship',     label: 'Friendship',               icon: '◎' },
  { value: 'creative',       label: 'Creative collaboration',   icon: '◇' },
  { value: 'business',       label: 'Business alignment',       icon: '△' },
  { value: 'exploration',    label: 'Exploration',              icon: '○' },
];
const VISIBILITY_OPTIONS = [
  { value: 'public',        label: 'Public',        desc: 'Visible in the network' },
  { value: 'matches_only',  label: 'Matches Only',  desc: 'Shown only to high-match profiles' },
  { value: 'private',       label: 'Private',       desc: 'Invisible, browse only' },
];
const MATCHING_MODES = [
  { value: 'open',           label: 'Open',            desc: 'Receive all compatible signals' },
  { value: 'intentional',    label: 'Intentional Only', desc: 'Accept only direct connections' },
  { value: 'quiet',          label: 'Explore Quietly',  desc: 'Low profile, selective engagement' },
];

// ─── Signal Strength Meter ────────────────────────────────────────────────────
function SignalMeter({ score }) {
  const color = score < 30 ? '#E40303' : score < 60 ? '#FFD400' : score < 80 ? '#1E7FCB' : '#2D9B2D';
  const label = score < 30 ? 'Weak' : score < 60 ? 'Moderate' : score < 80 ? 'Strong' : 'Precise';
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882]">Signal Strength</span>
        <span className="text-[9px] font-mono font-medium" style={{ color }}>{label} · {score}%</span>
      </div>
      <div className="h-1.5 bg-[#2D2A26]/10 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// ─── Choice Button ────────────────────────────────────────────────────────────
function Choice({ item, selected, onSelect, color = '#2D2A26' }) {
  const isSelected = selected === item.value;
  return (
    <button onClick={() => onSelect(item.value)}
      className="w-full text-left px-5 py-4 rounded-2xl border-2 transition-all duration-200 focus:outline-none"
      style={isSelected
        ? { borderColor: color, backgroundColor: color + '10' }
        : { borderColor: '#EAE5DD', backgroundColor: '#FAF8F4' }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#2D2A26]">{item.label}</p>
          {item.desc && <p className="text-[11px] text-[#8C8882] mt-0.5">{item.desc}</p>}
        </div>
        {item.icon && <span className="text-lg text-[#8C8882]">{item.icon}</span>}
        {isSelected && <div className="w-2 h-2 rounded-full ml-3" style={{ backgroundColor: color }} />}
      </div>
    </button>
  );
}

// ─── Step wrapper ─────────────────────────────────────────────────────────────
function StepFrame({ step, framing, title, children }) {
  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <p className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#8C8882] mb-3">
          Step {step} of {TOTAL_STEPS}
        </p>
        <h2 className="text-3xl font-light text-[#2D2A26] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
          {title}
        </h2>
        <p className="text-sm text-[#8C8882] leading-relaxed max-w-sm mx-auto">{framing}</p>
      </div>
      {children}
    </div>
  );
}

// ─── Main Onboarding ──────────────────────────────────────────────────────────
export default function Onboarding() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1 — Identity Anchor
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [location, setLocation] = useState(null); // {city, latitude, longitude, timezone}
  const [timeAccuracy, setTimeAccuracy] = useState('exact'); // exact | approximate | unknown
  const [beforeSunrise, setBeforeSunrise] = useState(null); // true | false | null
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [displayName, setDisplayName] = useState(user?.name || '');

  // Step 2 — Relational Baseline
  const [relStyle, setRelStyle] = useState('');
  const [conflictStyle, setConflictStyle] = useState('');
  const [lifePacing, setLifePacing] = useState('');

  // Step 3 — Temporal Calibration
  const [lifeYears, setLifeYears] = useState(['', '', '']);

  // Step 4 — Intent Layer
  const [intentPrimary, setIntentPrimary] = useState('');
  const [intentSecondary, setIntentSecondary] = useState('');

  // Step 5 — Visibility & Control
  const [visibility, setVisibility] = useState('public');
  const [matchingMode, setMatchingMode] = useState('open');
  const [previewEnabled, setPreviewEnabled] = useState(true);

  // Step 6 — Activation result
  const [activationData, setActivationData] = useState(null);

  // Step 7 — First Connection
  const [firstConnName, setFirstConnName] = useState('');
  const [firstConnBirth, setFirstConnBirth] = useState('');
  const [firstConnResult, setFirstConnResult] = useState(null);

  // Signal Strength (step 1)
  const signalScore = (() => {
    let s = 0;
    if (birthDate) s += 20;
    if (birthTime) s += 30;
    if (location) s += 25;
    if (timeAccuracy === 'exact') s += 15;
    else if (timeAccuracy === 'approximate') s += 8;
    if (beforeSunrise !== null) s += 10;
    return Math.min(s, 100);
  })();

  const next = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep(s => Math.max(s - 1, 1));

  // Step 1 → submit birth data
  const handleStep1Submit = async () => {
    if (!birthDate || !birthTime || !location) {
      toast.error('Birth date, time and location are required');
      return;
    }
    setLoading(true);
    try {
      await api.onboard({
        birth_date: birthDate,
        birth_time: birthTime,
        timezone: location.timezone || 'UTC',
        latitude: location.latitude,
        longitude: location.longitude,
        city: location.city,
        display_name: displayName || user?.name,
        primary_mode: 'intimacy',
        exposure_level: 'dynamics',
        time_accuracy: timeAccuracy,
        before_sunrise: beforeSunrise,
      });
      next();
    } catch (e) { toast.error(e.message || 'Failed'); }
    finally { setLoading(false); }
  };

  // Step 6 → generate activation
  const handleActivation = async () => {
    setLoading(true);
    try {
      // Save meta from steps 2-5
      await api.saveOnboardingMeta({
        relational_baseline: { relationship_style: relStyle, conflict_style: conflictStyle, life_pacing: lifePacing },
        temporal_calibration: lifeYears.filter(Boolean),
        intent_primary: intentPrimary,
        intent_secondary: intentSecondary,
        visibility, matching_mode: matchingMode, preview_enabled: previewEnabled,
      });
      const updatedUser = await api.getMe();
      setUser(updatedUser);
      // Build activation summary from profile
      const chart = await api.getProfileChart().catch(() => null);
      const dominant = chart?.dominant_planet || updatedUser.structural_signature || 'Venus';
      setActivationData({ dominant, signal: signalScore, user: updatedUser });
      next();
    } catch (e) { toast.error(e.message || 'Failed'); }
    finally { setLoading(false); }
  };

  // Step 7 → first compatibility
  const handleFirstConn = async () => {
    if (!firstConnName || !firstConnBirth) return;
    setLoading(true);
    try {
      const result = await api.quickCompat({ name: firstConnName, birth_date: firstConnBirth });
      setFirstConnResult(result);
    } catch { toast.error('Could not compute compatibility'); }
    finally { setLoading(false); }
  };

  const handleEnterNetwork = () => navigate('/dashboard', { replace: true });

  return (
    <div className="min-h-screen bg-[#0F0E0D] flex items-center justify-center px-4 py-10" data-testid="onboarding-page">
      <div className="w-full max-w-lg">

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div key={i} className="rounded-full transition-all duration-300"
              style={{
                width: step === i + 1 ? 24 : 6,
                height: 6,
                backgroundColor: i + 1 < step ? '#FAF8F4' : step === i + 1 ? '#FAF8F4' : '#3A3733',
              }} />
          ))}
        </div>

        {/* ── Step 1: Identity Anchor ── */}
        {step === 1 && (
          <StepFrame step={1}
            title="Identity Anchor"
            framing="Your birth data defines your structural position in the compatibility network. Precise inputs create a stronger signal.">

            <div className="space-y-4">
              {/* Display name */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Your name</label>
                <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="How you appear in the network"
                  className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] placeholder-[#5C5852] focus:outline-none focus:border-[#FAF8F4]/30" />
              </div>

              {/* Birth date */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Birth date *</label>
                <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)}
                  className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] focus:outline-none focus:border-[#FAF8F4]/30" />
              </div>

              {/* Birth time */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Exact birth time * (24h)</label>
                <input type="time" value={birthTime} onChange={e => setBirthTime(e.target.value)}
                  className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] focus:outline-none focus:border-[#FAF8F4]/30" />
              </div>

              {/* Time accuracy */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-2">Time accuracy</label>
                <div className="grid grid-cols-3 gap-2">
                  {[{ v: 'exact', l: 'Exact' }, { v: 'approximate', l: 'Approximate' }, { v: 'unknown', l: 'Unknown' }].map(a => (
                    <button key={a.v} onClick={() => setTimeAccuracy(a.v)}
                      className="py-2 rounded-xl text-xs font-medium transition-all border focus:outline-none"
                      style={timeAccuracy === a.v
                        ? { backgroundColor: '#FAF8F4', color: '#2D2A26', borderColor: '#FAF8F4' }
                        : { backgroundColor: 'transparent', color: '#5C5852', borderColor: '#2A2520' }}>
                      {a.l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Before/after sunrise */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-2">Born before sunrise?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[{ v: true, l: 'Before' }, { v: false, l: 'After' }, { v: null, l: 'Unknown' }].map(a => (
                    <button key={String(a.v)} onClick={() => setBeforeSunrise(a.v)}
                      className="py-2 rounded-xl text-xs font-medium transition-all border focus:outline-none"
                      style={beforeSunrise === a.v
                        ? { backgroundColor: '#FAF8F4', color: '#2D2A26', borderColor: '#FAF8F4' }
                        : { backgroundColor: 'transparent', color: '#5C5852', borderColor: '#2A2520' }}>
                      {a.l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Birth location */}
              <div>
                <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Birth location *</label>
                <button onClick={() => setShowLocationPicker(true)}
                  className="w-full flex items-center gap-3 bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-left transition-colors hover:border-[#FAF8F4]/20 focus:outline-none">
                  <MapPin className="w-4 h-4 text-[#5C5852] flex-shrink-0" strokeWidth={1.5} />
                  <span className={location?.city ? 'text-[#FAF8F4]' : 'text-[#5C5852]'}>
                    {location?.city ? `${location.city} (${location.latitude?.toFixed(2)}, ${location.longitude?.toFixed(2)})` : 'Search city and country...'}
                  </span>
                </button>
              </div>

              {/* Signal Strength */}
              <div className="bg-[#1A1816] border border-[#2A2520] rounded-xl p-4 mt-2">
                <SignalMeter score={signalScore} />
                {timeAccuracy !== 'exact' && (
                  <p className="text-[9px] text-[#5C5852] mt-2 font-mono">Exact birth time significantly improves Rising sign accuracy.</p>
                )}
              </div>

              <button onClick={handleStep1Submit} disabled={loading || !birthDate || !birthTime || !location}
                className="w-full py-4 rounded-2xl bg-[#FAF8F4] text-[#2D2A26] font-medium text-sm flex items-center justify-center gap-2 hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed mt-2">
                {loading ? <div className="w-4 h-4 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /> : <><span>Generate structural node</span><ArrowRight className="w-4 h-4" strokeWidth={2} /></>}
              </button>
            </div>
          </StepFrame>
        )}

        {/* ── Step 2: Relational Baseline ── */}
        {step === 2 && (
          <StepFrame step={2}
            title="Relational Baseline"
            framing="This defines how your compatibility patterns express inside the network.">
            <div className="space-y-6">
              {[
                { label: 'Relationship style', choices: RELATIONSHIP_STYLES, val: relStyle, set: setRelStyle },
                { label: 'Conflict style', choices: CONFLICT_STYLES, val: conflictStyle, set: setConflictStyle },
                { label: 'Life pacing', choices: LIFE_PACINGS, val: lifePacing, set: setLifePacing },
              ].map(group => (
                <div key={group.label}>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{group.label}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.choices.map(c => (
                      <button key={c.value} onClick={() => group.set(c.value)} data-testid={`ob-${c.value}`}
                        className="text-left px-4 py-3 rounded-xl border transition-all focus:outline-none"
                        style={group.val === c.value
                          ? { borderColor: '#FAF8F4', backgroundColor: '#FAF8F4', color: '#2D2A26' }
                          : { borderColor: '#2A2520', backgroundColor: '#1A1816', color: '#A09890' }}>
                        <p className="text-xs font-medium">{c.label}</p>
                        <p className="text-[9px] opacity-70 mt-0.5">{c.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <NavButtons back={back} next={next} nextDisabled={!relStyle || !conflictStyle || !lifePacing} />
          </StepFrame>
        )}

        {/* ── Step 3: Temporal Calibration ── */}
        {step === 3 && (
          <StepFrame step={3}
            title="Temporal Calibration"
            framing="Life events sharpen your compatibility signal.">
            <div className="space-y-4">
              {lifeYears.map((y, i) => (
                <div key={i}>
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">
                    Major event {i + 1}
                  </label>
                  <input type="number" value={y} onChange={e => setLifeYears(prev => prev.map((v, j) => j === i ? e.target.value : v))}
                    min="1950" max={new Date().getFullYear()}
                    placeholder={['Relocation or major move', 'Significant relationship', 'Career shift or loss'][i]}
                    className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] placeholder-[#5C5852] focus:outline-none focus:border-[#FAF8F4]/30" />
                </div>
              ))}
              {/* Precision indicator */}
              <div className="bg-[#1A1816] border border-[#2A2520] rounded-xl p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Precision</span>
                  <span className="text-[9px] font-mono text-[#FAF8F4]">{lifeYears.filter(Boolean).length * 33}%</span>
                </div>
                <div className="h-1 bg-[#2A2520] rounded-full overflow-hidden">
                  <div className="h-full bg-[#2D9B2D] rounded-full transition-all duration-500"
                    style={{ width: `${lifeYears.filter(Boolean).length * 33}%` }} />
                </div>
                <p className="text-[9px] text-[#5C5852] mt-2">Each year validates timing alignment in your chart.</p>
              </div>
            </div>
            <NavButtons back={back} next={next} skipLabel="Skip for now" />
          </StepFrame>
        )}

        {/* ── Step 4: Intent Layer ── */}
        {step === 4 && (
          <StepFrame step={4}
            title="Intent Layer"
            framing="What are you here to build?">
            <div className="space-y-5">
              <div>
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Primary intent</p>
                <div className="grid grid-cols-2 gap-2">
                  {INTENTS.map(i => (
                    <button key={i.value} onClick={() => setIntentPrimary(i.value)}
                      className="flex items-center gap-3 text-left px-4 py-3 rounded-xl border transition-all focus:outline-none"
                      style={intentPrimary === i.value
                        ? { borderColor: '#FAF8F4', backgroundColor: '#FAF8F4', color: '#2D2A26' }
                        : { borderColor: '#2A2520', backgroundColor: '#1A1816', color: '#A09890' }}>
                      <span>{i.icon}</span>
                      <span className="text-xs font-medium">{i.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              {intentPrimary && (
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Secondary intent (optional)</p>
                  <div className="grid grid-cols-2 gap-2">
                    {INTENTS.filter(i => i.value !== intentPrimary).map(i => (
                      <button key={i.value} onClick={() => setIntentSecondary(p => p === i.value ? '' : i.value)}
                        className="flex items-center gap-3 text-left px-4 py-3 rounded-xl border transition-all focus:outline-none"
                        style={intentSecondary === i.value
                          ? { borderColor: '#5C5852', backgroundColor: '#2A2520', color: '#FAF8F4' }
                          : { borderColor: '#1A1816', backgroundColor: '#111009', color: '#5C5852' }}>
                        <span>{i.icon}</span>
                        <span className="text-xs">{i.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <NavButtons back={back} next={next} nextDisabled={!intentPrimary} />
          </StepFrame>
        )}

        {/* ── Step 5: Visibility & Control ── */}
        {step === 5 && (
          <StepFrame step={5}
            title="Visibility & Control"
            framing="You control how your compatibility signal appears.">
            <div className="space-y-6">
              {[
                { label: 'Profile visibility', options: VISIBILITY_OPTIONS, val: visibility, set: setVisibility },
                { label: 'Matching mode', options: MATCHING_MODES, val: matchingMode, set: setMatchingMode },
              ].map(group => (
                <div key={group.label}>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{group.label}</p>
                  <div className="space-y-2">
                    {group.options.map(o => (
                      <button key={o.value} onClick={() => group.set(o.value)}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all focus:outline-none"
                        style={group.val === o.value
                          ? { borderColor: '#FAF8F4', backgroundColor: '#1A1816' }
                          : { borderColor: '#2A2520', backgroundColor: '#111009' }}>
                        <div>
                          <p className="text-sm font-medium text-[#FAF8F4]">{o.label}</p>
                          <p className="text-[10px] text-[#5C5852] mt-0.5">{o.desc}</p>
                        </div>
                        {group.val === o.value && <div className="w-2 h-2 rounded-full bg-[#FAF8F4] flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {/* Preview toggle */}
              <div className="flex items-center justify-between bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#FAF8F4]">Allow preview visibility</p>
                  <p className="text-[10px] text-[#5C5852] mt-0.5">Others can see partial profile before connecting</p>
                </div>
                <button onClick={() => setPreviewEnabled(p => !p)}
                  className="w-10 h-6 rounded-full transition-colors relative flex-shrink-0 ml-4"
                  style={{ backgroundColor: previewEnabled ? '#FAF8F4' : '#2A2520' }}>
                  <div className="w-4 h-4 rounded-full bg-[#2D2A26] absolute top-1 transition-all"
                    style={{ left: previewEnabled ? '22px' : '4px' }} />
                </button>
              </div>
            </div>
            <NavButtons back={back} next={handleActivation} nextLabel="Generate signature" loading={loading} />
          </StepFrame>
        )}

        {/* ── Step 6: Activation ── */}
        {step === 6 && (
          <StepFrame step={6}
            title="Activation"
            framing="Your compatibility signature is generated.">
            <div className="space-y-5">
              {activationData ? (
                <>
                  {/* Signature display */}
                  <div className="bg-[#1A1816] border border-[#2A2520] rounded-2xl p-6 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full border border-[#FAF8F4]/20 flex items-center justify-center mx-auto">
                      <Zap className="w-7 h-7 text-[#FAF8F4]/60" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-[8px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Dominant Force</p>
                      <p className="text-2xl font-light text-[#FAF8F4]" style={{ fontFamily: "'Playfair Display', serif" }}>
                        {activationData.dominant}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#2A2520]">
                      <div>
                        <p className="text-[8px] font-mono text-[#5C5852] uppercase tracking-wider mb-1">Signal Strength</p>
                        <p className="text-xl font-mono text-[#FAF8F4]">{activationData.signal}%</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-mono text-[#5C5852] uppercase tracking-wider mb-1">Network Node</p>
                        <p className="text-xl font-mono text-[#FAF8F4]">Active</p>
                      </div>
                    </div>
                  </div>
                  <SignalMeter score={activationData.signal} />
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={next}
                      className="py-3.5 rounded-2xl bg-[#FAF8F4] text-[#2D2A26] font-medium text-sm flex items-center justify-center gap-2">
                      <Network className="w-4 h-4" strokeWidth={2} /> Enter Network
                    </button>
                    <button onClick={back}
                      className="py-3.5 rounded-2xl border border-[#2A2520] text-[#8C8882] text-sm hover:border-[#FAF8F4]/30 transition-colors">
                      Refine Precision
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="w-8 h-8 border-2 border-[#FAF8F4] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-[#8C8882] text-sm mt-3">Computing signature…</p>
                </div>
              )}
            </div>
          </StepFrame>
        )}

        {/* ── Step 7: First Connection ── */}
        {step === 7 && (
          <StepFrame step={7}
            title="First Connection"
            framing="Run your first compatibility.">
            <div className="space-y-4">
              {!firstConnResult ? (
                <>
                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Their name</label>
                    <input value={firstConnName} onChange={e => setFirstConnName(e.target.value)} placeholder="Name"
                      className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] placeholder-[#5C5852] focus:outline-none focus:border-[#FAF8F4]/30" />
                  </div>
                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] block mb-1.5">Birth date</label>
                    <input type="date" value={firstConnBirth} onChange={e => setFirstConnBirth(e.target.value)}
                      className="w-full bg-[#1A1816] border border-[#2A2520] rounded-xl px-4 py-3 text-sm text-[#FAF8F4] focus:outline-none focus:border-[#FAF8F4]/30" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleFirstConn} disabled={loading || !firstConnName || !firstConnBirth}
                      className="py-3.5 rounded-2xl bg-[#FAF8F4] text-[#2D2A26] font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-40">
                      {loading ? <div className="w-4 h-4 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /> : 'Run compatibility'}
                    </button>
                    <button onClick={handleEnterNetwork}
                      className="py-3.5 rounded-2xl border border-[#2A2520] text-[#8C8882] text-sm hover:border-[#FAF8F4]/30 transition-colors">
                      Skip for now
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[#1A1816] border border-[#2A2520] rounded-2xl p-6 text-center">
                    <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{firstConnName}</p>
                    <p className="text-xl font-light text-[#FAF8F4] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                      {firstConnResult.match_type || 'Curious Together'}
                    </p>
                    <div className="grid grid-cols-3 gap-4 border-t border-[#2A2520] pt-4">
                      {[
                        { l: 'Attraction', v: firstConnResult.attraction, c: '#E40303' },
                        { l: 'Stability', v: firstConnResult.stability, c: '#FFD400' },
                        { l: 'Friction', v: firstConnResult.friction, c: '#FF5A00' },
                      ].map(m => (
                        <div key={m.l}>
                          <p className="text-[8px] font-mono text-[#5C5852] uppercase mb-1">{m.l}</p>
                          <p className="text-lg font-mono" style={{ color: m.c }}>{Math.round(m.v || 0)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleEnterNetwork}
                      className="py-3.5 rounded-2xl bg-[#FAF8F4] text-[#2D2A26] font-medium text-sm">
                      Enter Network
                    </button>
                    <button className="py-3.5 rounded-2xl border border-[#2A2520] text-[#8C8882] text-sm">
                      Full Breakdown
                    </button>
                  </div>
                </div>
              )}
            </div>
          </StepFrame>
        )}

        {/* Location picker modal */}
        {showLocationPicker && (
          <LocationPicker
            value={location}
            onChange={loc => { setLocation(loc); setShowLocationPicker(false); }}
            onClose={() => setShowLocationPicker(false)}
          />
        )}
      </div>
    </div>
  );
}

// ─── Nav Buttons ──────────────────────────────────────────────────────────────
function NavButtons({ back, next, nextDisabled = false, nextLabel = 'Continue', skipLabel, loading = false }) {
  return (
    <div className="flex gap-3 mt-8">
      <button onClick={back}
        className="px-5 py-3.5 rounded-2xl border border-[#2A2520] text-[#8C8882] text-sm hover:border-[#FAF8F4]/20 transition-colors flex items-center gap-2">
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
      </button>
      <button onClick={next} disabled={nextDisabled || loading}
        className="flex-1 py-3.5 rounded-2xl bg-[#FAF8F4] text-[#2D2A26] font-medium text-sm flex items-center justify-center gap-2 hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
        {loading
          ? <div className="w-4 h-4 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
          : <><span>{nextLabel}</span><ArrowRight className="w-4 h-4" strokeWidth={2} /></>}
      </button>
      {skipLabel && (
        <button onClick={next}
          className="px-4 py-3.5 rounded-2xl border border-[#2A2520] text-[#5C5852] text-xs hover:text-[#8C8882] transition-colors">
          {skipLabel}
        </button>
      )}
    </div>
  );
}
