import { UserPlus, Check, Clock, AlertTriangle, Ban } from 'lucide-react';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5'
};

const EMO_COLORS = {
  joy: '#F6E6A8', trust: '#BFD8C1', fear: '#C9C3F5', surprise: '#B7D3F2',
  sadness: '#B7D3F2', disgust: '#E2B6D5', anger: '#F4B6B6', anticipation: '#F6C8A8',
};

const EMO_LABELS = {
  joy: 'Joy', trust: 'Trust', fear: 'Fear', surprise: 'Surprise',
  sadness: 'Sadness', disgust: 'Disgust', anger: 'Anger', anticipation: 'Anticipation',
};

export default function MatchCard({ match, onClick }) {
  const color = ACCENT_MAP[match.match_color] || '#B7D3F2';
  const connStatus = match.connection_status;
  const timeAcc = match.time_accuracy;
  const c = match.compatibility || {};

  return (
    <div
      className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 cursor-pointer"
      onClick={onClick}
      data-testid={`match-card-${match.user_id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {match.picture ? (
              <img src={match.picture} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">
                {match.display_name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              {match.is_celebrity && <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#F4EFE7] text-[#8C8882] font-mono uppercase">public</span>}
            </div>
            <p className="text-xs text-[#8C8882]">{match.city || ''}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(match.pillar_score)}</div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">pillar</div>
        </div>
      </div>

      {/* Match Type — primary only, prominent */}
      <div className="mb-3">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: color + '25', borderColor: color, color: '#2D2A26' }}>
          {match.match?.primary_match_type}
        </span>
      </div>

      {/* Tagline — varied per type */}
      {match.match_tagline && (
        <p className="text-xs text-[#5C5852] italic mb-3">"{match.match_tagline}"</p>
      )}

      {/* 6 index bars — all indices visible */}
      <div className="space-y-1 mb-3">
        {[
          { label: 'Attraction', val: c.attraction, color: '#F4B6B6', tip: 'How strong the pull is' },
          { label: 'Friction', val: c.friction, color: '#F6C8A8', tip: 'How easily you trigger each other' },
          { label: 'Stability', val: c.stability, color: '#BFD8C1', tip: 'How grounded the connection feels' },
          { label: 'Reconnect', val: c.repair, color: '#B7D3F2', tip: 'How well you recover' },
          { label: 'Similarity', val: c.structural_similarity, color: '#C9C3F5', tip: 'How alike your patterns are' },
          { label: 'Balance', val: c.power_imbalance, color: '#E2B6D5', tip: 'Whether the dynamic feels equal' },
        ].map(idx => (
          <div key={idx.label} className="flex items-center gap-1.5 group relative">
            <span className="text-[9px] text-[#8C8882] w-16 text-right truncate cursor-help">{idx.label}</span>
            <div className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
            </div>
            <span className="text-[9px] font-mono text-[#5C5852] w-5 text-right">{Math.round(idx.val || 0)}</span>
            <div className="absolute left-16 -top-6 bg-[#2D2A26] text-[#FAF8F4] text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
              {idx.tip}
            </div>
          </div>
        ))}
      </div>

      {/* Emotional Weather — compact dots */}
      {match.emotional_weather?.good_top && (
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[9px] font-mono text-[#8C8882]">Feels like</span>
          {match.emotional_weather.good_top.map(([emo, score]) => (
            <div key={emo} className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: EMO_COLORS[emo] || '#EAE5DD' }} />
              <span className="text-[10px] text-[#5C5852]">{EMO_LABELS[emo]} <span className="font-mono text-[#8C8882]">{Math.round(score)}</span></span>
            </div>
          ))}
          {match.emotional_weather.good_dyads?.[0] && (
            <span className="text-[9px] text-[#8C8882] italic">
              = {match.emotional_weather.good_dyads[0][0]}
            </span>
          )}
        </div>
      )}

      {/* Bottom: status + time accuracy */}
      <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
        <div>
          {connStatus === 'pending' && (
            <span className="text-[10px] text-[#F6C8A8] flex items-center gap-1">
              <Clock className="w-3 h-3" strokeWidth={1.5} /> Pending
            </span>
          )}
          {connStatus === 'accepted' && (
            <span className="text-[10px] text-[#BFD8C1] flex items-center gap-1">
              <Check className="w-3 h-3" strokeWidth={1.5} /> Connected
            </span>
          )}
          {!connStatus && <span className="text-[10px] text-[#8C8882]">Not connected</span>}
        </div>
        {timeAcc && timeAcc !== 'exact' && (
          <span className="text-[10px] flex items-center gap-1" style={{ color: timeAcc === 'unknown' ? '#F4B6B6' : '#F6C8A8' }}>
            {timeAcc === 'unknown' ? <Ban className="w-3 h-3" strokeWidth={1.5} /> : <Clock className="w-3 h-3" strokeWidth={1.5} />}
            {timeAcc === 'unknown' ? 'Limited' : 'Estimated'}
          </span>
        )}
      </div>
    </div>
  );
}
