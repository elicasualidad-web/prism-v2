import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import ArchetypeDeck from '../components/ArchetypeDeck';
import { ArrowRight, LogIn } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE = process.env.REACT_APP_BACKEND_URL;

const MATCH_TYPE_DATA = {
  'Steady Heat': { desc: 'Strong pull. Strong foundation.', failure: 'Effort slowly decreases. Stability is taken for granted.', work: 'Maintain small rituals. Address tension early. Keep choosing each other deliberately.', bars: { attract: 85, friction: 20, stability: 80, repair: 75 }, color: '#F6E6A8' },
  'Same Rhythm': { desc: 'You move through life in similar ways.', failure: 'Avoidance patterns mirror each other. Growth slows from too much sameness.', work: 'Introduce novelty. Take turns leading. Invite gentle contrast.', bars: { attract: 65, friction: 25, stability: 70, repair: 65 }, color: '#BFD8C1' },
  'Built Over Time': { desc: 'Grows slowly. Strengthens steadily.', failure: 'Routine becomes autopilot. Neither initiates new energy.', work: 'Plan shared adventures. Keep curiosity alive. Add small risks.', bars: { attract: 60, friction: 30, stability: 80, repair: 78 }, color: '#F6C8A8' },
  'High Heat': { desc: 'Powerful chemistry. Intense dynamic.', failure: 'Escalation replaces resolution. One partner becomes overwhelmed.', work: 'Set boundaries early. Cool down before repairing. Don\'t mistake intensity for depth.', bars: { attract: 85, friction: 55, stability: 40, repair: 50 }, color: '#F4B6B6' },
  'Feels Natural': { desc: 'Easy connection. Low friction.', failure: 'Hard conversations stay unspoken. Peace replaces honesty.', work: 'Practice small disagreements. Surface uncomfortable truths gently. Don\'t avoid clarity.', bars: { attract: 60, friction: 20, stability: 70, repair: 80 }, color: '#B7D3F2' },
  'Uneven Ground': { desc: 'Attraction with imbalance.', failure: 'Resentment builds quietly. Decisions tilt repeatedly.', work: 'Name the imbalance. Rotate leadership. Check emotional load.', bars: { attract: 70, friction: 45, stability: 50, repair: 55 }, color: '#C9C3F5' },
  'Curious Together': { desc: 'Exploring without full structure.', failure: 'Ambiguity lingers too long. No one defines the bond.', work: 'Have a defining conversation early. Agree on check-ins. Clarify expectations.', bars: { attract: 70, friction: 45, stability: 50, repair: 60 }, color: '#F6E6A8' },
  'We Find Our Way Back': { desc: 'Strong repair after conflict.', failure: 'Same issues repeat. Repair becomes exhausting.', work: 'Prevent patterns early. Slow down escalation. Break cycles consciously.', bars: { attract: 65, friction: 35, stability: 55, repair: 85 }, color: '#BFD8C1' },
  'Side by Side': { desc: 'Steady companionship.', failure: 'Emotional distance grows quietly. Independence replaces connection.', work: 'Schedule overlap. Share vulnerability intentionally. Stay emotionally engaged.', bars: { attract: 55, friction: 25, stability: 65, repair: 60 }, color: '#D5CEBC' },
  'Dreamer & Doer': { desc: 'Shared direction. Complementary energy.', failure: 'Roles harden. One leads too long.', work: 'Rotate initiative. Celebrate both contributions. Keep partnership balanced.', bars: { attract: 65, friction: 25, stability: 75, repair: 70 }, color: '#E0D9A8' },
  'Tension Loop': { desc: 'Recurring conflict pattern.', failure: 'Arguments escalate. You see each other as opponents.', work: 'Pause before escalation. Bring outside perspective if needed. Build new patterns intentionally.', bars: { attract: 55, friction: 60, stability: 35, repair: 45 }, color: '#C9C3F5' },
  'We Grow Each Other': { desc: 'Challenge that fuels growth.', failure: 'Growth becomes exhausting. Pace feels mismatched.', work: 'Align growth speed. Build rest periods. Make challenge supportive.', bars: { attract: 65, friction: 50, stability: 55, repair: 70 }, color: '#E2B6D5' },
  'Handle with Care': { desc: 'Beautiful balance that needs honesty.', failure: 'Conflict avoidance. Surface peace hides depth.', work: 'Allow small tensions. Speak early. Build conflict tolerance.', bars: { attract: 75, friction: 20, stability: 60, repair: 60 }, color: '#D8C4E2' },
};

export default function Landing() {
  const { login, setUser } = useAuth();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [expandedType, setExpandedType] = useState(null);
  const [showPipeline, setShowPipeline] = useState(false);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoggingIn(true);
    try {
      const user = await api.emailLogin(email, password);
      setUser(user);
      navigate(user.onboarded ? '/dashboard' : '/onboarding', { replace: true });
    } catch (err) { toast.error(err.message || 'Login failed'); }
    finally { setLoggingIn(false); }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="landing-page">
      <nav className="fixed top-0 w-full bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD] z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://static.prod-images.emergentagent.com/jobs/bcdf8143-5b2d-4194-9920-54546f363977/images/ef99c5527ce1df72596d1b9f661868d1c03787facf079f26a3420785e31ce2f2.png" alt="Prism" className="h-8 w-8 object-contain" />
            <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
          </div>
          <div className="flex items-center gap-3">
            <Button data-testid="landing-email-login-toggle" variant="outline" onClick={() => setShowLogin(!showLogin)} className="border-[#EAE5DD] rounded-lg px-4 gap-2">
              <LogIn className="w-4 h-4" strokeWidth={1.5} /> Log In
            </Button>
            <Button data-testid="landing-login-btn" onClick={login} className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-6">
              Sign In with Google
            </Button>
          </div>
        </div>
      </nav>

      {showLogin && (
        <div className="fixed top-[65px] right-6 z-50 w-80 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow-lg animate-fade-in">
          <h3 className="text-lg font-medium text-[#2D2A26] mb-4">Sign In</h3>
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <div>
              <Label className="text-xs font-medium text-[#5C5852] mb-1 block">Email</Label>
              <Input data-testid="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ali@prism.local" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
            </div>
            <div>
              <Label className="text-xs font-medium text-[#5C5852] mb-1 block">Password</Label>
              <Input data-testid="login-password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
            </div>
            <Button data-testid="login-submit-btn" type="submit" disabled={loggingIn} className="w-full bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg text-sm">
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      )}

      {/* Hero + Sample Artifact */}
      <section className="pt-28 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: headline */}
            <div className="animate-fade-in">
              <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-5">See how you actually work together</p>
              <h1 className="text-3xl md:text-5xl font-light text-[#2D2A26] tracking-tight leading-[1.15] mb-5">
                <HeroWord word="Attraction" tip="How strong the pull is between you" />
                <HeroWord word="Friction" tip="How easily you trigger each other" />
                <HeroWord word="Stability" tip="How grounded the connection feels" />
                <HeroWord word="Reconnection" tip="How well you recover after friction" />
                <HeroWord word="Similarity" tip="How alike your inner patterns are" />
                <HeroWord word="Balance" tip="Whether the dynamic feels equal" />
                <HeroWord word="Alignment" tip="Do you want the same future?" />
              </h1>
              <p className="text-sm md:text-base text-[#5C5852] leading-relaxed mb-6">
                The dynamic beneath the spark —<br />
                rooted in Vedic astrological geometry.
              </p>
              <Button data-testid="landing-get-started-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
                See Your Dynamic <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Button>
            </div>

            {/* Right: cycling dynamic snapshot */}
            <HeroSnapshot />
          </div>
        </div>
      </section>

      {/* What you learn */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6 text-center">What You Learn</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { title: 'How You Move Together', items: ['Attraction — how strong the pull feels', 'Friction — how easily you trigger each other', 'Steadiness — how grounded the connection is', 'Balance — whether the power feels equal', 'Reconnection — how well you recover after conflict', 'Similarity — how alike your inner wiring is', 'Alignment — do you want the same future?'], color: '#B7D3F2' },
              { title: 'How You Show Up', items: ['Closeness — how much intimacy each of you wants', 'Friendship pace — how you bond socially', 'Build together — how you collaborate in real life'], color: '#BFD8C1' },
              { title: 'The Deeper Pattern', items: ['Your attachment style', 'Your conflict pattern', 'Your power dynamic', 'What strengthens this bond', 'What slowly weakens it', 'The honest truth'], color: '#C9C3F5' },
            ].map((f, i) => (
              <div key={i} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
                <div className="w-2 h-8 rounded-full mb-4" style={{ backgroundColor: f.color }} />
                <h3 className="text-sm font-medium text-[#2D2A26] mb-3">{f.title}</h3>
                <ul className="space-y-1.5">
                  {f.items.map((item, j) => (
                    <li key={j} className="text-xs text-[#5C5852] flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full bg-[#8C8882] mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13 Match Types */}
      <section className="py-12 px-6 bg-[#F4EFE7]">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2 text-center">13 Canonical Match Types</p>
          <p className="text-xs text-[#5C5852] mb-6 text-center max-w-lg mx-auto">
            Threshold-locked classification. Same indices in, same type out. Every time.
          </p>
          <div className="space-y-1.5">
            {Object.entries(MATCH_TYPE_DATA).map(([name, info]) => (
              <div key={name} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedType(expandedType === name ? null : name)}
                  className="w-full text-left px-4 py-3 flex items-center justify-between hover:bg-[#F6F3ED] transition-colors"
                  data-testid={`archetype-${name.replace(/\s/g, '-').toLowerCase()}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: info.color }} />
                    <span className="text-sm font-medium text-[#2D2A26]">{name}</span>
                    <span className="text-xs text-[#8C8882] hidden md:inline">{info.desc.split('.')[0]}</span>
                  </div>
                  {expandedType === name ? <ChevronUp className="w-4 h-4 text-[#8C8882]" /> : <ChevronDown className="w-4 h-4 text-[#8C8882]" />}
                </button>
                {expandedType === name && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#EAE5DD]">
                    {/* Mini index bars */}
                    <div className="grid grid-cols-4 gap-3 mb-3">
                      {[
                        { label: 'Attract', val: info.bars.attract, color: '#F4B6B6' },
                        { label: 'Friction', val: info.bars.friction, color: '#F6C8A8' },
                        { label: 'Stable', val: info.bars.stability, color: '#BFD8C1' },
                        { label: 'Reconnection', val: info.bars.repair, color: '#B7D3F2' },
                      ].map(b => (
                        <div key={b.label} className="text-center">
                          <div className="h-1 bg-[#EAE5DD] rounded-full overflow-hidden mb-1">
                            <div className="h-full rounded-full" style={{ width: `${b.val}%`, backgroundColor: b.color }} />
                          </div>
                          <span className="text-[9px] font-mono text-[#8C8882]">{b.label} {b.val}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-[#5C5852] mb-2">{info.desc}</p>
                    <div className="grid md:grid-cols-2 gap-2">
                      <div className="bg-[#F4B6B6]/10 rounded-lg p-2.5">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Fails When</p>
                        <p className="text-xs text-[#5C5852]">{info.failure}</p>
                      </div>
                      <div className="bg-[#BFD8C1]/15 rounded-lg p-2.5">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Works If</p>
                        <p className="text-xs text-[#5C5852]">{info.work}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pipeline — collapsed by default */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">How It Works</p>
          <p className="text-sm text-[#2D2A26] mb-4">Your birth data → your profile → your dynamic with anyone</p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => setShowPipeline(!showPipeline)} className="text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors underline underline-offset-4" data-testid="toggle-pipeline">
              {showPipeline ? 'Hide technical details' : 'How it\'s computed'}
            </button>
            <button onClick={() => navigate('/methodology')} className="text-xs text-[#2D2A26] hover:text-[#5C5852] transition-colors underline underline-offset-4 font-medium" data-testid="methodology-link">
              The science behind it — what ancient system powers Prism
            </button>
          </div>
          {showPipeline && (
            <div className="grid md:grid-cols-4 gap-4 mt-6 text-left animate-fade-in">
              {[
                { step: '01', title: 'Input', desc: 'Date, exact time, coordinates. Encrypted at rest. Never exposed.' },
                { step: '02', title: 'Chart Engine', desc: 'Swiss Ephemeris. Sidereal zodiac, Lahiri ayanamsa, whole sign houses. D1 + D9 charts.' },
                { step: '03', title: 'Force Vector', desc: '9 planetary forces normalized 0-100. House weights, dignity, aspects, D9 modifier.' },
                { step: '04', title: 'Output', desc: '6 indices via Pearson correlation + weighted divergence. 13-type threshold classifier. 8 loop types.' },
              ].map((s, i) => (
                <div key={i} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow">
                  <span className="text-[10px] font-mono text-[#8C8882]">{s.step}</span>
                  <h4 className="text-sm font-medium text-[#2D2A26] mt-1 mb-1">{s.title}</h4>
                  <p className="text-xs text-[#5C5852] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-6 bg-[#F4EFE7]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-xl md:text-2xl font-light text-[#2D2A26] mb-3">
            Understand the pattern before you live it.
          </h2>
          <p className="text-xs text-[#5C5852] mb-5">Clear. Honest. Private.</p>
          <Button data-testid="landing-cta-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
            See Your Dynamic <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </section>

      <footer className="py-5 px-6 border-t border-[#EAE5DD] text-center text-[10px] text-[#8C8882] font-mono uppercase tracking-wider">
        Prism — Relationship clarity, before you need it
      </footer>
    </div>
  );
}

const STATIC_SNAPSHOT = {
  person_a: { name: 'You', initial: '?', picture: '' },
  person_b: { name: 'Them', initial: '?', picture: '' },
  match_type: null,
  tagline: null,
  indices: { attraction: 50, friction: 50, stability: 50, reconnection: 50, similarity: 50, balance: 50, alignment: 50 },
  match_color: '#EAE5DD',
};

function HeroSnapshot() {
  const [data, setData] = useState(STATIC_SNAPSHOT);
  const [isStatic, setIsStatic] = useState(true);
  const [fading, setFading] = useState(false);

  const fetchCelebPair = useCallback(async () => {
    try {
      const resp = await fetch(`${API_BASE}/api/celebrity-pair`);
      if (resp.ok) {
        const pair = await resp.json();
        if (pair) return pair;
      }
    } catch {}
    return null;
  }, []);

  useEffect(() => {
    let timer;
    let mounted = true;

    const cycle = async () => {
      if (!mounted) return;
      // Wait 5 seconds on current
      await new Promise(r => { timer = setTimeout(r, 5000); });
      if (!mounted) return;

      // Fade out
      setFading(true);
      await new Promise(r => { timer = setTimeout(r, 300); });
      if (!mounted) return;

      if (isStatic) {
        // Switch to celebrity pair
        const pair = await fetchCelebPair();
        if (pair && mounted) {
          setData(pair);
          setIsStatic(false);
        }
      } else {
        // Fetch NEW celebrity pair (different each time)
        const pair = await fetchCelebPair();
        if (pair && mounted) {
          setData(pair);
        }
      }

      // Fade in
      setFading(false);
      if (!mounted) return;

      // Schedule next cycle
      cycle();
    };

    cycle();
    return () => { mounted = false; clearTimeout(timer); };
  }, []); // eslint-disable-line

  const d = data;
  if (!d) return null;

  const bars = [
    { label: 'Attraction', val: d.indices?.attraction || 0, color: '#F4B6B6', tip: 'How strong the pull is between you' },
    { label: 'Friction', val: d.indices?.friction || 0, color: '#F6C8A8', tip: 'How easily you trigger each other' },
    { label: 'Stability', val: d.indices?.stability || 0, color: '#BFD8C1', tip: 'How grounded the connection feels' },
    { label: 'Reconnection', val: d.indices?.reconnection || 0, color: '#B7D3F2', tip: 'How well you recover after friction' },
    { label: 'Similarity', val: d.indices?.similarity || 0, color: '#C9C3F5', tip: 'How alike your inner patterns are' },
    { label: 'Balance', val: d.indices?.balance || 0, color: '#E2B6D5', tip: 'Whether the dynamic feels equal' },
    { label: 'Alignment', val: d.indices?.alignment || 0, color: '#D4C89E', tip: 'Do you want the same future?' },
  ];

  return (
    <div className={`bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow transition-opacity duration-300 ${fading ? 'opacity-0' : 'opacity-100'}`}
      data-testid="hero-snapshot">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">
          {isStatic ? 'Your Dynamic Snapshot' : 'Celebrity Dynamic'}
        </p>
        {!isStatic && (
          <p className="text-[9px] text-[#8C8882] italic">Illustrative example</p>
        )}
      </div>

      {/* Persons */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <PersonBubble name={d.person_a?.name} picture={d.person_a?.picture} initial={d.person_a?.initial} />
          <span className="text-xs text-[#8C8882]">+</span>
          <PersonBubble name={d.person_b?.name} picture={d.person_b?.picture} initial={d.person_b?.initial} />
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-medium border text-[#2D2A26]"
          style={{ backgroundColor: (d.match_color || '#EAE5DD') + '20', borderColor: (d.match_color || '#EAE5DD') + '60' }}>
          {d.match_type || '—'}
        </span>
      </div>

      {/* Tagline */}
      {d.tagline && (
        <p className="text-xs text-[#5C5852] italic mb-3">"{d.tagline}"</p>
      )}
      {!d.tagline && isStatic && (
        <p className="text-xs text-[#8C8882] mb-3">Sign in to see your dynamic.</p>
      )}

      {/* Index bars with tooltips */}
      <div className="space-y-1.5">
        {bars.map(b => (
          <div key={b.label} className="flex items-center gap-1.5 group relative">
            <span className="text-[9px] text-[#8C8882] w-16 text-right cursor-help border-b border-dotted border-transparent group-hover:border-[#8C8882]">{b.label}</span>
            <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${b.val}%`, backgroundColor: b.color }} />
            </div>
            <span className="text-[9px] font-mono text-[#5C5852] w-5 text-right">{Math.round(b.val)}</span>
            <div className="absolute left-16 -top-6 bg-[#2D2A26] text-[#FAF8F4] text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
              {b.tip}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonBubble({ name, picture, initial }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 rounded-xl overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center">
        {picture ? (
          <img src={picture} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm font-bold text-[#5C5852]">{initial || name?.charAt(0) || '?'}</span>
        )}
      </div>
      <span className="text-xs font-medium text-[#2D2A26] max-w-[80px] truncate">{name}</span>
    </div>
  );
}


function HeroWord({ word, tip }) {
  return (
    <span className="group relative block cursor-help">
      <span className="border-b border-dotted border-transparent group-hover:border-[#8C8882] transition-colors">{word}</span>
      <span className="absolute left-0 -top-8 bg-[#2D2A26] text-[#FAF8F4] text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
        {tip}
      </span>
    </span>
  );
}

