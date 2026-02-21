import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { LogOut, Save, ShieldOff } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { user, logout } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [primaryMode, setPrimaryMode] = useState('intimacy');
  const [exposureLevel, setExposureLevel] = useState('dynamics');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState([]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || user.name || '');
      setPrimaryMode(user.primary_mode || 'intimacy');
      setExposureLevel(user.exposure_level || 'dynamics');
      setBio(user.bio || '');
    }
    api.getBlockedUsers().then(setBlockedUsers).catch(() => {});
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ display_name: displayName, primary_mode: primaryMode, exposure_level: exposureLevel, bio });
      toast.success('Profile updated');
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleUnblock = async (userId) => {
    try {
      await api.unblockUser(userId);
      setBlockedUsers(prev => prev.filter(u => u.user_id !== userId));
      toast.success('User unblocked');
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="settings-page">
      <Navigation />
      <main className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight mb-8 animate-fade-in">Settings</h1>

        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow space-y-6 animate-fade-in-delay-1">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#EAE5DD]">
                {user?.picture ? (
                  <img src={user.picture} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xl text-[#8C8882]">{user?.name?.charAt(0)}</div>
                )}
              </div>
              <div>
                <p className="font-medium text-[#2D2A26]">{user?.name}</p>
                <p className="text-sm text-[#8C8882]">{user?.email}</p>
              </div>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Display Name</Label>
            <Input data-testid="settings-display-name" value={displayName} onChange={e => setDisplayName(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
          </div>

          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Bio</Label>
            <Textarea data-testid="settings-bio" value={bio} onChange={e => setBio(e.target.value)} placeholder="A brief reflection..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg min-h-[80px]" />
          </div>

          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Primary Discovery Mode</Label>
            <Select value={primaryMode} onValueChange={setPrimaryMode}>
              <SelectTrigger data-testid="settings-mode" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                <SelectItem value="intimacy">Intimacy</SelectItem>
                <SelectItem value="friendship">Friendship</SelectItem>
                <SelectItem value="collaboration">Collaboration</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Exposure Level</Label>
            <Select value={exposureLevel} onValueChange={setExposureLevel}>
              <SelectTrigger data-testid="settings-exposure" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                <SelectItem value="ghost">Ghost — Minimal visibility</SelectItem>
                <SelectItem value="vibe">Vibe — Behavioral tendencies visible</SelectItem>
                <SelectItem value="dynamics">Dynamics — Full derived intelligence</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button data-testid="settings-save-btn" onClick={handleSave} disabled={saving} className="flex-1 bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
              <Save className="w-4 h-4" strokeWidth={1.5} /> {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button data-testid="settings-logout-btn" variant="outline" onClick={logout} className="border-[#EAE5DD] rounded-lg gap-2 text-[#5C5852]">
              <LogOut className="w-4 h-4" strokeWidth={1.5} /> Sign Out
            </Button>
          </div>
        </div>

        {/* Blocked Users */}
        <div className="mt-6 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow" data-testid="blocked-users-section">
          <div className="flex items-center gap-2 mb-4">
            <ShieldOff className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
            <h3 className="text-sm font-medium text-[#2D2A26]">Blocked Users</h3>
          </div>
          {blockedUsers.length === 0 ? (
            <p className="text-sm text-[#8C8882]">No blocked users.</p>
          ) : (
            <div className="space-y-3">
              {blockedUsers.map(u => (
                <div key={u.user_id} className="flex items-center justify-between py-2 border-b border-[#EAE5DD] last:border-0" data-testid={`blocked-user-${u.user_id}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                      {u.picture ? <img src={u.picture} alt="" className="w-full h-full object-cover" /> : u.display_name?.charAt(0)}
                    </div>
                    <span className="text-sm text-[#2D2A26]">{u.display_name}</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleUnblock(u.user_id)} className="text-xs border-[#EAE5DD] rounded-lg" data-testid={`unblock-${u.user_id}`}>
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Privacy Notice */}
        <div className="mt-6 bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-6 text-sm text-[#5C5852]">
          <p className="font-medium text-[#2D2A26] mb-2">Privacy & Data</p>
          <p>Your raw birth data is encrypted at rest (AES-256) and never shared. Only derived behavioral intelligence is visible to others, controlled by your exposure settings.</p>
        </div>
      </main>
    </div>
  );
}
