import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowRight, LogIn, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const MATCH_TYPE_DATA = {
  'Anchor & Flame': { desc: 'High attraction + high stability. Rare. Fails if repair drops below threshold.', failure: 'Collapses when repair capacity degrades — one partner stops maintaining the connection.', work: 'Maintain small rituals. Address friction immediately. Don\'t assume stability is permanent.', bars: { attract: 85, friction: 20, stability: 80, repair: 75 }, color: '#F4B6B6' },
  'Mirror': { desc: 'Structural twins. Deep familiarity, but growth stalls without external input.', failure: 'Both avoid conflict the same way. Stagnation from too much similarity.', work: 'Introduce novelty deliberately. Assign roles that force differentiation.', bars: { attract: 65, friction: 25, stability: 70, repair: 65 }, color: '#C9C3F5' },
  'Builder Pair': { desc: 'Slow-burn stability. High repair, manageable friction. Built for the long game.', failure: 'Boredom if neither partner initiates challenge. Over-structured into routine.', work: 'Schedule deliberate disruption. Take risks together. Don\'t confuse comfort with growth.', bars: { attract: 60, friction: 30, stability: 80, repair: 78 }, color: '#BFD8C1' },
  'Catalyst': { desc: 'Explosive attraction meets high friction. Transforms or burns out.', failure: 'Volatility without repair tools. One partner burns out from constant intensity.', work: 'Set hard boundaries early. Use structured cooldown protocols after conflict.', bars: { attract: 85, friction: 55, stability: 40, repair: 50 }, color: '#F6C8A8' },
  'Soft Landing': { desc: 'Gentle convergence. High repair, low friction. Nurturing but not intense.', failure: 'Avoidance disguised as peace. Important issues never surface.', work: 'Deliberately surface hard topics. Don\'t confuse low friction with solved problems.', bars: { attract: 60, friction: 20, stability: 70, repair: 80 }, color: '#F6E6A8' },
  'Power Dynamic': { desc: 'Magnetic but asymmetric. One partner holds structural advantage.', failure: 'Dominant partner controls without awareness. Submissive partner suppresses resentment.', work: 'Name the imbalance explicitly. Rotate decision-making. Check in on resentment.', bars: { attract: 70, friction: 45, stability: 50, repair: 55 }, color: '#E2B6D5' },
  'Explorer Pair': { desc: 'Moderate novelty, moderate tension. Curious but structurally loose.', failure: 'Neither commits to defining the relationship. Drift through ambiguity.', work: 'Define what "this" is within 90 days. Set explicit check-in cadence.', bars: { attract: 70, friction: 45, stability: 50, repair: 60 }, color: '#B7D3F2' },
  'Repair-Oriented': { desc: 'Exceptional recovery capacity. Moderate stability means work is needed.', failure: 'Over-reliance on repair instead of prevention. Exhaustion from repeated cycles.', work: 'Invest in friction prevention, not just recovery. Break patterns before they loop.', bars: { attract: 65, friction: 35, stability: 55, repair: 85 }, color: '#BFD8C1' },
  'Parallel Paths': { desc: 'Compatible structure, moderate pull. Coexistence over passion.', failure: 'Emotional neglect from too much independence. Relationship becomes transactional.', work: 'Create deliberate overlap points. Schedule vulnerability, don\'t wait for it.', bars: { attract: 55, friction: 25, stability: 65, repair: 60 }, color: '#B7D3F2' },
  'Vision & Executor': { desc: 'Shared direction, complementary force. Collaboration outweighs romance.', failure: 'Role calcification — one always leads, one always follows. Resentment builds.', work: 'Rotate initiative. Acknowledge execution as equal to vision. Celebrate both roles.', bars: { attract: 65, friction: 25, stability: 75, repair: 70 }, color: '#F6E6A8' },
  'Tension Pair': { desc: 'High friction, low stability. Challenging dynamic requiring external support.', failure: 'Escalation without resolution. Both partners become adversarial.', work: 'Engage a mediator early. Build exit protocols for heated moments.', bars: { attract: 55, friction: 60, stability: 35, repair: 45 }, color: '#F4B6B6' },
  'Growth Contract': { desc: 'Productive friction + strong repair. Growth through challenge, not comfort.', failure: 'Growth becomes exhausting. One partner wants peace, the other wants progress.', work: 'Agree on growth pace. Build recovery periods between growth phases.', bars: { attract: 65, friction: 50, stability: 55, repair: 70 }, color: '#C9C3F5' },
  'Fragile Harmony': { desc: 'Low friction, good pull, moderate repair. Beautiful if handled with care.', failure: 'Avoids necessary conflict. Surface harmony masks unresolved tensions.', work: 'Practice small disagreements. Build conflict tolerance before a real crisis hits.', bars: { attract: 75, friction: 20, stability: 60, repair: 60 }, color: '#E2B6D5' },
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
            <img src="https://customer-assets.emergentagent.com/job_compatibility-engine/artifacts/ezpdn3r7_nossabossa87_logo_design_for_web_app_PRISM_minimalist_prism_sym_c4e9a91f-175e-4791-b458-380601301b0f.png" alt="Prism" className="h-8 w-8 object-contain" />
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
              <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-5">Deterministic Compatibility Engine</p>
              <h1 className="text-3xl md:text-5xl font-light text-[#2D2A26] tracking-tight leading-[1.15] mb-5">
                Model how a relationship<br />
                <span className="italic">actually functions</span><br />
                before you invest time.
              </h1>
              <p className="text-sm md:text-base text-[#5C5852] leading-relaxed mb-6">
                6 indices. 13 match types. Deterministic friction loop detection.
                No AI. No guesswork. Structural mechanics only.
              </p>
              <Button data-testid="landing-get-started-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
                Compute Your Profile <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Button>
            </div>

            {/* Right: sample compatibility artifact */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow animate-fade-in-delay-1">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Sample Output</p>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">A</div>
                  <span className="text-xs text-[#8C8882]">x</span>
                  <div className="w-8 h-8 rounded-lg bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">B</div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-medium border bg-[#F6C8A8]/25 border-[#F6C8A8] text-[#2D2A26]">Catalyst</span>
              </div>
              <div className="space-y-2 mb-4">
                {[
                  { label: 'Attract', val: 82, color: '#F4B6B6' },
                  { label: 'Friction', val: 57, color: '#F6C8A8' },
                  { label: 'Stable', val: 38, color: '#BFD8C1' },
                  { label: 'Repair', val: 51, color: '#B7D3F2' },
                ].map(b => (
                  <div key={b.label} className="flex items-center gap-2">
                    <span className="text-[10px] text-[#8C8882] w-10 text-right font-mono">{b.label}</span>
                    <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${b.val}%`, backgroundColor: b.color }} />
                    </div>
                    <span className="text-[10px] font-mono text-[#5C5852] w-6">{b.val}</span>
                  </div>
                ))}
              </div>
              <div className="bg-[#F4EFE7] rounded-lg p-3 mb-3">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">Loop: Hot-Cold</p>
                <p className="text-xs text-[#5C5852]">Intensity surges → withdrawal → pursuit → reconnection → repeat.</p>
              </div>
              <div className="bg-[#F4B6B6]/10 border border-[#F4B6B6]/30 rounded-lg p-3">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">What Breaks It</p>
                <p className="text-xs text-[#5C5852]">One partner burns out from volatility without structured cooldown protocols.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What the engine produces */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6 text-center">Output Specification</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { title: '6 Compatibility Indices', items: ['Attraction (Venus-Mars cross-polarity)', 'Friction (activation planet divergence)', 'Stability (Saturn balance + structural sim)', 'Power Imbalance (force magnitude asymmetry)', 'Repair Capacity (Moon-Mercury-Jupiter alignment)', 'Structural Similarity (Pearson correlation)'], color: '#B7D3F2' },
              { title: '3 Behavioral Pillars', items: ['Intimacy drive (bonding demand level)', 'Friendship cadence (social processing speed)', 'Collaboration force (structural output capacity)'], color: '#BFD8C1' },
              { title: '10-Section Mechanics Report', items: ['Attachment classification (4 styles)', 'Friction loop type (8 patterns)', 'Power dynamic analysis', 'What makes it work / what breaks it', 'Brutally honest read', 'One-line truth'], color: '#C9C3F5' },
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
                        { label: 'Repair', val: info.bars.repair, color: '#B7D3F2' },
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
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">Computation Pipeline</p>
          <p className="text-sm text-[#2D2A26] mb-4">Birth Data → Chart → Force Vector → 6 Indices → Match Type → Loop → Report</p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => setShowPipeline(!showPipeline)} className="text-xs text-[#8C8882] hover:text-[#2D2A26] transition-colors underline underline-offset-4" data-testid="toggle-pipeline">
              {showPipeline ? 'Hide technical details' : 'How it\'s computed'}
            </button>
            <button onClick={() => navigate('/methodology')} className="text-xs text-[#2D2A26] hover:text-[#5C5852] transition-colors underline underline-offset-4 font-medium" data-testid="methodology-link">
              Full methodology — what ancient system powers the engine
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
            Structural alignment over engagement volume.
          </h2>
          <p className="text-xs text-[#5C5852] mb-5">Deterministic. Explainable. Private.</p>
          <Button data-testid="landing-cta-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
            Compute Your Profile <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </section>

      <footer className="py-5 px-6 border-t border-[#EAE5DD] text-center text-[10px] text-[#8C8882] font-mono uppercase tracking-wider">
        Prism — Deterministic Behavioral Compatibility
      </footer>
    </div>
  );
}
