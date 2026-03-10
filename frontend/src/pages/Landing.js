import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { useTheme } from '../contexts/ThemeContext';
import { api } from '../lib/api';
import ArchetypeDeck from '../components/ArchetypeDeck';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import LensExplorer from '../components/LensExplorer';
import LanguagePicker from '../components/LanguagePicker';

import { ArrowRight, LogIn } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE = process.env.REACT_APP_BACKEND_URL;

// ── Dark palette ──────────────────────────────────────────────────────────────
const D = {
  bg:      '#0E0C09',
  surface: '#1A1714',
  muted:   '#231F1B',
  border:  '#2D2926',
  t1:      '#FAF8F4',
  t2:      '#A8A29C',
  t3:      '#6B6560',
};

export default function Landing() {
  const { login, setUser } = useAuth();
  const { t, tRaw } = useI18n();
  const { toggle } = useTheme();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);

  // Force dark mode on landing page
  useEffect(() => {
    const stored = localStorage.getItem('prism-theme');
    if (stored !== 'dark') {
      localStorage.setItem('prism-theme', 'dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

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
    <div className="min-h-screen" style={{ background: D.bg, color: D.t1 }} data-testid="landing-page">

      {/* ── Nav ── */}
      <nav className="fixed top-0 w-full backdrop-blur-md border-b z-50"
        style={{ background: D.bg + 'e0', borderColor: D.border }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
            <span className="text-sm font-medium tracking-[0.25em] uppercase font-mono" style={{ color: D.t1 }}>Prism</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguagePicker />
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: D.t1, color: D.bg }}
              onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}>
              Create Account
            </button>
            <button data-testid="landing-email-login-toggle"
              onClick={() => setShowLogin(!showLogin)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all"
              style={{ borderColor: D.border, color: D.t2, background: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = D.t1; e.currentTarget.style.color = D.t1; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.color = D.t2; }}>
              <LogIn className="w-4 h-4" strokeWidth={1.5} /> {t('landing.login')}
            </button>
            <span className="text-[9px] font-mono" style={{ color: D.t3 }}>{t('landing.invite_only')}</span>
          </div>
        </div>
      </nav>

      {/* ── Login dropdown ── */}
      {showLogin && (
        <div className="fixed top-[65px] right-6 z-50 w-80 rounded-2xl p-6 border animate-fade-in"
          style={{ background: D.surface, borderColor: D.border, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          <h3 className="text-lg font-medium mb-4" style={{ color: D.t1 }}>{t('landing_ext.login_form.sign_in')}</h3>
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: D.t2 }}>{t('landing_ext.login_form.email')}</label>
              <input data-testid="login-email" type="text" value={email} onChange={e => setEmail(e.target.value)}
                placeholder={t('landing_ext.login_form.email_placeholder')}
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
                style={{ background: D.muted, border: `1px solid ${D.border}`, color: D.t1 }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: D.t2 }}>{t('landing_ext.login_form.password')}</label>
              <input data-testid="login-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder={t('landing_ext.login_form.password_placeholder')}
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
                style={{ background: D.muted, border: `1px solid ${D.border}`, color: D.t1 }} />
            </div>
            <button data-testid="login-submit-btn" type="submit" disabled={loggingIn}
              className="w-full py-2.5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-60"
              style={{ background: D.t1, color: D.bg }}>
              {loggingIn ? t('landing_ext.login_form.signing_in') : t('landing_ext.login_form.sign_in')}
            </button>
          </form>
        </div>
      )}

      {/* ── Hero ── */}
      <section className="pt-28 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <p className="text-xs font-mono uppercase tracking-[0.3em] mb-5" style={{ color: D.t3 }}>{t('landing.tagline')}</p>
              <h1 className="text-3xl md:text-5xl font-light tracking-tight leading-[1.15] mb-5" style={{ color: D.t1 }}>
                {[
                  { key: 'attraction', eng: 'Attraction' }, { key: 'friction', eng: 'Friction' },
                  { key: 'stability', eng: 'Stability' }, { key: 'reconnection', eng: 'Reconnection' },
                  { key: 'similarity', eng: 'Similarity' }, { key: 'balance', eng: 'Balance' },
                  { key: 'alignment', eng: 'Alignment' }, { key: 'charge', eng: 'Charge' },
                  { key: 'resilience', eng: 'Resilience' },
                ].map(idx => {
                  const tipObj = tRaw(`landing_ext.indices.${idx.eng}`) || {};
                  return <HeroWord key={idx.key} word={t(`indices.${idx.key}`, { defaultValue: idx.eng })} tip={tipObj.what || ''} />;
                })}
              </h1>
              <p className="text-sm md:text-base leading-relaxed mb-6" style={{ color: D.t2 }}>
                {t('landing.subtitle')}
              </p>
              <button data-testid="landing-get-started-btn" onClick={login}
                className="flex items-center gap-2 px-8 py-4 rounded-lg text-sm font-medium transition-all"
                style={{ background: D.t1, color: D.bg }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}>
                {t('landing.cta')} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <HeroSnapshot />
          </div>
        </div>
      </section>
      {/* ── What Prism Reads ── */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-[0.3em] mb-2 text-center" style={{ color: D.t3 }}>{t('landing.what_prism_reads')}</p>
          <p className="text-sm mb-8 text-center" style={{ color: D.t2 }}>{t('landing.dimensions')}</p>

          <div className="grid grid-cols-3 md:grid-cols-9 gap-3 mb-8">
            {[
              { name: 'Attraction', color: '#E10600' }, { name: 'Friction', color: '#FF5A00' },
              { name: 'Stability', color: '#FFD400' }, { name: 'Reconnection', color: '#7ED321' },
              { name: 'Similarity', color: '#00A651' }, { name: 'Balance', color: '#00C2D1' },
              { name: 'Alignment', color: '#2E5BFF' }, { name: 'Charge', color: '#6A00FF' },
              { name: 'Resilience', color: '#E10098' },
            ].map(idx => {
              const tip = tRaw(`landing_ext.indices.${idx.name}`) || {};
              return (
                <div key={idx.name} className="group relative rounded-xl p-3 text-center cursor-help border transition-colors"
                  style={{ background: D.surface, borderColor: D.border }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = idx.color + '60'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; }}>
                  <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: idx.color }} />
                  <p className="text-[10px] font-medium" style={{ color: D.t1 }}>{t(`indices.${idx.name.toLowerCase()}`, { defaultValue: idx.name })}</p>
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 rounded-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none text-left"
                    style={{ background: '#111009', border: `1px solid ${D.border}`, boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
                    <p className="text-[10px] font-medium mb-1.5" style={{ color: D.t1 }}>{tip.what || ''}</p>
                    <p className="text-[8px] uppercase tracking-wider mb-1" style={{ color: D.t3 }}>{t('landing_ext.computed_from')}</p>
                    <p className="text-[9px] mb-2" style={{ color: D.t2 }}>{tip.how || ''}</p>
                    <p className="text-[9px] italic" style={{ color: D.t3 }}>{tip.reads || ''}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <LensExplorer />
            <div className="rounded-xl p-5 border" style={{ background: D.surface, borderColor: D.border }}>
              <p className="text-xs font-medium mb-1" style={{ color: D.t1 }}>{t('landing.deeper_pattern')}</p>
              <p className="text-[10px] mb-4" style={{ color: D.t3 }}>{t('landing.deeper_subtitle')}</p>
              <div className="space-y-4">
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider mb-1 text-[#6A00FF]">{t('landing_ext.deeper.how_built')}</p>
                  <p className="text-sm leading-relaxed" style={{ color: D.t2 }}>{t('landing_ext.deeper.built_text')}</p>
                  <p className="text-[9px] mt-1" style={{ color: D.t3 }}>{t('landing_ext.deeper.read_from')}</p>
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider mb-1 text-[#E10098]">{t('landing_ext.deeper.can_hold')}</p>
                  <p className="text-sm leading-relaxed" style={{ color: D.t2 }}>{t('landing_ext.deeper.hold_text')}</p>
                  <p className="text-[9px] mt-1" style={{ color: D.t3 }}>{t('landing_ext.deeper.charge_x')}</p>
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-wider mb-1 text-[#FF5A00]">{t('landing_ext.deeper.the_loop')}</p>
                  <p className="text-sm leading-relaxed" style={{ color: D.t2 }}>{t('landing_ext.deeper.loop_text')}</p>
                  <p className="text-[9px] mt-1" style={{ color: D.t3 }}>{t('landing_ext.deeper.until')}</p>
                </div>
                <div className="pt-3 border-t" style={{ borderColor: D.border }}>
                  <p className="text-[9px] font-mono uppercase tracking-wider mb-1" style={{ color: D.t3 }}>{t('landing_ext.deeper.the_read')}</p>
                  <p className="text-sm italic leading-relaxed" style={{ color: D.t1 }}>{t('landing_ext.deeper.read_text')}</p>
                  <p className="text-[9px] mt-1" style={{ color: D.t3 }}>{t('landing_ext.deeper.not_template')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 13 Dynamics ── */}
      <section className="py-12 px-6" style={{ background: D.muted }} data-testid="archetype-deck">
        <div className="max-w-5xl mx-auto">
          <ArchetypeDeck />
        </div>
      </section>

      {/* ── Pipeline ── */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-mono uppercase tracking-[0.3em] mb-4" style={{ color: D.t3 }}>{t('landing_ext.how_it_works')}</p>
          <p className="text-sm mb-4" style={{ color: D.t1 }}>{t('landing_ext.how_it_works_flow')}</p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => setShowPipeline(!showPipeline)}
              className="text-xs underline underline-offset-4 transition-colors"
              style={{ color: D.t3 }}
              onMouseEnter={e => e.currentTarget.style.color = D.t2}
              onMouseLeave={e => e.currentTarget.style.color = D.t3}
              data-testid="toggle-pipeline">
              {showPipeline ? t('landing_ext.hide_technical') : t('landing_ext.how_computed_short')}
            </button>
            <button onClick={() => navigate('/methodology')}
              className="text-xs font-medium underline underline-offset-4 transition-colors"
              style={{ color: D.t1 }}
              onMouseEnter={e => e.currentTarget.style.color = D.t2}
              onMouseLeave={e => e.currentTarget.style.color = D.t1}
              data-testid="methodology-link">
              {t('landing.how_computed')} →
            </button>
          </div>
          {showPipeline && (
            <div className="grid md:grid-cols-3 gap-4 mt-6 text-left animate-fade-in">
              {[
                { step: '01', title: t('landing.pipeline.step1_title'), desc: t('landing.pipeline.step1_desc') },
                { step: '02', title: t('landing.pipeline.step2_title'), desc: t('landing.pipeline.step2_desc') },
                { step: '03', title: t('landing.pipeline.step3_title'), desc: t('landing.pipeline.step3_desc') },
                { step: '04', title: t('landing.pipeline.step4_title'), desc: t('landing.pipeline.step4_desc') },
                { step: '05', title: t('landing.pipeline.step5_title'), desc: t('landing.pipeline.step5_desc') },
                { step: '06', title: t('landing.pipeline.step6_title'), desc: t('landing.pipeline.step6_desc') },
              ].map((s, i) => (
                <div key={i} className="rounded-xl p-4 border" style={{ background: D.surface, borderColor: D.border }}>
                  <span className="text-[10px] font-mono" style={{ color: D.t3 }}>{s.step}</span>
                  <h4 className="text-sm font-medium mt-1 mb-1" style={{ color: D.t1 }}>{s.title}</h4>
                  <p className="text-xs leading-relaxed" style={{ color: D.t2 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-12 px-6" style={{ background: D.muted }}>
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-xl md:text-2xl font-light mb-3" style={{ color: D.t1 }}>
            {t('landing_ext.cta_title')}
          </h2>
          <p className="text-xs mb-5" style={{ color: D.t2 }}>{t('landing_ext.cta_sub')}</p>
          <button data-testid="landing-cta-btn" onClick={login}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg text-sm font-medium transition-opacity"
            style={{ background: D.t1, color: D.bg }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
            {t('landing_ext.see_dynamic')} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-5 px-6 border-t text-center text-[10px] font-mono uppercase tracking-wider"
        style={{ borderColor: D.border, color: D.t3 }}>
        {t('landing_ext.footer')}
      </footer>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

const STATIC_SNAPSHOT = {
  person_a: { name: 'You', initial: '?', picture: '' },
  person_b: { name: 'Them', initial: '?', picture: '' },
  match_type: null, tagline: null,
  indices: { attraction: 50, friction: 50, stability: 50, reconnection: 50, similarity: 50, balance: 50, alignment: 50, activation: 50, containment: 50 },
  match_color: '#2D2926',
};

function HeroSnapshot() {
  const { t, tRaw } = useI18n();
  const [data, setData] = useState(STATIC_SNAPSHOT);
  const [isStatic, setIsStatic] = useState(true);
  const [fading, setFading] = useState(false);

  const fetchCelebPair = useCallback(async () => {
    try {
      const resp = await fetch(`${API_BASE}/api/celebrity-pair`);
      if (resp.ok) { const pair = await resp.json(); if (pair) return pair; }
    } catch {}
    return null;
  }, []);

  useEffect(() => {
    let timer; let mounted = true;
    const cycle = async () => {
      if (!mounted) return;
      await new Promise(r => { timer = setTimeout(r, 5000); });
      if (!mounted) return;
      setFading(true);
      await new Promise(r => { timer = setTimeout(r, 300); });
      if (!mounted) return;
      const pair = await fetchCelebPair();
      if (pair && mounted) { setData(pair); setIsStatic(false); }
      setFading(false);
      if (!mounted) return;
      cycle();
    };
    cycle();
    return () => { mounted = false; clearTimeout(timer); };
  }, []); // eslint-disable-line

  const d = data;
  if (!d) return null;

  const bars = [
    { key: 'Attraction', val: d.indices?.attraction || 0, color: '#E10600' },
    { key: 'Friction', val: d.indices?.friction || 0, color: '#FF5A00' },
    { key: 'Stability', val: d.indices?.stability || 0, color: '#FFD400' },
    { key: 'Reconnection', val: d.indices?.reconnection || 0, color: '#7ED321' },
    { key: 'Similarity', val: d.indices?.similarity || 0, color: '#00A651' },
    { key: 'Balance', val: d.indices?.balance || 0, color: '#00C2D1' },
    { key: 'Alignment', val: d.indices?.alignment || 0, color: '#2E5BFF' },
    { key: 'Charge', val: d.indices?.charge || 0, color: '#6A00FF' },
    { key: 'Resilience', val: d.indices?.resilience || 0, color: '#E10098' },
  ];

  return (
    <div className={`rounded-2xl p-6 border transition-opacity duration-300 ${fading ? 'opacity-0' : 'opacity-100'}`}
      style={{ background: D.surface, borderColor: D.border, boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
      data-testid="hero-snapshot">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: D.t3 }}>
          {isStatic ? t('landing_ext.snapshot.your_dynamic') : t('landing_ext.snapshot.celebrity')}
        </p>
        {!isStatic && <p className="text-[9px] italic" style={{ color: D.t3 }}>{t('landing_ext.snapshot.illustrative')}</p>}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <PersonBubble name={d.person_a?.name} picture={d.person_a?.picture} initial={d.person_a?.initial} />
          <span className="text-xs" style={{ color: D.t3 }}>+</span>
          <PersonBubble name={d.person_b?.name} picture={d.person_b?.picture} initial={d.person_b?.initial} />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium border"
          style={{ color: D.t1, backgroundColor: (d.match_color || D.border) + '20', borderColor: (d.match_color || D.border) + '60' }}>
          <ArchetypeSymbol type={d.match_type} color={d.match_color || D.t3} size={14} />
          {d.match_type || '—'}
        </span>
      </div>

      {d.tagline && <p className="text-xs italic mb-3" style={{ color: D.t2 }}>"{d.tagline}"</p>}
      {!d.tagline && isStatic && <p className="text-xs mb-3" style={{ color: D.t3 }}>{t('landing_ext.snapshot.sign_in')}</p>}

      <div className="space-y-1.5">
        {bars.map(b => {
          const tipObj = tRaw(`landing_ext.indices.${b.key}`) || {};
          return (
            <div key={b.key} className="flex items-center gap-1.5 group relative">
              <span className="text-[9px] w-16 text-right cursor-help border-b border-dotted border-transparent group-hover:border-current transition-colors"
                style={{ color: D.t3 }}>
                {t(`indices.${b.key.toLowerCase()}`, {defaultValue: b.key})}
              </span>
              <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: D.border }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${b.val}%`, backgroundColor: b.color }} />
              </div>
              <span className="text-[9px] font-mono w-5 text-right" style={{ color: D.t2 }}>{Math.round(b.val)}</span>
              {tipObj?.what && (
                <div className="absolute left-16 -top-8 text-[10px] px-2 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20"
                  style={{ background: '#111009', color: D.t1, border: `1px solid ${D.border}` }}>
                  {tipObj.what}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PersonBubble({ name, picture, initial }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 rounded-xl overflow-hidden border flex items-center justify-center"
        style={{ borderColor: D.border, background: D.muted }}>
        {picture
          ? <img src={picture} alt={name} className="w-full h-full object-cover" />
          : <span className="text-sm font-bold" style={{ color: D.t2 }}>{initial || name?.charAt(0) || '?'}</span>}
      </div>
      <span className="text-xs font-medium max-w-[80px] truncate" style={{ color: D.t1 }}>{name}</span>
    </div>
  );
}

function HeroWord({ word, tip }) {
  return (
    <span className="group relative block cursor-help">
      <span className="border-b border-dotted border-transparent group-hover:border-current transition-colors">{word}</span>
      {tip && (
        <span className="absolute left-0 -top-8 text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20"
          style={{ background: '#111009', color: D.t1, border: `1px solid ${D.border}` }}>
          {tip}
        </span>
      )}
    </span>
  );
}
