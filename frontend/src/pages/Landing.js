import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import ArchetypeDeck from '../components/ArchetypeDeck';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import LensExplorer from '../components/LensExplorer';
import { ArrowRight, LogIn } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE = process.env.REACT_APP_BACKEND_URL;


export default function Landing() {
  const { login, setUser } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  
  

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

  const [showPipeline, setShowPipeline] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="landing-page">
      <nav className="fixed top-0 w-full bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD] z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
            <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
          </div>
          <div className="flex items-center gap-3">
            <Button data-testid="landing-email-login-toggle" variant="outline" onClick={() => setShowLogin(!showLogin)} className="border-[#EAE5DD] rounded-lg px-4 gap-2">
              <LogIn className="w-4 h-4" strokeWidth={1.5} /> {t('landing.login')}
            </Button>
            <span className="text-[9px] text-[#8C8882] font-mono">{t('landing.invite_only')}</span>
          </div>
        </div>
      </nav>

      {showLogin && (
        <div className="fixed top-[65px] right-6 z-50 w-80 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow-lg animate-fade-in">
          <h3 className="text-lg font-medium text-[#2D2A26] mb-4">Sign In</h3>
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <div>
              <Label className="text-xs font-medium text-[#5C5852] mb-1 block">Email</Label>
              <Input data-testid="login-email" type="text" value={email} onChange={e => setEmail(e.target.value)} placeholder="@username or email" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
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
                <HeroWord word="Charge" tip="How much energetic charge ignites" />
                <HeroWord word="Resilience" tip="How much pressure this can hold" />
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

      {/* What Prism Reads — clean, visual, no bullet lists */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-2 text-center">What Prism Reads</p>
          <p className="text-sm text-[#5C5852] mb-8 text-center">Every dynamic is measured across 9 dimensions, 3 behavioral lenses, and a deeper structural layer.</p>

          {/* 7 Indices — with hover computation cards */}
          <div className="grid grid-cols-3 md:grid-cols-9 gap-3 mb-8">
            {[
              { name: 'Attraction', color: '#E10600', what: 'How strong the pull is between you', how: 'Venus↔Mars cross-resonance + Moon emotional alignment', reads: 'High = magnetic. Low = friendly but flat.' },
              { name: 'Friction', color: '#FF5A00', what: 'How easily you trigger each other', how: 'Weighted divergence across all 9 planetary forces', reads: 'High = reactive dynamic. Low = smooth but possibly avoidant.' },
              { name: 'Stability', color: '#FFD400', what: 'How grounded the connection feels', how: 'Saturn structural overlap + full-pattern similarity', reads: 'High = solid floor. Low = exciting but shaky.' },
              { name: 'Reconnection', color: '#7ED321', what: 'How well you recover after conflict', how: 'Moon + Mercury + Jupiter alignment (emotional + verbal + philosophical repair)', reads: 'High = you find your way back. Low = wounds linger.' },
              { name: 'Similarity', color: '#00A651', what: 'How alike your inner patterns are', how: 'Pearson correlation of your 9-planet force vectors', reads: 'High = mirrors. Low = complementary or foreign.' },
              { name: 'Balance', color: '#00C2D1', what: 'Whether the dynamic feels equal', how: 'Total force asymmetry between both people', reads: 'High imbalance = one person carries more.' },
              { name: 'Alignment', color: '#2E5BFF', what: 'Do you want the same future?', how: 'Sun (purpose) + Jupiter (meaning) + Saturn (commitment) concordance', reads: 'High = same direction. Low = diverging paths.' },
              { name: 'Charge', color: '#6A00FF', what: 'How much energetic charge ignites between you', how: 'Mars↔Mars high-high amplification + Venus↔Mars cross + Rahu↔Venus + element polarity', reads: 'High = electric, immediate. Low = quiet chemistry.' },
              { name: 'Resilience', color: '#E10098', what: 'How much pressure can this hold before breaking', how: 'Saturn depth (raw structural mass) + Moon depth (emotional floor) + friction absorption + Ketu alignment (release capacity)', reads: 'High = resilient under stress. Low = shatters when tested.' },
            ].map(idx => (
              <div key={idx.name} className="group relative bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-3 text-center hover:border-[#2D2A26]/20 transition-colors cursor-help">
                <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: idx.color }} />
                <p className="text-[10px] font-medium text-[#2D2A26]">{idx.name}</p>
                {/* Hover card — what + how + reads */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 bg-[#2D2A26] text-[#FAF8F4] rounded-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none text-left shadow-xl">
                  <p className="text-[10px] font-medium mb-1.5">{idx.what}</p>
                  <p className="text-[8px] text-[#FAF8F4]/50 uppercase tracking-wider mb-1">Computed from</p>
                  <p className="text-[9px] text-[#FAF8F4]/80 mb-2">{idx.how}</p>
                  <p className="text-[9px] text-[#FAF8F4]/60 italic">{idx.reads}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 3 Lenses (interactive) + Deeper Pattern examples */}
          <div className="grid md:grid-cols-2 gap-4">
            <LensExplorer />
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5">
              <p className="text-xs font-medium text-[#2D2A26] mb-1">The Deeper Pattern</p>
              <p className="text-[10px] text-[#8C8882] mb-4">What shows up when the engine looks closer.</p>

              <div className="space-y-4">
                {/* How you're built */}
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#6A00FF] mb-1">How you're built</p>
                  <p className="text-sm text-[#2D2A26] leading-relaxed">
                    "When things get tense, she goes quiet to steady herself. He does better when there's structure — without it, he can drift more than he lets on."
                  </p>
                  <p className="text-[9px] text-[#8C8882] mt-1">Read from rising sign + Moon + Saturn — not guessed</p>
                </div>

                {/* Can this hold? */}
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#E10098] mb-1">Can this hold?</p>
                  <p className="text-sm text-[#2D2A26] leading-relaxed">
                    "The chemistry is real. The question is whether there's enough underneath it to carry weight. A real conflict will tell you more than the good days ever could."
                  </p>
                  <p className="text-[9px] text-[#8C8882] mt-1">Charge 72 × Resilience 38</p>
                </div>

                {/* The loop you'll repeat */}
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#FF5A00] mb-1">The loop you'll repeat</p>
                  <p className="text-sm text-[#2D2A26] leading-relaxed">
                    "One of you wants answers now. The other needs space before they can respond. Pushing for clarity can make the distance worse. The distance can make the pushing stronger."
                  </p>
                  <p className="text-[9px] text-[#8C8882] mt-1">Until someone says: "I need you to slow down with me."</p>
                </div>

                {/* The read */}
                <div className="pt-3 border-t border-[#EAE5DD]">
                  <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">The read</p>
                  <p className="text-sm text-[#2D2A26] italic leading-relaxed">
                    "This could work. There's enough here to build something solid. But it won't run on autopilot — it'll need intention from both of you."
                  </p>
                  <p className="text-[9px] text-[#8C8882] mt-1">One line. Per pair. Not a template.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The 13 Dynamics — grid only, click to expand into card */}
      <section className="py-12 px-6 bg-[#F4EFE7]" data-testid="archetype-deck">
        <div className="max-w-5xl mx-auto">
          <ArchetypeDeck />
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
              How the engine actually works →
            </button>
          </div>
          {showPipeline && (
            <div className="grid md:grid-cols-3 gap-4 mt-6 text-left animate-fade-in">
              {[
                { step: '01', title: 'Your birth data goes in', desc: 'Date, time, coordinates. Encrypted the moment you enter it. We never see it, store it readable, or share it with anyone.' },
                { step: '02', title: 'Two charts get computed', desc: 'Swiss Ephemeris plots your sky — same engine NASA uses. Sidereal zodiac, Lahiri ayanamsa. D1 for personality, D9 for depth.' },
                { step: '03', title: '9 forces are extracted', desc: 'Each planet gets a strength score (0-100) based on where it sits, how comfortable it is there, and what other planets are doing to it.' },
                { step: '04', title: 'Your structural signature forms', desc: 'How much fire, earth, air, water you carry. Whether your drive matches your restraint. The shape of your internal system.' },
                { step: '05', title: '9 indices reveal the dynamic', desc: 'Attraction, Friction, Stability, Reconnection, Similarity, Balance, Alignment, Charge, Resilience. Each measures something the others can\'t.' },
                { step: '06', title: 'The pattern gets named', desc: '13 relationship archetypes. 8 conflict loops. 4 attachment styles. Chart-aware mechanism descriptions. One honest truth per pair.' },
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
  indices: { attraction: 50, friction: 50, stability: 50, reconnection: 50, similarity: 50, balance: 50, alignment: 50, activation: 50, containment: 50 },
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
    { label: 'Attraction', val: d.indices?.attraction || 0, color: '#E10600', tip: 'How strong the pull is between you' },
    { label: 'Friction', val: d.indices?.friction || 0, color: '#FF5A00', tip: 'How easily you trigger each other' },
    { label: 'Stability', val: d.indices?.stability || 0, color: '#FFD400', tip: 'How grounded the connection feels' },
    { label: 'Reconnection', val: d.indices?.reconnection || 0, color: '#7ED321', tip: 'How well you recover after friction' },
    { label: 'Similarity', val: d.indices?.similarity || 0, color: '#00A651', tip: 'How alike your inner patterns are' },
    { label: 'Balance', val: d.indices?.balance || 0, color: '#00C2D1', tip: 'Whether the dynamic feels equal' },
    { label: 'Alignment', val: d.indices?.alignment || 0, color: '#2E5BFF', tip: 'Do you want the same future?' },
    { label: 'Charge', val: d.indices?.charge || 0, color: '#6A00FF', tip: 'How much energetic charge ignites' },
    { label: 'Resilience', val: d.indices?.resilience || 0, color: '#E10098', tip: 'How much pressure this can hold' },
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
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium border text-[#2D2A26]"
          style={{ backgroundColor: (d.match_color || '#EAE5DD') + '20', borderColor: (d.match_color || '#EAE5DD') + '60' }}>
          <ArchetypeSymbol type={d.match_type} color={d.match_color || '#8C8882'} size={14} />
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

