/**
 * PrismCard — Dual-mode match card.
 * Full mode (connected/celebrity): dot meters, feels like, watch for, try this, conversation prompt.
 * Public mode: pillars, chemistry preview, teaser indices, connect CTA.
 */
import ArchetypeSymbol from './ArchetypeSymbol';
import { UserPlus, Lock } from 'lucide-react';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5',
};

const CHEM_COLORS = {
  'High Chemistry': '#2D9B2D',
  'Good Match': '#1E7FCB',
  'Worth Exploring': '#F5C518',
  'Different Worlds': '#8C8882',
};

function DotMeter({ value, color = '#2D2A26' }) {
  const dots = 5;
  const filled = Math.round((value / 100) * dots);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: dots }, (_, i) => (
        <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: i < filled ? color : '#EAE5DD' }} />
      ))}
    </div>
  );
}

export default function PrismCard({ match, matchInfo, onClick }) {
  const isPublic = match.profile_type === 'public';
  const preview = match.preview || {};
  const teaser = match.teaser || {};
  const accent = isPublic
    ? ACCENT_MAP[preview.match_color] || preview.match_accent || '#EAE5DD'
    : (matchInfo?.accent || ACCENT_MAP[matchInfo?.color] || '#EAE5DD');

  // Public profile card
  if (isPublic) {
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 cursor-pointer"
        onClick={onClick} data-testid={`prism-card-${match.user_id}`}>

        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
              {match.picture ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
            </div>
            <div>
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              <p className="text-xs text-[#8C8882]">{match.sun_sign && `${match.sun_sign} Sun`}{match.city && ` · ${match.city}`}</p>
            </div>
          </div>
        </div>

        {/* Chemistry Preview */}
        <div className="mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
            style={{ backgroundColor: accent + '25', borderColor: accent, color: '#2D2A26' }}>
            <ArchetypeSymbol type={preview.match_type} color={accent} size={14} />
            {preview.match_type}
          </span>
          <span className="ml-2 text-xs font-medium" style={{ color: CHEM_COLORS[preview.chemistry_label] || '#8C8882' }}>
            {preview.chemistry_label}
          </span>
        </div>

        {preview.tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{preview.tagline}"</p>}

        {/* Teaser indices (blurred/rounded) */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#8C8882] w-16 text-right">Attraction</span>
            <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${teaser.attraction || 0}%`, backgroundColor: '#E40303' }} />
            </div>
            <span className="text-[9px] font-mono text-[#8C8882] w-4">~{teaser.attraction}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#8C8882] w-16 text-right">Stability</span>
            <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${teaser.stability || 0}%`, backgroundColor: '#2D9B2D' }} />
            </div>
            <span className="text-[9px] font-mono text-[#8C8882] w-4">~{teaser.stability}</span>
          </div>
        </div>

        {/* Pillars */}
        {match.pillars && (
          <div className="flex gap-2 mb-3">
            {[
              { label: 'Close', val: match.pillars.closeness, color: '#E40303' },
              { label: 'Friend', val: match.pillars.friendship, color: '#1E7FCB' },
              { label: 'Build', val: match.pillars.build, color: '#2D9B2D' },
            ].map(p => (
              <div key={p.label} className="flex-1 text-center px-2 py-1.5 rounded-lg bg-[#F4EFE7]">
                <div className="text-[9px] text-[#8C8882]">{p.label}</div>
                <div className="text-xs font-mono font-medium" style={{ color: p.color }}>{Math.round(p.val)}</div>
              </div>
            ))}
          </div>
        )}

        {/* Connect CTA */}
        <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
          <div className="flex items-center gap-1.5 text-[10px] text-[#8C8882]">
            <Lock className="w-3 h-3" strokeWidth={1.5} />
            Connect to unlock full dynamic
          </div>
          {match.connection_status === 'pending' && (
            <span className="text-[9px] text-[#F6C8A8] font-medium">Pending</span>
          )}
          {!match.connection_status && (
            <span className="flex items-center gap-1 text-[10px] text-[#2D2A26] font-medium">
              <UserPlus className="w-3 h-3" strokeWidth={1.5} /> Connect
            </span>
          )}
        </div>
      </div>
    );
  }

  // Full profile card (connected / celebrity)
  const c = match.compatibility || {};
  const info = matchInfo || {};

  const indices = [
    { label: 'Attraction', val: c.attraction || 0, color: '#E40303' },
    { label: 'Friction', val: c.friction || 0, color: '#FF8C00' },
    { label: 'Stability', val: c.stability || 0, color: '#2D9B2D' },
    { label: 'Reconnection', val: c.repair || 0, color: '#1E7FCB' },
    { label: 'Similarity', val: c.structural_similarity || 0, color: '#6B3FA0' },
    { label: 'Balance', val: c.power_imbalance || 0, color: '#D63384' },
    { label: 'Alignment', val: c.alignment || 0, color: '#F5C518' },
  ];

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 cursor-pointer"
      onClick={onClick} data-testid={`prism-card-${match.user_id}`}>

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {match.picture ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              {match.is_celebrity && <span className="text-[7px] px-1 py-0.5 rounded bg-[#F4EFE7] text-[#8C8882] font-mono uppercase">public</span>}
            </div>
            <p className="text-xs text-[#8C8882]">{match.city || ''}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(match.pillar_score)}</div>
          <div className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">pillar</div>
        </div>
      </div>

      {/* Match Type */}
      <div className="mb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
          style={{ backgroundColor: accent + '25', borderColor: accent, color: '#2D2A26' }}>
          <ArchetypeSymbol type={match.match?.primary_match_type} color={accent} size={14} />
          {match.match?.primary_match_type}
        </span>
      </div>

      {/* Tagline */}
      {info.tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{info.tagline}"</p>}

      {/* 7 Dot Meters */}
      <div className="space-y-1.5 mb-3">
        {indices.map(idx => (
          <div key={idx.label} className="flex items-center gap-2">
            <span className="text-[9px] text-[#8C8882] w-16 text-right">{idx.label}</span>
            <DotMeter value={idx.val} color={idx.color} />
            <span className="text-[9px] font-mono text-[#5C5852] w-4">{Math.round(idx.val)}</span>
          </div>
        ))}
      </div>

      {/* Feels like */}
      {info.feels_like && (
        <div className="mb-2">
          <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Feels like</p>
          <p className="text-xs text-[#2D2A26]">{info.feels_like}</p>
        </div>
      )}

      {/* Watch for */}
      {info.struggles?.length > 0 && (
        <div className="mb-2">
          <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Watch for</p>
          {info.struggles.map((s, i) => (
            <p key={i} className="text-[10px] text-[#5C5852]">· {s}</p>
          ))}
        </div>
      )}

      {/* Try this */}
      {info.healthy?.length > 0 && (
        <div className="mb-2">
          <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Try this</p>
          {info.healthy.slice(0, 2).map((h, i) => (
            <p key={i} className="text-[10px] text-[#5C5852]">· {h}</p>
          ))}
        </div>
      )}

      {/* Conversation prompt */}
      {info.talk_about?.[0] && (
        <div className="bg-[#F4EFE7] rounded-lg p-2.5 mb-2">
          <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-0.5">Conversation prompt</p>
          <p className="text-[10px] text-[#2D2A26] italic">"{info.talk_about[0]}"</p>
        </div>
      )}

      {/* Bottom: status */}
      <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
        <div>
          {match.connection_status === 'pending' && <span className="text-[9px] text-[#F6C8A8]">Pending</span>}
          {match.connection_status === 'accepted' && <span className="text-[9px] text-[#BFD8C1]">Connected</span>}
          {!match.connection_status && <span className="text-[9px] text-[#8C8882]">Not connected</span>}
        </div>
        {match.time_accuracy && match.time_accuracy !== 'exact' && (
          <span className="text-[9px] text-[#F6C8A8]">{match.time_accuracy === 'unknown' ? 'Limited' : 'Estimated'}</span>
        )}
      </div>
    </div>
  );
}
