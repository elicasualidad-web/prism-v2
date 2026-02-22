import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Users, ArrowRight, Lock } from 'lucide-react';

const ROLES_MAP = {
  lover: { label: 'Lover', color: '#E40303' },
  family: { label: 'Family', color: '#6B3FA0' },
  friend: { label: 'Friend', color: '#1E7FCB' },
  colleague: { label: 'Colleague', color: '#2D9B2D' },
  friend_of_friend: { label: 'Acquaintance', color: '#8C8882' },
};

const SUB_CIRCLE_COLORS = ['#E40303', '#1E7FCB', '#2D9B2D', '#6B3FA0', '#F5C518', '#D63384', '#FF8C00'];

const API = process.env.REACT_APP_BACKEND_URL;

export default function SharedView() {
  const { shareId } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/shared/${shareId}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="text-center">
        <p className="text-[#5C5852] mb-4">This link is no longer available.</p>
        <Button onClick={() => navigate('/')} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">Go to Prism</Button>
      </div>
    </div>
  );

  const members = data.members || [];
  const subCircles = data.sub_circles || [];

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="shared-view">
      {/* Header */}
      <nav className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/j67l1qzq_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
            <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
          </div>
          <Button onClick={login} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-sm gap-2">
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} /> Join Prism
          </Button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Title */}
        <div className="text-center mb-8 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">Shared Compass</p>
          <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight mb-2">{data.deck_name}</h1>
          <div className="flex items-center justify-center gap-2">
            {data.owner_picture && (
              <img src={data.owner_picture} alt="" className="w-6 h-6 rounded-full border border-[#EAE5DD]" />
            )}
            <p className="text-sm text-[#5C5852]">by {data.owner_name}</p>
          </div>
          <p className="text-xs text-[#8C8882] mt-1">{data.member_count} people</p>
        </div>

        {/* Sub-circle tags */}
        {subCircles.length > 0 && (
          <div className="flex justify-center gap-2 mb-6">
            {subCircles.map((sc, i) => (
              <span key={sc} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium border"
                style={{ borderColor: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] + '40', color: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] }} />
                {sc}
              </span>
            ))}
          </div>
        )}

        {/* Compass wheel (read-only) */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-8">
          <SharedWheel members={members} ownerName={data.owner_name} ownerPicture={data.owner_picture} />
        </div>

        {/* Member list */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-8">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-4">People in this compass</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {members.map((m, i) => {
              const roleInfo = ROLES_MAP[m.role] || ROLES_MAP.friend;
              return (
                <div key={i} className="flex items-center gap-2 p-3 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden ${m.is_ghost ? 'border-2 border-dashed border-[#8C8882] text-[#8C8882]' : 'border border-[#EAE5DD] text-[#8C8882]'}`}
                    style={{ backgroundColor: m.picture ? 'transparent' : '#F4EFE7' }}>
                    {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: roleInfo.color }} />
                      <span className="text-[9px] text-[#8C8882]">{roleInfo.label}</span>
                      {m.sub_circle && <span className="text-[9px] text-[#8C8882]">· {m.sub_circle}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Claim CTA */}
        <div className="bg-[#2D2A26] rounded-2xl p-8 text-center text-[#FAF8F4]" data-testid="claim-cta">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#FAF8F4]/50 mb-3">See yourself in someone's compass?</p>
          <h2 className="text-2xl font-light mb-2">Claim your profile</h2>
          <p className="text-sm text-[#FAF8F4]/70 mb-5 max-w-md mx-auto">
            Prism is consent-first. If you're in this compass, you control what happens next — claim your profile, verify your data, or request deletion.
          </p>
          <Button onClick={login} className="bg-[#FAF8F4] text-[#2D2A26] hover:bg-[#FAF8F4]/90 rounded-lg px-8 py-3 text-sm gap-2">
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} /> Join Prism & Claim
          </Button>
        </div>

        {/* Privacy footer */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-[#8C8882]">
            Prism is consent-first. This compass exists because someone values understanding their relationships better.
            No raw birth data is shared. You control your profile.
          </p>
        </div>
      </main>
    </div>
  );
}

function SharedWheel({ members, ownerName, ownerPicture }) {
  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const rings = [[], [], []];
  members.forEach(m => { rings[Math.min(m.ring ?? 2, 2)].push(m); });
  const ringRadii = [70, 120, 170];

  const allPlaced = rings.flatMap((ring, ri) =>
    ring.map((m, i) => {
      const angle = (i / Math.max(ring.length, 1)) * 2 * Math.PI - Math.PI / 2;
      return { ...m, x: cx + ringRadii[ri] * Math.cos(angle), y: cy + ringRadii[ri] * Math.sin(angle) };
    })
  );

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full">
        <circle cx={cx} cy={cy} r={size / 2 - 8} fill="none" stroke="#EAE5DD" strokeWidth="1.5" />
        {ringRadii.map((r, i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="#EAE5DD" strokeWidth="0.5" strokeDasharray="4,6" />
        ))}
        <circle cx={cx} cy={cy} r={40} fill="#FAF8F4" stroke="#2D2A26" strokeWidth="1.5" />
      </svg>
      {/* Center — owner */}
      <div className="absolute flex flex-col items-center" style={{ left: cx - 16, top: cy - 16 }}>
        <div className="w-8 h-8 rounded-full border-2 border-[#2D2A26] bg-[#F4EFE7] flex items-center justify-center overflow-hidden">
          {ownerPicture ? <img src={ownerPicture} alt="" className="w-full h-full object-cover" />
            : <span className="text-xs font-bold text-[#2D2A26]">{ownerName?.charAt(0) || '?'}</span>}
        </div>
      </div>
      {/* Members */}
      {allPlaced.map((m, i) => {
        const roleInfo = ROLES_MAP[m.role] || ROLES_MAP.friend;
        return (
          <div key={i} className="absolute flex flex-col items-center" style={{ left: m.x - 16, top: m.y - 16 }}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold overflow-hidden ${m.is_ghost ? 'border-2 border-dashed' : 'border-2'}`}
              style={{ borderColor: roleInfo.color, backgroundColor: m.picture ? 'transparent' : '#F4EFE7', color: '#8C8882' }}>
              {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
            </div>
            <span className="text-[7px] font-medium text-[#2D2A26] mt-0.5 max-w-[40px] truncate">{m.display_name?.split(' ')[0]}</span>
          </div>
        );
      })}
    </div>
  );
}
