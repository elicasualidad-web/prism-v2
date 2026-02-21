import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Button } from './ui/button';
import { UserCheck, Clock, Shield, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function ClaimButton({ profileUserId }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    api.getClaimStatus(profileUserId)
      .then(setStatus)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [profileUserId]);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const result = await api.claimProfile(profileUserId);
      toast.success(result.message);
      // Refresh status
      const updated = await api.getClaimStatus(profileUserId);
      setStatus(updated);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setClaiming(false);
    }
  };

  if (loading || !status) return null;

  // Already claimed by current user
  if (status.claimed_by_me) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#BFD8C1]/15 border border-[#BFD8C1]/30 text-xs text-[#2D2A26]" data-testid="claim-owned">
        <Check className="w-3 h-3" strokeWidth={2} /> Your profile
      </div>
    );
  }

  // Already claimed by someone else
  if (status.is_claimed) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4EFE7] border border-[#EAE5DD] text-xs text-[#8C8882]" data-testid="claim-taken">
        <UserCheck className="w-3 h-3" strokeWidth={1.5} /> Claimed
      </div>
    );
  }

  // Pending claim by current user
  if (status.my_claim_status === 'pending') {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6E6A8]/20 border border-[#F6E6A8]/40 text-xs text-[#5C5852]" data-testid="claim-pending">
        <Clock className="w-3 h-3" strokeWidth={1.5} /> Claim pending review
      </div>
    );
  }

  // Claimable
  return (
    <Button
      data-testid="claim-profile-btn"
      variant="outline"
      size="sm"
      onClick={handleClaim}
      disabled={claiming}
      className="border-[#EAE5DD] rounded-lg gap-1.5 text-xs"
    >
      {status.is_celebrity ? (
        <>
          <Shield className="w-3 h-3" strokeWidth={1.5} />
          {claiming ? 'Submitting...' : 'Claim (requires approval)'}
        </>
      ) : (
        <>
          <UserCheck className="w-3 h-3" strokeWidth={1.5} />
          {claiming ? 'Claiming...' : 'This is me — claim profile'}
        </>
      )}
    </Button>
  );
}
