const EMOTION_COLORS = {
  joy: '#F6E6A8', trust: '#BFD8C1', fear: '#C9C3F5', surprise: '#B7D3F2',
  sadness: '#B7D3F2', disgust: '#E2B6D5', anger: '#F4B6B6', anticipation: '#F6C8A8',
};

const EMOTION_LABELS = {
  joy: 'Joy', trust: 'Trust', fear: 'Fear', surprise: 'Surprise',
  sadness: 'Sadness', disgust: 'Disgust', anger: 'Anger', anticipation: 'Anticipation',
};

const DYAD_HUMAN = {
  love: 'Love', submission: 'Submission', awe: 'Awe', disapproval: 'Disapproval',
  remorse: 'Remorse', contempt: 'Contempt', aggressiveness: 'Aggressiveness', optimism: 'Optimism',
};

export default function EmotionalWeather({ plutchik, compact = false }) {
  if (!plutchik) return null;

  const { good_state, stress_state } = plutchik;

  if (compact) {
    // Compact version for match cards
    const topGood = good_state?.top || [];
    return (
      <div className="flex items-center gap-2" data-testid="emotional-weather-compact">
        {topGood.map(([emo, score]) => (
          <div key={emo} className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: EMOTION_COLORS[emo] }} />
            <span className="text-[10px] text-[#5C5852]">{EMOTION_LABELS[emo]} {Math.round(score)}</span>
          </div>
        ))}
      </div>
    );
  }

  // Full version for report/detail
  return (
    <div className="space-y-4" data-testid="emotional-weather-full">
      <StateBlock label="When things feel good" state={good_state} />
      <StateBlock label="When things get tense" state={stress_state} isStress />
      <p className="text-xs text-[#8C8882] italic pt-1">When the weather shifts, that's often the moment to check in. Not to fix — just to notice.</p>
    </div>
  );
}

function StateBlock({ label, state, isStress = false }) {
  if (!state) return null;

  const vector = state.vector || {};
  const top = state.top || [];
  const dyads = state.dyads || [];
  const emotions = ['joy', 'trust', 'anticipation', 'fear', 'anger', 'sadness', 'surprise', 'disgust'];

  return (
    <div className={`rounded-xl p-4 ${isStress ? 'bg-[#F4B6B6]/8 border border-[#F4B6B6]/20' : 'bg-[#BFD8C1]/10 border border-[#BFD8C1]/20'}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</p>
        {/* Top emotions summary */}
        <div className="flex items-center gap-2">
          {top.map(([emo, score]) => (
            <span key={emo} className="text-xs font-medium text-[#2D2A26]">
              {EMOTION_LABELS[emo]} <span className="font-mono text-[#8C8882]">{Math.round(score)}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Emotion bars */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 mb-3">
        {emotions.map(emo => {
          const val = vector[emo] || 0;
          return (
            <div key={emo} className="flex items-center gap-1.5">
              <span className="text-[9px] text-[#8C8882] w-14 text-right truncate">{EMOTION_LABELS[emo]}</span>
              <div className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${val}%`, backgroundColor: EMOTION_COLORS[emo] }} />
              </div>
              <span className="text-[9px] font-mono text-[#8C8882] w-5">{Math.round(val)}</span>
            </div>
          );
        })}
      </div>

      {/* Dyads */}
      {dyads.length > 0 && (
        <div className="flex items-center gap-2 pt-2 border-t border-[#EAE5DD]">
          <span className="text-[9px] text-[#8C8882]">Blends:</span>
          {dyads.map(([name, score]) => (
            <span key={name} className="text-xs text-[#2D2A26] font-medium">
              {DYAD_HUMAN[name] || name} <span className="font-mono text-[#8C8882]">{Math.round(score)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export { EMOTION_COLORS, EMOTION_LABELS };
