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
  'Anchor & Flame': { desc: 'High attraction + high stability. Rare. Fails if repair drops.', pattern: 'Attract ≥75, Stability ≥70, Friction ≤40', color: '#F4B6B6' },
  'Mirror': { desc: 'Structural twins. Deep familiarity, but growth needs external input.', pattern: 'Similarity ≥80, Friction ≤45', color: '#C9C3F5' },
  'Builder Pair': { desc: 'Slow-burn stability. High repair, manageable friction. Long-game pair.', pattern: 'Stability ≥75, Repair ≥70, Friction ≤50', color: '#BFD8C1' },
  'Catalyst': { desc: 'Explosive attraction, high friction. Transforms or burns.', pattern: 'Attract ≥80, Friction ≥60, Stability <65', color: '#F6C8A8' },
  'Soft Landing': { desc: 'Gentle convergence. High repair, low friction. Nurturing, not intense.', pattern: 'Repair ≥75, Friction ≤45', color: '#F6E6A8' },
  'Power Dynamic': { desc: 'Magnetic but asymmetric. One leads, one follows. Requires conscious navigation.', pattern: 'Power Imbalance ≥65, Attract ≥65', color: '#E2B6D5' },
  'Explorer Pair': { desc: 'Moderate novelty, moderate tension. Curious but not committed.', pattern: 'Attract ≥65, Similarity 45-70, Friction 40-65', color: '#B7D3F2' },
  'Repair-Oriented': { desc: 'Exceptional recovery. Moderate stability. The tools exist if both use them.', pattern: 'Repair ≥80, Stability 50-70', color: '#BFD8C1' },
  'Parallel Paths': { desc: 'Compatible structure, moderate pull. Coexistence over passion.', pattern: 'Similarity ≥40, Attract 45-65, Stability ≥55', color: '#B7D3F2' },
  'Vision & Executor': { desc: 'Shared direction, complementary force. Collaboration > romance.', pattern: 'Sun alignment ≤20, Stability ≥65', color: '#F6E6A8' },
  'Tension Pair': { desc: 'High friction, low repair. Challenging. Needs external support.', pattern: 'Friction ≥75, Stability ≤50, Repair ≤55', color: '#F4B6B6' },
  'Growth Contract': { desc: 'Productive friction + strong repair. Grows through challenge.', pattern: 'Friction 55-75, Repair ≥65, Similarity ≥60', color: '#C9C3F5' },
  'Fragile Harmony': { desc: 'Low friction, good pull, but moderate repair. Beautiful if handled carefully.', pattern: 'Attract ≥65, Friction ≤35, Stability ≥55', color: '#E2B6D5' },
};

export default function Landing() {
  const { login, setUser } = useAuth();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [expandedType, setExpandedType] = useState(null);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoggingIn(true);
    try {
      const user = await api.emailLogin(email, password);
      setUser(user);
      navigate(user.onboarded ? '/dashboard' : '/onboarding', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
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

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6">Deterministic Compatibility Engine</p>
          <h1 className="text-4xl md:text-6xl font-light text-[#2D2A26] tracking-tight leading-[1.15] mb-6">
            Predict how a relationship<br />
            <span className="italic">actually functions</span><br />
            before you invest.
          </h1>
          <p className="text-base md:text-lg text-[#5C5852] max-w-2xl mx-auto leading-relaxed mb-8">
            Prism computes behavioral compatibility from planetary force profiles.
            6 indices. 13 match types. No AI inference. No guesswork.
            Just structural mechanics.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button data-testid="landing-get-started-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
              Compute Your Profile <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6 text-center">What the engine produces</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { title: '6 Compatibility Indices', items: ['Attraction', 'Friction', 'Stability', 'Power Imbalance', 'Repair Capacity', 'Structural Similarity'], color: '#B7D3F2' },
              { title: '3 Behavioral Pillars', items: ['Intimacy drive', 'Friendship rhythm', 'Collaboration force'], color: '#BFD8C1' },
              { title: 'Full Mechanics Report', items: ['Attachment classification', 'Friction loop prediction', 'Power dynamic analysis', '"What breaks it" map'], color: '#C9C3F5' },
            ].map((f, i) => (
              <div key={i} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
                <div className="w-2 h-8 rounded-full mb-4" style={{ backgroundColor: f.color }} />
                <h3 className="text-base font-medium text-[#2D2A26] mb-3">{f.title}</h3>
                <ul className="space-y-1.5">
                  {f.items.map((item, j) => (
                    <li key={j} className="text-sm text-[#5C5852] flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-[#8C8882]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13 Match Types — now clickable with real info */}
      <section className="py-16 px-6 bg-[#F4EFE7]">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2 text-center">13 Canonical Match Types</p>
          <p className="text-sm text-[#5C5852] mb-8 text-center max-w-xl mx-auto">
            Each type is a threshold-locked classification. Same indices, same type, every time.
          </p>
          <div className="space-y-2">
            {Object.entries(MATCH_TYPE_DATA).map(([name, info]) => (
              <div key={name} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedType(expandedType === name ? null : name)}
                  className="w-full text-left px-5 py-3.5 flex items-center justify-between hover:bg-[#F6F3ED] transition-colors"
                  data-testid={`archetype-${name.replace(/\s/g, '-').toLowerCase()}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: info.color }} />
                    <span className="text-sm font-medium text-[#2D2A26]">{name}</span>
                  </div>
                  {expandedType === name ? <ChevronUp className="w-4 h-4 text-[#8C8882]" /> : <ChevronDown className="w-4 h-4 text-[#8C8882]" />}
                </button>
                {expandedType === name && (
                  <div className="px-5 pb-4 pt-0 border-t border-[#EAE5DD]">
                    <p className="text-sm text-[#5C5852] mt-3 mb-2">{info.desc}</p>
                    <p className="text-xs font-mono text-[#8C8882]">{info.pattern}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-8 text-center">Pipeline</p>
          <div className="grid md:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Birth Data In', desc: 'Date, time, coordinates. Encrypted. Never shared.' },
              { step: '02', title: 'Chart Computation', desc: 'Sidereal zodiac, Lahiri ayanamsa, whole sign houses via Swiss Ephemeris.' },
              { step: '03', title: '9 Planetary Forces', desc: 'D1 structural strength + D9 modifier → normalized 0-100 per planet.' },
              { step: '04', title: 'Compatibility Output', desc: '6 indices + match type + friction loop + full mechanics report.' },
            ].map((s, i) => (
              <div key={i} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow">
                <span className="text-xs font-mono text-[#8C8882]">{s.step}</span>
                <h4 className="text-sm font-medium text-[#2D2A26] mt-2 mb-2">{s.title}</h4>
                <p className="text-xs text-[#5C5852] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-[#F4EFE7]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-light text-[#2D2A26] mb-3">
            Structural alignment over engagement volume.
          </h2>
          <p className="text-sm text-[#5C5852] mb-6">Deterministic. Explainable. Private.</p>
          <Button data-testid="landing-cta-btn" onClick={login} size="lg" className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-5 text-sm gap-2">
            Compute Your Profile <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </section>

      <footer className="py-6 px-6 border-t border-[#EAE5DD] text-center text-xs text-[#8C8882] font-mono uppercase tracking-wider">
        Prism — Deterministic Behavioral Compatibility
      </footer>
    </div>
  );
}
