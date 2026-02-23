/**
 * MatchTypeProfile — Full UI pattern for a match type.
 * Shows: accent halo, tagline, radial meters, feels like, struggles, healthy tips, tone.
 */
import ArchetypeSymbol from './ArchetypeSymbol';
import { useI18n } from '../contexts/I18nContext';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5',
};

function RadialMeter({ label, value, color, size = 72 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - (value || 0) / 100);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#EAE5DD" strokeWidth={4} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round" className="transition-all duration-700" />
      </svg>
      <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</span>
    </div>
  );
}

export default function MatchTypeProfile({ matchInfo, matchName, typeKey }) {
  const { t } = useI18n();
  if (!matchInfo || !matchName) return null;

  // Use typeKey (English) for symbol lookup, matchName (translated) for display
  const symbolKey = typeKey || matchName;

  const accent = matchInfo.accent || ACCENT_MAP[matchInfo.color] || '#EAE5DD';
  const meters = matchInfo.meters || { ease: 50, growth: 50, stability: 50 };

  // Determine tone indicator
  let tone = 'Balanced';
  if (meters.ease >= 70 && meters.stability >= 70) tone = 'Calm';
  else if (meters.growth >= 70 && meters.ease < 50) tone = 'Intense';
  else if (meters.stability < 45) tone = 'Unbalanced';
  else if (meters.ease >= 65) tone = 'Settled';

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl overflow-hidden prism-shadow" data-testid="match-type-profile">
      {/* Header with accent halo */}
      <div className="relative px-6 pt-8 pb-6 text-center" style={{ background: `radial-gradient(ellipse at center top, ${accent}25 0%, transparent 70%)` }}>
        <div className="flex justify-center mb-4">
          <ArchetypeSymbol type={symbolKey} color={accent} size={32} />
        </div>
        <h3 className="text-xl font-medium text-[#2D2A26] mb-1">{matchName}</h3>
        <p className="text-sm text-[#5C5852]">{matchInfo.tagline}</p>
        <p className="text-[10px] text-[#8C8882] mt-1 font-mono uppercase tracking-wider">{t('match_profile.your_dynamic_now')}</p>
      </div>

      {/* Radial Meters */}
      <div className="flex justify-center gap-8 py-5 border-t border-b border-[#EAE5DD] bg-[#F6F3ED]/50">
        <RadialMeter label={t('match_profile.ease')} value={meters.ease} color={accent} />
        <RadialMeter label={t('match_profile.growth')} value={meters.growth} color={accent} />
        <RadialMeter label={t('match_profile.stability')} value={meters.stability} color={accent} />
      </div>

      <div className="p-6 space-y-5">
        {/* What This Feels Like */}
        <div>
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('match_profile.what_this_feels_like')}</p>
          <p className="text-sm text-[#2D2A26] leading-relaxed">{matchInfo.feels_like || matchInfo.description}</p>
        </div>

        {/* When It Struggles */}
        {matchInfo.struggles?.length > 0 && (
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('match_profile.when_struggles')}</p>
            <ul className="space-y-1.5">
              {matchInfo.struggles.map((s, i) => (
                <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#E40303' }} />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* How To Keep It Healthy */}
        {matchInfo.healthy?.length > 0 && (
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('match_profile.how_to_keep_healthy')}</p>
            <ul className="space-y-1.5">
              {matchInfo.healthy.map((h, i) => (
                <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#2D9B2D' }} />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tone Indicator + reflective question */}
        <div className="pt-3 border-t border-[#EAE5DD]">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">{t('match_profile.currently_leaning')}</span>
            <span className="px-3 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: accent + '20', borderColor: accent + '50', color: '#2D2A26' }}>
              {tone}
            </span>
          </div>
          <p className="text-xs text-[#8C8882] italic">{t('match_profile.does_feel_true')}</p>
        </div>

        {/* Talk About — conversation starters */}
        {matchInfo.talk_about?.length > 0 && (
          <div className="pt-3 border-t border-[#EAE5DD]">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{t('match_profile.talk_about')}</p>
            <ul className="space-y-1.5">
              {matchInfo.talk_about.map((item, i) => (
                <li key={i} className="text-sm text-[#5C5852] flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: accent }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
