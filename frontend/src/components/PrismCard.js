/**
 * PrismCard — the new match card format.
 * Dot meters, feels like, watch for, try this, conversation prompt, vedic lens.
 */
import ArchetypeSymbol from './ArchetypeSymbol';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5',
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
  const c = match.compatibility || {};
  const info = matchInfo || {};
  const accent = info.accent || ACCENT_MAP[info.color] || '#EAE5DD';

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

      {/* 6 Dot Meters */}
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
