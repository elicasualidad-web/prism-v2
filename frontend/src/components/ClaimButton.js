import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { UserCheck, Shield, Check, Link, Copy } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ClaimButton({ profileUserId }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/profiles/${profileUserId}/claim-status`)
      .then(r => r.json())
      .then(setStatus)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [profileUserId]);

  const copyClaimLink = async () => {
    const url = `${window.location.origin}/claim/${profileUserId}`;
    await navigator.clipboard.writeText(url);
    toast.success('Claim link copied — share it with this person');
  };

  if (loading || !status) return null;

  if (status.is_claimed) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7ED321]/15 border border-[#7ED321]/30 text-xs text-[#2D2A26]" data-testid="claim-owned">
        <Check className="w-3 h-3" strokeWidth={2} /> Claimed
      </div>
    );
  }

  return (
    <Button
      data-testid="share-claim-link-btn"
      variant="outline"
      size="sm"
      onClick={copyClaimLink}
      className="border-[#EAE5DD] rounded-lg gap-1.5 text-xs"
    >
      {status.is_celebrity ? (
        <><Shield className="w-3 h-3" strokeWidth={1.5} /> Share claim link</>
      ) : (
        <><Link className="w-3 h-3" strokeWidth={1.5} /> Share claim link</>
      )}
    </Button>
  );
}
