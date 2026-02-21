import { UserPlus, Check, Clock, AlertTriangle, Ban } from 'lucide-react';

const ACCENT_MAP = {
  blush: '#E40303', peach: '#FF8C00', butter: '#F6E6A8', sage: '#2D9B2D',
  sky: '#1E7FCB', lavender: '#6B3FA0', dusty_rose: '#D63384'
};

const EMO_COLORS = {
  joy: '#F6E6A8', trust: '#2D9B2D', fear: '#6B3FA0', surprise: '#1E7FCB',
  sadness: '#1E7FCB', disgust: '#D63384', anger: '#E40303', anticipation: '#FF8C00',
};

const EMO_LABELS = {
  joy: 'Joy', trust: 'Trust', fear: 'Fear', surprise: 'Surprise',
  sadness: 'Sadness', disgust: 'Disgust', anger: 'Anger', anticipation: 'Anticipation',
};

export default function MatchCard({ match, onClick }) {
  const color = ACCENT_MAP[match.match_color] || '#1E7FCB';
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
          { label: 'Attraction', val: c.attraction, color: '#E40303', tip: 'How strong the pull is' },
          { label: 'Friction', val: c.friction, color: '#FF8C00', tip: 'How easily you trigger each other' },
          { label: 'Stability', val: c.stability, color: '#2D9B2D', tip: 'How grounded the connection feels' },
          { label: 'Reconnect', val: c.repair, color: '#1E7FCB', tip: 'How well you recover' },
          { label: 'Similarity', val: c.structural_similarity, color: '#6B3FA0', tip: 'How alike your patterns are' },
          { label: 'Balance', val: c.power_imbalance, color: '#D63384', tip: 'Whether the dynamic feels equal' },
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
          <span className="text-[10px] flex items-center gap-1" style={{ color: timeAcc === 'unknown' ? '#E40303' : '#FF8C00' }}>
            {timeAcc === 'unknown' ? <Ban className="w-3 h-3" strokeWidth={1.5} /> : <Clock className="w-3 h-3" strokeWidth={1.5} />}
            {timeAcc === 'unknown' ? 'Limited' : 'Estimated'}
          </span>
        )}
      </div>
    </div>
  );
}
