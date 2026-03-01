import { ArrowLeft, Sparkles, Shield, Compass, BrainCircuit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const D = {
  bg: '#0E0C09',
  surface: '#1C1A16',
  border: '#2D2A26',
  t1: '#FAF8F4',
  t2: '#A8A29C',
  t3: '#6B6560',
};

function Pill({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border p-5" style={{ background: D.surface, borderColor: D.border }}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color: '#FFD400' }} />
        <p className="text-sm font-mono uppercase tracking-[0.18em]" style={{ color: D.t1 }}>{title}</p>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: D.t2 }}>{text}</p>
    </div>
  );
}

export default function WhatIsPrism() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: D.bg, color: D.t1 }}>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 mb-8 px-3 py-2 rounded-lg border text-sm"
          style={{ borderColor: D.border, color: D.t2 }}
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <section className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.28em] mb-3" style={{ color: D.t3 }}>What is Prism</p>
          <h1 className="text-3xl md:text-4xl font-light mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Prism maps relationship dynamics with structured astrology mechanics.
          </h1>
          <p className="text-base max-w-3xl leading-relaxed" style={{ color: D.t2 }}>
            Prism is not a generic horoscope feed. It compares two people across core planetary force signatures,
            then translates that into practical relationship insights: attraction, friction, stability, repair,
            alignment, and communication patterns.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-4 mb-10">
          <Pill
            icon={Compass}
            title="How it works"
            text="Prism computes force profiles from birth data, compares structural differences between two systems, and generates directional readings for intimacy, friendship, and collaboration."
          />
          <Pill
            icon={BrainCircuit}
            title="What you get"
            text="You get dynamic match types, interaction signatures, dual-perception analysis, and actionable prompts that help you understand where a connection flows or breaks."
          />
          <Pill
            icon={Shield}
            title="What it is not"
            text="It does not make deterministic life claims. It is a decision-support layer for understanding dynamics — not a replacement for judgment, consent, or communication."
          />
          <Pill
            icon={Sparkles}
            title="Why people use it"
            text="To reduce confusion, spot patterns early, and make cleaner relationship choices with less emotional guesswork."
          />
        </section>

        <section className="rounded-2xl border p-6" style={{ borderColor: D.border, background: 'rgba(250,248,244,0.02)' }}>
          <p className="text-xs font-mono uppercase tracking-[0.24em] mb-2" style={{ color: D.t3 }}>In one line</p>
          <p className="text-lg" style={{ color: D.t1 }}>
            Prism helps you see the mechanics of a connection before you pay the emotional cost of guessing wrong.
          </p>
        </section>
      </div>
    </div>
  );
}
