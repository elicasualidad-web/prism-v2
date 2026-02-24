/**
 * PrismCard v4 — Flip card design.
 * Public (not connected): front = preview, back = location/interests + connect CTA.
 * Full (connected / celebrity): full index bars + deeper signals, click → match detail.
 */
import { useState } from 'react';
import ArchetypeSymbol from './ArchetypeSymbol';
import { Lock, UserPlus, MapPin, ArrowLeft, Check, X } from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import { toast } from 'sonner';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5',
};

const CHEM_COLORS = {
  'High Chemistry': '#2D9B2D',
  'Good Chemistry': '#7ED321',
  'Moderate': '#FFD400',
  'Low': '#8C8882',
};

export default function PrismCard({ match, matchInfo, onClick, rank }) {
  const { t } = useI18n();
  const [flipped, setFlipped] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connStatus, setConnStatus] = useState(match.connection_status);

  const isPublic = match.profile_type === 'public';
  const preview = match.preview || {};
  const teaser = match.teaser || {};
  const info = matchInfo || {};
  const accent = isPublic
    ? ACCENT_MAP[preview.match_color] || preview.match_accent || '#EAE5DD'
    : (info.accent || ACCENT_MAP[info.color] || '#EAE5DD');

  // English key for symbol lookup, translated name for display
  const matchTypeKey = isPublic ? preview.match_type : match.match?.primary_match_type;
  const matchType = isPublic
    ? (preview.match_type_display || preview.match_type)
    : (preview.match_type_display || match.match?.primary_match_type);
  const tagline = isPublic ? preview.tagline : info.tagline;

  const isTop = rank === 0;
  const elevation = isTop ? 'shadow-lg' : 'prism-shadow';

  const handleConnect = async (e) => {
    e.stopPropagation();
    if (connecting || connStatus) return;
    setConnecting(true);
    try {
      await api.sendConnectionRequest(match.user_id, '');
      setConnStatus('pending');
      toast.success('Connection request sent');
    } catch {
      toast.error('Failed to send request');
    } finally {
      setConnecting(false);
    }
  };

  // ══════════════════════════════════════════════
  // PUBLIC CARD — FLIP DESIGN
  // ══════════════════════════════════════════════
  if (isPublic) {
    const chemColor = CHEM_COLORS[preview.chemistry_label] || '#8C8882';
    const borderColor = isTop ? accent + '60' : '#EAE5DD';

    return (
      <div
        className={elevation}
        data-testid={`prism-card-${match.user_id}`}
        style={{ perspective: 900, minHeight: 300 }}
      >
        <div
          className="relative w-full transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: 300,
          }}
        >
          {/* ── FRONT ── */}
          <div
            className="absolute inset-0 bg-[#FAF8F4] border rounded-2xl p-5 cursor-pointer hover:shadow-lg transition-shadow"
            style={{ backfaceVisibility: 'hidden', borderColor }}
            onClick={() => setFlipped(true)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DD]">
                  {match.picture
                    ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
                </div>
                <div>
                  <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
                  <p className="text-[10px] text-[#8C8882]">{match.sun_sign}{match.city ? ` · ${match.city}` : ''}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-medium flex-shrink-0"
                style={{ backgroundColor: chemColor + '18', color: chemColor }}>
                {preview.chemistry_label}
              </span>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <ArchetypeSymbol type={matchTypeKey} size={18} />
              <span className="text-sm font-medium text-[#2D2A26]">{matchType}</span>
            </div>
            {tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{tagline}"</p>}
            {match.bio && <p className="text-[10px] text-[#5C5852] mb-2 line-clamp-2">{match.bio}</p>}

            <div className="mb-3 py-2 px-3 rounded-lg bg-[#F6F3ED]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[8px] font-mono uppercase text-[#E40303]">Pull</span>
                <span className="text-[8px] font-mono uppercase text-[#2D9B2D]">Ground</span>
              </div>
              <div className="relative h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${teaser.attraction || 0}%`, background: 'linear-gradient(90deg,#E40303,#E4030380)' }} />
                <div className="absolute inset-y-0 right-0 rounded-full"
                  style={{ width: `${teaser.stability || 0}%`, background: 'linear-gradient(270deg,#2D9B2D,#2D9B2D80)' }} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#EAE5DD]">
              <span className="text-[9px] text-[#8C8882] flex items-center gap-1">
                <Lock className="w-3 h-3" strokeWidth={1.5} />
                Tap to see more
              </span>
              {connStatus === 'pending'
                ? <span className="text-[9px] text-[#FF5A00] font-medium">Pending</span>
                : !connStatus && (
                  <span className="flex items-center gap-1 text-[9px] text-[#2D2A26] font-medium">
                    <UserPlus className="w-3 h-3" strokeWidth={1.5} /> Connect
                  </span>
                )}
            </div>
          </div>

          {/* ── BACK ── */}
          <div
            className="absolute inset-0 bg-[#FAF8F4] border rounded-2xl p-5 flex flex-col"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderColor }}
          >
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={(e) => { e.stopPropagation(); setFlipped(false); }}
                className="flex items-center gap-1 text-[10px] text-[#8C8882] hover:text-[#2D2A26] transition-colors"
              >
                <ArrowLeft className="w-3 h-3" strokeWidth={1.5} /> Back
              </button>
              <div className="flex items-center gap-1.5">
                <ArchetypeSymbol type={matchTypeKey} size={13} />
                <span className="text-[10px] text-[#5C5852]">{matchType}</span>
              </div>
            </div>

            {/* Person */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#EAE5DD] flex-shrink-0">
                {match.picture
                  ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-lg text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[#2D2A26] text-sm mb-0.5">{match.display_name}</p>
                {match.city && (
                  <p className="text-[10px] text-[#8C8882] flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 flex-shrink-0" strokeWidth={1.5} /> {match.city}
                  </p>
                )}
              </div>
            </div>

            {/* Interests */}
            {match.interests?.length > 0 && (
              <div className="mb-4">
                <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Interests</p>
                <div className="flex flex-wrap gap-1">
                  {match.interests.map((int, i) => (
                    <span key={i} className="text-[9px] px-2 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852]">{int}</span>
                  ))}
                </div>
              </div>
            )}

            {match.bio && (
              <p className="text-[10px] text-[#5C5852] italic mb-3 flex-1 line-clamp-3">"{match.bio}"</p>
            )}

            {/* Connect CTA */}
            <div className="mt-auto">
              <p className="text-[9px] text-[#8C8882] text-center mb-2">
                Connect to unlock the full dynamic
              </p>
              {connStatus === 'accepted' ? (
                <button
                  onClick={(e) => { e.stopPropagation(); onClick?.(); }}
                  className="w-full py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2} /> View Full Dynamic
                </button>
              ) : connStatus === 'pending' ? (
                <div className="space-y-2">
                  <div className="w-full py-2 rounded-xl bg-[#F4EFE7] text-[#FF5A00] text-xs font-medium text-center">
                    Request Pending
                  </div>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        // Find connection by target user
                        const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/connections?status=pending`, { credentials: 'include' });
                        const conns = await res.json();
                        const conn = conns.find(c => c.other_user?.user_id === match.user_id || c.to_user === match.user_id);
                        if (conn) {
                          await api.cancelConnection(conn.connection_id);
                          setConnStatus(null);
                          toast.success('Request cancelled');
                        }
                      } catch { toast.error('Failed to cancel'); }
                    }}
                    className="w-full py-1.5 rounded-xl border border-[#EAE5DD] text-[#E40303] text-xs hover:border-[#E40303] transition-colors flex items-center justify-center gap-1"
                  >
                    <X className="w-3 h-3" strokeWidth={1.5} /> Cancel Request
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="w-full py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <UserPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {connecting ? 'Sending...' : 'Connect'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════
  // FULL CARD (connected / celebrity)
  // ══════════════════════════════════════════════
  const c = match.compatibility || {};

  return (
    <div
      className={`bg-[#FAF8F4] border rounded-2xl p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer ${elevation}`}
      style={{ borderColor: isTop ? accent + '60' : '#EAE5DD' }}
      onClick={onClick}
      data-testid={`prism-card-${match.user_id}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {match.picture
              ? <img src={match.picture} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">{match.display_name?.charAt(0)}</div>}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-[#2D2A26] text-sm">{match.display_name}</p>
              {match.is_celebrity && (
                <span className="text-[7px] px-1 py-0.5 rounded bg-[#F4EFE7] text-[#8C8882] font-mono uppercase">public</span>
              )}
            </div>
            <p className="text-[10px] text-[#8C8882]">{match.city || ''}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(match.pillar_score)}</div>
          <div className="text-[7px] font-mono uppercase tracking-wider text-[#8C8882]">pillar</div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <ArchetypeSymbol type={matchTypeKey} size={18} />
        <span className="text-sm font-medium text-[#2D2A26]">{matchType}</span>
      </div>
      {info.tagline && <p className="text-xs text-[#5C5852] italic mb-3">"{info.tagline}"</p>}

      {match.bio && <p className="text-[10px] text-[#5C5852] mb-2 line-clamp-2">{match.bio}</p>}
      {match.interests?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {match.interests.slice(0, 4).map((int, i) => (
            <span key={i} className="text-[8px] px-1.5 py-0.5 rounded-full bg-[#F4EFE7] text-[#5C5852]">{int}</span>
          ))}
          {match.interests.length > 4 && (
            <span className="text-[8px] text-[#8C8882]">+{match.interests.length - 4}</span>
          )}
        </div>
      )}

      {/* 9 index bars */}
      <div className="space-y-1.5 mb-3">
        {[
          { key: 'attraction', val: c.attraction, color: '#E10600' },
          { key: 'friction', val: c.friction, color: '#FF5A00' },
          { key: 'stability', val: c.stability, color: '#FFD400' },
          { key: 'reconnection', val: c.repair, color: '#7ED321' },
          { key: 'similarity', val: c.structural_similarity, color: '#00A651' },
          { key: 'balance', val: c.power_imbalance, color: '#00C2D1' },
          { key: 'alignment', val: c.alignment, color: '#2E5BFF' },
          { key: 'charge', val: c.charge, color: '#6A00FF' },
          { key: 'resilience', val: c.resilience, color: '#E10098' },
        ].map(idx => (
          <div key={idx.key} className="flex items-center gap-1.5">
            <span className="text-[8px] text-[#8C8882] w-16 text-right capitalize">{t(`indices.${idx.key}`, { defaultValue: idx.key })}</span>
            <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${idx.val || 0}%`, backgroundColor: idx.color }} />
            </div>
            <span className="text-[8px] font-mono text-[#5C5852] w-5 text-right">{Math.round(idx.val || 0)}</span>
          </div>
        ))}
      </div>

      {/* Emotional weather compact */}
      {match.plutchik?.good_state?.top && (
        <div className="pt-2 border-t border-[#EAE5DD]">
          <div className="flex items-center gap-1.5">
            {match.plutchik.good_state.top.slice(0, 3).map(([emo, score]) => (
              <div key={emo} className="flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: { joy: '#FFD400', trust: '#7ED321', fear: '#6A00FF', surprise: '#00C2D1', sadness: '#00C2D1', disgust: '#E10098', anger: '#E10600', anticipation: '#FF5A00' }[emo] || '#8C8882' }} />
                <span className="text-[8px] text-[#8C8882]">{emo}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
