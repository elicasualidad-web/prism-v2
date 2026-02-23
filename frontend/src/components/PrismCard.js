/**
 * PrismCard v3 — Polarity-first design.
 * Public: flip card — front shows preview, back shows location/interests + connect.
 * Full: polarity + full indices + deeper signals.
 */
import { useState } from 'react';
import ArchetypeSymbol from './ArchetypeSymbol';
import { Lock, UserPlus, MapPin, ArrowLeft, Check } from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import { toast } from 'sonner';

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

export default function PrismCard({ match, matchInfo, onClick, rank }) {
  const isPublic = match.profile_type === 'public';
  const preview = match.preview || {};
  const teaser = match.teaser || {};
  const info = matchInfo || {};
  const accent = isPublic
    ? ACCENT_MAP[preview.match_color] || preview.match_accent || '#EAE5DD'
    : (info.accent || ACCENT_MAP[info.color] || '#EAE5DD');

  // English key for symbol lookup, translated name for display
  const matchTypeKey = isPublic ? preview.match_type : match.match?.primary_match_type;
  const matchType = isPublic ? (preview.match_type_display || preview.match_type) : (preview.match_type_display || match.match?.primary_match_type);
  const tagline = isPublic ? preview.tagline : info.tagline;

  // Elevation for top ranks
  const isTop = rank === 0;
  const elevation = isTop ? 'shadow-lg -translate-y-1' : 'prism-shadow';

  // Public profile card
  if (isPublic) {
    const chemColor = CHEM_COLORS[preview.chemistry_label] || '#8C8882';

    return (
      <div className={`bg-[#FAF8F4] border rounded-2xl p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer ${elevation}`}
        style={{ borderColor: isTop ? accent + '60' : '#EAE5DD' }}
        onClick={onClick} data-testid={`prism-card-${match.user_id}`}>

        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DD]">
              {match.picture ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
            </div>
            <div>
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              <p className="text-[10px] text-[#8C8882]">{match.sun_sign}{match.city ? ` · ${match.city}` : ''}</p>
            </div>
          </div>
          {/* Chemistry badge */}
          <span className="px-2 py-0.5 rounded-full text-[9px] font-medium" style={{ backgroundColor: chemColor + '18', color: chemColor }}>
            {preview.chemistry_label}
          </span>
        </div>

        {/* Match type + archetype symbol */}
        <div className="flex items-center gap-2 mb-2">
          <ArchetypeSymbol type={matchTypeKey} size={18} />
          <span className="text-sm font-medium text-[#2D2A26]">{matchType}</span>
        </div>
        {tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{tagline}"</p>}

        {/* Bio snippet */}
        {match.bio && <p className="text-[10px] text-[#5C5852] mb-2 line-clamp-2">{match.bio}</p>}

        {/* Interests */}
        {match.interests?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {match.interests.slice(0, 4).map((int, i) => (
              <span key={i} className="text-[8px] px-1.5 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852]">{int}</span>
            ))}
            {match.interests.length > 4 && <span className="text-[8px] text-[#8C8882]">+{match.interests.length - 4}</span>}
          </div>
        )}

        {/* Polarity tension — the hero element */}
        <div className="mb-3 py-2 px-3 rounded-lg bg-[#F6F3ED]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[8px] font-mono uppercase text-[#E40303]">Pull</span>
            <span className="text-[8px] font-mono uppercase text-[#2D9B2D]">Ground</span>
          </div>
          <div className="relative h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
            <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-700" style={{ width: `${teaser.attraction || 0}%`, background: 'linear-gradient(90deg, #E40303, #E4030380)' }} />
            <div className="absolute inset-y-0 right-0 rounded-full transition-all duration-700" style={{ width: `${teaser.stability || 0}%`, background: 'linear-gradient(270deg, #2D9B2D, #2D9B2D80)' }} />
          </div>
          <div className="flex justify-between mt-0.5">
            <span className="text-[9px] font-mono text-[#8C8882]">~{teaser.attraction}</span>
            <span className="text-[9px] font-mono text-[#8C8882]">~{teaser.stability}</span>
          </div>
        </div>

        {/* Pillars — compact */}
        {match.pillars && (
          <div className="flex gap-1.5 mb-3">
            {[
              { label: 'Close', val: match.pillars.closeness, color: '#E40303' },
              { label: 'Friend', val: match.pillars.friendship, color: '#1E7FCB' },
              { label: 'Build', val: match.pillars.build, color: '#2D9B2D' },
            ].map(p => (
              <div key={p.label} className="flex-1 text-center py-1 rounded-lg bg-[#F4EFE7]">
                <div className="text-[8px] text-[#8C8882]">{p.label}</div>
                <div className="text-xs font-mono font-medium" style={{ color: p.color }}>{Math.round(p.val)}</div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
          <span className="text-[9px] text-[#8C8882] flex items-center gap-1">
            <Lock className="w-3 h-3" strokeWidth={1.5} />
            Full pattern unlocks when connected
          </span>
          {match.connection_status === 'pending' ? (
            <span className="text-[9px] text-[#FF5A00] font-medium">Pending</span>
          ) : !match.connection_status && (
            <span className="flex items-center gap-1 text-[9px] text-[#2D2A26] font-medium">
              <UserPlus className="w-3 h-3" strokeWidth={1.5} /> Connect
            </span>
          )}
        </div>
      </div>
    );
  }

  // ═══ Full profile card (connected / celebrity) ═══
  const c = match.compatibility || {};

  return (
    <div className={`bg-[#FAF8F4] border rounded-2xl p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer ${elevation}`}
      style={{ borderColor: isTop ? accent + '60' : '#EAE5DD' }}
      onClick={onClick} data-testid={`prism-card-${match.user_id}`}>

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {match.picture ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              {match.is_celebrity && <span className="text-[7px] px-1 py-0.5 rounded bg-[#F4EFE7] text-[#8C8882] font-mono uppercase">public</span>}
            </div>
            <p className="text-[10px] text-[#8C8882]">{match.city || ''}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(match.pillar_score)}</div>
          <div className="text-[7px] font-mono uppercase tracking-wider text-[#8C8882]">pillar</div>
        </div>
      </div>

      {/* Match type */}
      <div className="flex items-center gap-2 mb-2">
        <ArchetypeSymbol type={matchTypeKey} size={18} />
        <span className="text-sm font-medium text-[#2D2A26]">{matchType}</span>
      </div>
      {info.tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{info.tagline}"</p>}

      {/* Bio + interests */}
      {match.bio && <p className="text-[10px] text-[#5C5852] mb-2 line-clamp-2">{match.bio}</p>}
      {match.interests?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {match.interests.slice(0, 4).map((int, i) => (
            <span key={i} className="text-[8px] px-1.5 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852]">{int}</span>
          ))}
          {match.interests.length > 4 && <span className="text-[8px] text-[#8C8882]">+{match.interests.length - 4}</span>}
        </div>
      )}

      {/* Polarity tension — dual gradient bar */}
      <div className="mb-3 py-2 px-3 rounded-lg" style={{ backgroundColor: accent + '10' }}>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[8px] font-mono uppercase text-[#E40303]">Pull {Math.round(c.attraction || 0)}</span>
          <span className="text-[8px] font-mono uppercase text-[#FF8C00]">Friction {Math.round(c.friction || 0)}</span>
          <span className="text-[8px] font-mono uppercase text-[#2D9B2D]">Ground {Math.round(c.stability || 0)}</span>
        </div>
        <div className="flex gap-0.5 h-2">
          <div className="flex-1 bg-[#EAE5DD] rounded-l-full overflow-hidden">
            <div className="h-full rounded-l-full transition-all duration-700" style={{ width: `${c.attraction || 0}%`, background: 'linear-gradient(90deg, #E40303, #E4030360)' }} />
          </div>
          <div className="flex-1 bg-[#EAE5DD] overflow-hidden">
            <div className="h-full transition-all duration-700" style={{ width: `${c.friction || 0}%`, background: 'linear-gradient(90deg, #FF8C00, #FF8C0060)' }} />
          </div>
          <div className="flex-1 bg-[#EAE5DD] rounded-r-full overflow-hidden">
            <div className="h-full rounded-r-full transition-all duration-700" style={{ width: `${c.stability || 0}%`, background: 'linear-gradient(90deg, #2D9B2D, #2D9B2D60)' }} />
          </div>
        </div>
      </div>

      {/* Secondary indices — compact row */}
      <div className="flex gap-1 mb-3">
        {[
          { label: 'Repair', val: c.repair || 0, color: '#00C2D1' },
          { label: 'Similar', val: c.structural_similarity || 0, color: '#6A00FF' },
          { label: 'Balance', val: c.power_imbalance || 0, color: '#00C2D1' },
          { label: 'Align', val: c.alignment || 0, color: '#2E5BFF' },
          { label: 'Charge', val: c.charge || 0, color: '#6A00FF' },
          { label: 'Resil', val: c.resilience || 0, color: '#E10098' },
        ].map(idx => (
          <div key={idx.label} className="flex-1 text-center py-1 rounded-lg bg-[#F6F3ED]">
            <div className="text-[7px] text-[#8C8882]">{idx.label}</div>
            <div className="text-xs font-mono font-medium" style={{ color: idx.color }}>{Math.round(idx.val)}</div>
          </div>
        ))}
      </div>

      {/* Feels like */}
      {info.feels_like && (
        <p className="text-xs text-[#5C5852] mb-2">{info.feels_like}</p>
      )}

      {/* Watch for — single line */}
      {info.struggles?.[0] && (
        <p className="text-[10px] text-[#8C8882] mb-2 flex items-start gap-1">
          <span className="text-[#FF8C00] mt-0.5">!</span> {info.struggles[0]}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
        <div>
          {match.connection_status === 'accepted' && <span className="text-[9px] text-[#7ED321]">Connected</span>}
          {match.connection_status === 'pending' && <span className="text-[9px] text-[#FF5A00]">Pending</span>}
          {!match.connection_status && <span className="text-[9px] text-[#8C8882]">Not connected</span>}
        </div>
        {match.time_accuracy && match.time_accuracy !== 'exact' && (
          <span className="text-[9px] text-[#FF5A00]">{match.time_accuracy === 'unknown' ? 'Limited' : 'Estimated'}</span>
        )}
      </div>
    </div>
  );
}
