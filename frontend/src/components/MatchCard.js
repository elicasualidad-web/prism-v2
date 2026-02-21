import { UserPlus, Check, Clock, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5'
};

export default function MatchCard({ match, onClick }) {
  const color = ACCENT_MAP[match.match_color] || '#B7D3F2';
  const timeAcc = match.time_accuracy;
  const connStatus = match.connection_status;

  return (
    <div
      className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 cursor-pointer group"
      onClick={onClick}
      data-testid={`match-card-${match.user_id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {match.picture ? (
              <img src={match.picture} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {match.display_name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
            <p className="text-xs text-[#8C8882]">
              {match.sun_sign}{match.city ? ` · ${match.city}` : ''}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-light text-[#2D2A26]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {Math.round(match.pillar_score)}
          </div>
          <div className="text-xs text-[#8C8882]">score</div>
        </div>
      </div>

      {/* Match Type */}
      <div className="mb-3">
        <span
          className="inline-block px-3 py-1 rounded-full text-xs font-medium border"
          style={{ backgroundColor: color + '25', borderColor: color, color: '#2D2A26' }}
        >
          {match.match?.primary_match_type}
        </span>
        {match.match?.secondary_match_type && (
          <span className="inline-block ml-2 px-2 py-0.5 rounded-full text-xs border border-[#EAE5DD] text-[#8C8882]">
            {match.match.secondary_match_type}
          </span>
        )}
      </div>

      {/* Tagline */}
      {match.match_tagline && (
        <p className="text-xs text-[#5C5852] italic mb-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
          "{match.match_tagline}"
        </p>
      )}

      {/* Mini indices */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'Attract', val: match.compatibility?.attraction, color: '#F4B6B6' },
          { label: 'Stable', val: match.compatibility?.stability, color: '#BFD8C1' },
          { label: 'Repair', val: match.compatibility?.repair, color: '#B7D3F2' },
        ].map(idx => (
          <div key={idx.label} className="text-center">
            <div className="h-1 rounded-full bg-[#EAE5DD] mb-1 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
            </div>
            <span className="text-[10px] text-[#8C8882]">{idx.label}</span>
          </div>
        ))}
      </div>

      {/* Connection status + time accuracy */}
      <div className="flex items-center justify-between">
        <div>
          {connStatus === 'pending' && (
            <div className="flex items-center gap-1 text-xs text-[#F6C8A8]">
              <Clock className="w-3 h-3" strokeWidth={1.5} /> Request pending
            </div>
          )}
          {connStatus === 'accepted' && (
            <div className="flex items-center gap-1 text-xs text-[#BFD8C1]">
              <Check className="w-3 h-3" strokeWidth={1.5} /> Connected
            </div>
          )}
        </div>
        {timeAcc && timeAcc !== 'exact' && (
          <div className="flex items-center gap-1 text-[10px]" style={{ color: timeAcc === 'unknown' ? '#F4B6B6' : '#F6C8A8' }}>
            {timeAcc === 'unknown' ? <AlertTriangle className="w-3 h-3" strokeWidth={1.5} /> : <Clock className="w-3 h-3" strokeWidth={1.5} />}
            {timeAcc === 'unknown' ? 'Unknown time' : 'Estimated time'}
          </div>
        )}
      </div>
    </div>
  );
}
