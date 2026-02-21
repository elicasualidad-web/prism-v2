import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { Copy, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { Toaster } from '../components/ui/sonner';

const ACCENT_MAP = {
  blush: '#F4B6B6', peach: '#F6C8A8', butter: '#F6E6A8', sage: '#BFD8C1',
  sky: '#B7D3F2', lavender: '#C9C3F5', dusty_rose: '#E2B6D5'
};

const PASTEL_COLORS = ['#F4B6B6', '#F6C8A8', '#F6E6A8', '#BFD8C1', '#B7D3F2', '#C9C3F5', '#E2B6D5'];

export default function Snapshot() {
  const { snapshotId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getSnapshot(snapshotId)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [snapshotId]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied');
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-normal text-[#2D2A26] mb-2">
          Snapshot Not Found
        </h1>
        <p className="text-[#5C5852]">This compatibility snapshot doesn't exist or has been removed.</p>
      </div>
    </div>
  );

  const matchColor = ACCENT_MAP[data.match_info?.color] || '#B7D3F2';
  const idx = data.indices;

  return (
    <div className="min-h-screen bg-[#F6F3ED] py-12 px-4" data-testid="snapshot-page">
      <Toaster position="bottom-right" />

      {/* Header */}
      <div className="max-w-2xl mx-auto text-center mb-8 animate-fade-in">
        <div className="flex justify-center gap-1 mb-6">
          {PASTEL_COLORS.map((c, i) => (
            <div key={i} className="w-6 h-1 rounded-full" style={{ backgroundColor: c, opacity: 0.7 }} />
          ))}
        </div>
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="https://customer-assets.emergentagent.com/job_compatibility-engine/artifacts/ezpdn3r7_nossabossa87_logo_design_for_web_app_PRISM_minimalist_prism_sym_c4e9a91f-175e-4791-b458-380601301b0f.png" alt="Prism" className="h-10 w-10 object-contain" />
          <h1 className="text-xl font-medium text-[#2D2A26] tracking-[0.2em] uppercase font-mono">
            Compatibility Snapshot
          </h1>
        </div>
        <p className="text-sm text-[#8C8882] mt-1">Derived intelligence only — no raw birth data included</p>
      </div>

      {/* Snapshot Card */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-3xl p-8 md:p-10 prism-shadow-lg animate-fade-in-delay-1">
          {/* Names */}
          <div className="flex items-center justify-center gap-6 mb-8">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-2">
                <span className="text-xl text-[#5C5852]">
                  {data.user_a?.display_name?.charAt(0)}
                </span>
              </div>
              <p className="font-medium text-[#2D2A26] text-sm">{data.user_a?.display_name}</p>
              <p className="text-xs text-[#8C8882]">{data.user_a?.sun_sign} Sun</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-[1px] bg-[#EAE5DD]" />
              <span className="text-xs text-[#8C8882] italic">
                &
              </span>
              <div className="w-12 h-[1px] bg-[#EAE5DD]" />
            </div>

            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-2">
                <span className="text-xl text-[#5C5852]">
                  {data.user_b?.display_name?.charAt(0)}
                </span>
              </div>
              <p className="font-medium text-[#2D2A26] text-sm">{data.user_b?.display_name}</p>
              <p className="text-xs text-[#8C8882]">{data.user_b?.sun_sign} Sun</p>
            </div>
          </div>

          {/* Match Type */}
          <div className="text-center mb-8">
            <span
              className="inline-block px-6 py-2.5 rounded-full text-sm font-medium border"
              style={{ backgroundColor: matchColor + '30', borderColor: matchColor, color: '#2D2A26' }}
            >
              {data.match?.primary_match_type}
            </span>
            {data.match?.secondary_match_type && (
              <span className="inline-block ml-2 px-3 py-1.5 rounded-full text-xs border border-[#EAE5DD] text-[#8C8882]">
                {data.match.secondary_match_type}
              </span>
            )}
            <p className="text-sm text-[#5C5852] mt-3 italic">
              "{data.match_info?.tagline}"
            </p>
            <p className="text-xs text-[#8C8882] mt-1">
              {data.match?.confidence_score}% confidence
            </p>
          </div>

          {/* Indices Grid */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Attraction', val: idx.attraction, color: '#F4B6B6' },
              { label: 'Stability', val: idx.stability, color: '#BFD8C1' },
              { label: 'Repair', val: idx.repair, color: '#B7D3F2' },
              { label: 'Similarity', val: idx.structural_similarity, color: '#C9C3F5' },
              { label: 'Friction', val: idx.friction, color: '#F6C8A8' },
              { label: 'Power Gap', val: idx.power_imbalance, color: '#E2B6D5' },
            ].map(i => (
              <div key={i.label} className="text-center p-3 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                <div className="text-2xl font-light text-[#2D2A26]">
                  {Math.round(i.val)}
                </div>
                <div className="h-1.5 rounded-full bg-[#EAE5DD] mt-2 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${i.val}%`, backgroundColor: i.color }} />
                </div>
                <div className="text-[10px] text-[#8C8882] mt-1.5 uppercase tracking-wider font-mono">{i.label}</div>
              </div>
            ))}
          </div>

          {/* Explanations */}
          <div className="space-y-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider font-mono text-[#8C8882] font-medium mb-2">Strengths</p>
              {data.explanations?.reasons?.map((r, i) => (
                <p key={i} className="text-sm text-[#5C5852] flex items-start gap-2 mb-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#BFD8C1' }} />
                  {r}
                </p>
              ))}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-mono text-[#8C8882] font-medium mb-2">Primary Risk</p>
              <p className="text-sm text-[#5C5852] flex items-start gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#F6C8A8' }} />
                {data.explanations?.primary_risk}
              </p>
            </div>
          </div>

          {/* Description */}
          {data.match_info?.description && (
            <div className="bg-[#F4EFE7] rounded-xl p-5 mb-6">
              <p className="text-sm text-[#5C5852] leading-relaxed">{data.match_info.description}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[#EAE5DD]">
            <p className="text-xs text-[#8C8882]">
              Generated {new Date(data.created_at).toLocaleDateString()} · v{data.compatibility_math_version}
            </p>
            <div className="flex gap-2">
              <Button
                data-testid="snapshot-copy-btn"
                variant="outline"
                size="sm"
                onClick={copyLink}
                className="border-[#EAE5DD] rounded-lg gap-1 text-xs"
              >
                <Copy className="w-3 h-3" strokeWidth={1.5} /> Copy Link
              </Button>
              <a
                href="/"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2D2A26] text-[#FAF8F4] text-xs hover:bg-[#2D2A26]/90 transition-colors"
              >
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} /> Try Prism
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
