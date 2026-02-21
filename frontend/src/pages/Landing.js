import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowRight, Sparkles, Shield, Compass, LogIn } from 'lucide-react';
import { toast } from 'sonner';

const PASTEL_COLORS = ['#F4B6B6', '#F6C8A8', '#F6E6A8', '#BFD8C1', '#B7D3F2', '#C9C3F5', '#E2B6D5'];

export default function Landing() {
  const { login, setUser } = useAuth();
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
      if (user.onboarded) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/onboarding', { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="landing-page">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD] z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-light tracking-tight" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Prism
          </h1>
          <div className="flex items-center gap-3">
            <Button
              data-testid="landing-email-login-toggle"
              variant="outline"
              onClick={() => setShowLogin(!showLogin)}
              className="border-[#EAE5DD] rounded-lg px-4 gap-2"
            >
              <LogIn className="w-4 h-4" strokeWidth={1.5} /> Log In
            </Button>
            <Button
              data-testid="landing-login-btn"
              onClick={login}
              className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-6"
            >
              Sign In with Google
            </Button>
          </div>
        </div>
      </nav>

      {/* Email Login Panel */}
      {showLogin && (
        <div className="fixed top-[65px] right-6 z-50 w-80 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow-lg animate-fade-in">
          <h3 className="text-lg font-normal text-[#2D2A26] mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Sign In
          </h3>
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <div>
              <Label className="text-xs font-medium text-[#5C5852] mb-1 block">Email</Label>
              <Input
                data-testid="login-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ali@prism.local"
                className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-[#5C5852] mb-1 block">Password</Label>
              <Input
                data-testid="login-password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm"
              />
            </div>
            <Button
              data-testid="login-submit-btn"
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg text-sm"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      )}

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          {/* Soft spectrum line */}
          <div className="flex justify-center gap-1 mb-10">
            {PASTEL_COLORS.map((c, i) => (
              <div key={i} className="w-8 h-1 rounded-full" style={{ backgroundColor: c, opacity: 0.7 }} />
            ))}
          </div>

          <h1
            className="text-5xl md:text-7xl font-light tracking-tight leading-[1.1] text-[#2D2A26] mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Understand connections<br />
            <span className="font-normal italic">before</span> they begin
          </h1>
          <p className="text-lg md:text-xl text-[#5C5852] max-w-2xl mx-auto leading-relaxed mb-10">
            Prism is a behavioral intelligence platform that reveals how relationships actually function
            — through deterministic computation, not guesswork.
          </p>
          <Button
            data-testid="landing-get-started-btn"
            onClick={login}
            size="lg"
            className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-6 text-base gap-2"
          >
            Begin Your Profile <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Sparkles className="w-5 h-5" strokeWidth={1.5} />,
              color: '#C9C3F5',
              title: 'PersonCards',
              desc: 'Your behavioral profile — decision style, emotional rhythm, stress reactions — derived from planetary force computation.'
            },
            {
              icon: <Compass className="w-5 h-5" strokeWidth={1.5} />,
              color: '#B7D3F2',
              title: 'Pair Dynamics',
              desc: 'See where it flows, where friction appears, and how to handle it. Not good/bad — just how the connection behaves.'
            },
            {
              icon: <Shield className="w-5 h-5" strokeWidth={1.5} />,
              color: '#BFD8C1',
              title: 'Privacy-First',
              desc: 'Raw birth data stays private. You share derived intelligence only — structured insights, never sensitive inputs.'
            }
          ].map((f, i) => (
            <div
              key={i}
              className={`bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 animate-fade-in-delay-${i + 1}`}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: f.color + '40' }}>
                <span style={{ color: '#2D2A26' }}>{f.icon}</span>
              </div>
              <h3 className="text-xl font-medium text-[#2D2A26] mb-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {f.title}
              </h3>
              <p className="text-[#5C5852] leading-relaxed text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Match Types Preview */}
      <section className="py-20 px-6 bg-[#F4EFE7]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-normal text-[#2D2A26] mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            13 Relational Archetypes
          </h2>
          <p className="text-[#5C5852] mb-12 max-w-xl mx-auto">
            Every connection maps to a canonical type — deterministic, explainable, and structurally grounded.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Anchor & Flame', 'Mirror', 'Builder Pair', 'Catalyst', 'Soft Landing',
              'Power Dynamic', 'Explorer Pair', 'Repair-Oriented', 'Parallel Paths',
              'Vision & Executor', 'Tension Pair', 'Growth Contract', 'Fragile Harmony'
            ].map((name, i) => (
              <span
                key={name}
                className="px-4 py-2 rounded-full text-sm border border-[#EAE5DD] bg-[#FAF8F4] text-[#2D2A26]"
                style={{ borderColor: PASTEL_COLORS[i % PASTEL_COLORS.length] + '80' }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-normal text-[#2D2A26] mb-12 text-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            How Prism Works
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Birth Data', desc: 'Enter your birth details privately.' },
              { step: '02', title: 'Force Profile', desc: 'Engine computes your planetary forces.' },
              { step: '03', title: 'Discover', desc: 'Browse compatibility-ranked matches.' },
              { step: '04', title: 'Connect', desc: 'Understand dynamics before investing time.' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-full border border-[#EAE5DD] flex items-center justify-center mx-auto mb-4 text-sm text-[#8C8882]" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {s.step}
                </div>
                <h4 className="text-lg font-medium text-[#2D2A26] mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {s.title}
                </h4>
                <p className="text-sm text-[#5C5852]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-[#F4EFE7]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-normal text-[#2D2A26] mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Optimize for alignment,<br />not engagement.
          </h2>
          <p className="text-[#5C5852] mb-8">
            Begin understanding your relational mechanics today.
          </p>
          <Button
            data-testid="landing-cta-btn"
            onClick={login}
            size="lg"
            className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg px-8 py-6 text-base gap-2"
          >
            Get Started <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-[#EAE5DD] text-center text-sm text-[#8C8882]">
        Prism — Behavioral Intelligence for Human Connections
      </footer>
    </div>
  );
}
