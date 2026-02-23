import { useI18n } from '../contexts/I18nContext';

const EMOTION_COLORS = {
  joy: '#FFD400', trust: '#7ED321', fear: '#6A00FF', surprise: '#00C2D1',
  sadness: '#00C2D1', disgust: '#E10098', anger: '#E10600', anticipation: '#FF5A00',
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
  const { t } = useI18n();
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
      <StateBlock label={t('report.when_works')} state={good_state} />
      <StateBlock label={t('report.under_stress')} state={stress_state} isStress />
      <p className="text-xs text-[#8C8882] italic pt-1">{t('report.weather_note')}</p>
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
    <div className={`rounded-xl p-4 ${isStress ? 'bg-[#E10600]/8 border border-[#E10600]/20' : 'bg-[#7ED321]/10 border border-[#7ED321]/20'}`}>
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
