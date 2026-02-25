import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { LogOut, Save, ShieldOff, Camera, X, Plus, Globe, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n, LANGUAGES } from '../contexts/I18nContext';
import LocationPicker from '../components/LocationPicker';

export default function Settings() {
  const { user, logout, refreshUser } = useAuth();
  const { lang, setLang, t } = useI18n();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [primaryMode, setPrimaryMode] = useState('intimacy');
  const [exposureLevel, setExposureLevel] = useState('dynamics');
  const [bio, setBio] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthCity, setBirthCity] = useState('');
  const [birthLocation, setBirthLocation] = useState(null); // {city, latitude, longitude, timezone}
  const [showBirthPicker, setShowBirthPicker] = useState(false);
  const [showCurrentCityPicker, setShowCurrentCityPicker] = useState(false);
  const [savingBirth, setSavingBirth] = useState(false);
  const [birthDataLoaded, setBirthDataLoaded] = useState(false);
  const [interests, setInterests] = useState([]);
  const [newInterest, setNewInterest] = useState('');
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const fileRef = useRef(null);

  // Username 14-day throttle
  const usernameChangedAt = user?.username_changed_at;
  const daysUntilUsernameChange = usernameChangedAt ? (() => {
    const lastChange = new Date(usernameChangedAt);
    const daysSince = Math.floor((Date.now() - lastChange.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, 14 - daysSince);
  })() : 0;
  const canChangeUsername = daysUntilUsernameChange === 0;

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || user.name || '');
      setUsername(user.username || '');
      setEmail(user.email || '');
      setPrimaryMode(user.primary_mode || 'intimacy');
      setExposureLevel(user.exposure_level || 'dynamics');
      setBio(user.bio || '');
      setCurrentCity(user.city || '');
      setInterests(user.interests || []);
      setPhotos(user.photos || []);
    }
    // Load birth data — pre-fill all natal fields with existing values
    api.getBirthData().then(bd => {
      if (bd) {
        setBirthDate(bd.birth_date || '');
        setBirthTime(bd.birth_time || '');
        setBirthCity(bd.city || '');
        if (bd.latitude && bd.longitude) {
          setBirthLocation({
            city: bd.city,
            latitude: bd.latitude,
            longitude: bd.longitude,
            timezone: bd.timezone,
          });
        }
      }
      setBirthDataLoaded(true);
    }).catch(() => setBirthDataLoaded(true));
    api.getBlockedUsers().then(setBlockedUsers).catch(() => {});
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        display_name: displayName,
        primary_mode: primaryMode,
        exposure_level: exposureLevel,
        bio,
        interests,
        language: lang,
        city: currentCity,
      };
      // Only include username if changed and allowed
      if (username !== (user?.username || '') && canChangeUsername) {
        payload.username = username || undefined;
      }
      // Only include email if changed
      if (email && email !== user?.email) {
        payload.email = email;
      }
      await api.updateProfile(payload);
      await refreshUser();
      toast.success(t('settings.save') + ' ✓');
    } catch (e) { toast.error(e.message || e.detail || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleSaveBirth = async () => {
    if (!birthDate) { toast.error('Birth date is required'); return; }
    setSavingBirth(true);
    try {
      await api.updateBirthData({
        birth_date: birthDate,
        birth_time: birthTime || '12:00',
        city: birthLocation?.city || birthCity,
        latitude: birthLocation?.latitude,
        longitude: birthLocation?.longitude,
        timezone: birthLocation?.timezone || 'UTC',
      });
      setBirthCity(birthLocation?.city || birthCity);
      toast.success('Birth data updated — chart recomputed');
    } catch (e) { toast.error(e.message || 'Failed to update'); }
    finally { setSavingBirth(false); }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const r = await api.uploadPhoto(reader.result);
        setPhotos(r.photos);
        toast.success('Photo added');
      } catch (e) { toast.error(e.message); }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async (idx) => {
    try {
      const r = await api.removePhoto(idx);
      setPhotos(r.photos);
    } catch (e) { toast.error(e.message); }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await api.updateProfile({ picture: reader.result });
        toast.success('Profile picture updated');
        if (refreshUser) refreshUser();
      } catch (e) { toast.error(e.message); }
    };
    reader.readAsDataURL(file);
  };

  const addInterest = () => {
    const t = newInterest.trim();
    if (t && !interests.includes(t) && interests.length < 20) {
      setInterests([...interests, t]);
      setNewInterest('');
    }
  };

  const handleUnblock = async (userId) => {
    await api.unblockUser(userId);
    setBlockedUsers(prev => prev.filter(u => u.user_id !== userId));
    toast.success('Unblocked');
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="settings-page">
      <Navigation />
      <main className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight mb-8">{t('settings.title')}</h1>

        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow space-y-6">
          {/* Profile picture */}
          <div className="flex items-center gap-5">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#EAE5DD]">
                {user?.picture ? <img src={user.picture} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-2xl text-[#8C8882]">{user?.name?.charAt(0)}</div>}
              </div>
              <label className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-5 h-5 text-white" strokeWidth={1.5} />
                <input type="file" accept="image/*" className="hidden" onChange={handleProfilePicChange} />
              </label>
            </div>
            <div>
              <p className="font-medium text-[#2D2A26]">{user?.name}</p>
              <p className="text-sm text-[#8C8882]">{user?.email}</p>
              <p className="text-[10px] text-[#8C8882] mt-1">Hover picture to change</p>
            </div>
          </div>

          {/* Display name */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.display_name")}</Label>
            <Input value={displayName} onChange={e => setDisplayName(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
          </div>

          {/* Username */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.username")}</Label>
            <div className="flex gap-2 items-center">
              <span className="text-sm text-[#8C8882]">@</span>
              <Input value={username} onChange={async (e) => {
                if (!canChangeUsername) return;
                const v = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                setUsername(v);
                if (v.length >= 3) {
                  const r = await api.checkUsername(v);
                  setUsernameAvailable(r.available || v === user?.username);
                } else { setUsernameAvailable(null); }
              }}
              placeholder="your_username"
              disabled={!canChangeUsername}
              className={`bg-[#F6F3ED] border-[#EAE5DD] rounded-lg flex-1 ${!canChangeUsername ? 'opacity-50 cursor-not-allowed' : ''}`}
              maxLength={20} />
              {usernameAvailable === true && username !== user?.username && <span className="text-xs text-[#7ED321]">Available</span>}
              {usernameAvailable === false && <span className="text-xs text-[#E10600]">Taken</span>}
            </div>
            {!canChangeUsername ? (
              <p className="text-[9px] text-[#FF5A00] mt-1">Username locked — {daysUntilUsernameChange} day{daysUntilUsernameChange !== 1 ? 's' : ''} until next change (once every 14 days)</p>
            ) : (
              <p className="text-[9px] text-[#8C8882] mt-1">3-20 chars. Letters, numbers, underscores. Can change once every 14 days.</p>
            )}
          </div>

          {/* Email */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"
              placeholder="you@email.com"
            />
            <p className="text-[9px] text-[#8C8882] mt-1">Used for login. Changing updates your login credentials.</p>
          </div>

          {/* Bio */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.bio")}</Label>
            <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="A brief reflection..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg min-h-[80px]" />
          </div>

          {/* Current City */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Current City</Label>
            <div className="flex gap-2">
              <Input value={currentCity} onChange={e => setCurrentCity(e.target.value)} placeholder="Where you live now" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg flex-1" />
              <button onClick={() => setShowCurrentCityPicker(true)}
                className="px-3 py-2 rounded-lg border border-[#EAE5DD] text-[#8C8882] hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-colors flex-shrink-0">
                <MapPin className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <p className="text-[9px] text-[#8C8882] mt-1">Shows as "Lives in" on your match profile.</p>
          </div>

          {/* Interests */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.interests")}</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {interests.map((int, i) => (
                <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[#F4EFE7] text-[#2D2A26] border border-[#EAE5DD]">
                  {int}
                  <button onClick={() => setInterests(interests.filter((_, j) => j !== i))} className="text-[#8C8882] hover:text-[#E40303]">
                    <X className="w-3 h-3" strokeWidth={2} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={newInterest} onChange={e => setNewInterest(e.target.value)} placeholder="Add interest..."
                className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm flex-1"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addInterest(); } }} />
              <Button onClick={addInterest} variant="outline" size="sm" className="border-[#EAE5DD] rounded-lg">
                <Plus className="w-4 h-4" strokeWidth={1.5} />
              </Button>
            </div>
          </div>

          {/* Photos */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Photos ({photos.length}/5)</Label>
            <div className="flex gap-3 flex-wrap">
              {photos.map((p, i) => (
                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#EAE5DD] group">
                  <img src={p} alt="" className="w-full h-full object-cover" />
                  <button onClick={() => handleRemovePhoto(i)}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="w-3 h-3 text-white" strokeWidth={2} />
                  </button>
                </div>
              ))}
              {photos.length < 5 && (
                <label className="w-20 h-20 rounded-xl border-2 border-dashed border-[#EAE5DD] flex items-center justify-center cursor-pointer hover:border-[#2D2A26]/30 transition-colors">
                  <Plus className="w-5 h-5 text-[#8C8882]" strokeWidth={1.5} />
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              )}
            </div>
          </div>

          {/* Mode + Exposure */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.discovery_mode")}</Label>
              <Select value={primaryMode} onValueChange={setPrimaryMode}>
                <SelectTrigger className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                  <SelectItem value="intimacy">Intimacy</SelectItem>
                  <SelectItem value="friendship">Friendship</SelectItem>
                  <SelectItem value="collaboration">Collaboration</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t("settings.exposure")}</Label>
              <Select value={exposureLevel} onValueChange={setExposureLevel}>
                <SelectTrigger className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                  <SelectItem value="ghost">Ghost</SelectItem>
                  <SelectItem value="vibe">Vibe</SelectItem>
                  <SelectItem value="dynamics">Dynamics</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Change Password */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Language</Label>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {Object.entries(LANGUAGES).map(([code, info]) => (
                <button key={code} onClick={() => setLang(code)}
                  className={`p-2 rounded-xl border text-center transition-all ${lang === code ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] bg-[#F6F3ED] text-[#2D2A26] hover:border-[#2D2A26]/30'}`}>
                  <p className={`text-xs font-medium ${lang === code ? '' : ''}`}>{info.native}</p>
                  <p className={`text-[8px] ${lang === code ? 'text-[#FAF8F4]/60' : 'text-[#8C8882]'}`}>{info.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Change Password - old */}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">{t('settings.change_password')}</Label>
            <div className="space-y-2">
              <Input type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} placeholder="Current password" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
              <Input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="New password (min 6 chars)" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
              <Input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Confirm new password" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
              <Button onClick={async () => {
                if (newPw.length < 6) { toast.error('Min 6 characters'); return; }
                if (newPw !== confirmPw) { toast.error('Passwords don\'t match'); return; }
                setChangingPw(true);
                try {
                  await api.changePassword(currentPw, newPw);
                  toast.success('Password changed');
                  setCurrentPw(''); setNewPw(''); setConfirmPw('');
                } catch (e) { toast.error(e.message); }
                finally { setChangingPw(false); }
              }} disabled={changingPw || !newPw || newPw !== confirmPw} variant="outline" className="border-[#EAE5DD] rounded-lg text-xs w-full">
                {changingPw ? 'Changing...' : 'Update Password'}
              </Button>
            </div>
          </div>

          {/* Save + Logout */}
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1 bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
              <Save className="w-4 h-4" strokeWidth={1.5} /> {saving ? t('common.loading') : t('settings.save')}
            </Button>
            <Button variant="outline" onClick={logout} className="border-[#EAE5DD] rounded-lg gap-2 text-[#5C5852]">
              <LogOut className="w-4 h-4" strokeWidth={1.5} /> {t('settings.sign_out')}
            </Button>
          </div>
        </div>

        {/* ── Natal Info ── */}
        <div className="mt-6 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow space-y-5">
          <div>
            <h2 className="text-base font-medium text-[#2D2A26] mb-0.5">Natal Information</h2>
            <p className="text-xs text-[#8C8882]">Changes here recompute your chart and behavioral profile.</p>
          </div>

          {!birthDataLoaded ? (
            /* Loading skeleton */
            <div className="space-y-4 animate-pulse">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <div className="h-3 w-24 bg-[#EAE5DD] rounded mb-2" />
                  <div className="h-10 bg-[#EAE5DD] rounded-xl" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Birth Date — pre-filled */}
              <div>
                <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Birth Date</Label>
                <Input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)}
                  className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
              </div>

              {/* Birth Time — pre-filled */}
              <div>
                <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Birth Time</Label>
                <Input type="time" value={birthTime} onChange={e => setBirthTime(e.target.value)}
                  className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
                <p className="text-[9px] text-[#8C8882] mt-1">Precise time improves Rising sign and house accuracy.</p>
              </div>

              {/* Birth Location — shows existing city */}
              <div>
                <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Birth Location</Label>
                <div className="flex gap-2">
                  <div className="flex-1 px-3 py-2 bg-[#F6F3ED] border border-[#EAE5DD] rounded-lg text-sm flex items-center gap-2 min-h-[40px]">
                    <MapPin className="w-3.5 h-3.5 text-[#8C8882] flex-shrink-0" strokeWidth={1.5} />
                    <span className={(birthLocation?.city || birthCity) ? 'text-[#2D2A26]' : 'text-[#8C8882]'}>
                      {birthLocation?.city || birthCity || 'No birth location set'}
                    </span>
                  </div>
                  <button onClick={() => setShowBirthPicker(true)}
                    className="px-4 py-2 rounded-lg border border-[#EAE5DD] text-xs text-[#5C5852] hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-colors flex-shrink-0">
                    Change
                  </button>
                </div>
                <p className="text-[9px] text-[#8C8882] mt-1">Shows as "Born in" on your match profile.</p>
              </div>

              {/* Save birth data */}
              <Button onClick={handleSaveBirth} disabled={savingBirth || !birthDate}
                className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
                <Save className="w-4 h-4" strokeWidth={1.5} />
                {savingBirth ? 'Updating chart…' : 'Save Natal Info'}
              </Button>
            </>
          )}
        </div>

        {/* Blocked users */}
        <div className="mt-6 bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
          <div className="flex items-center gap-2 mb-4">
            <ShieldOff className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
            <h3 className="text-sm font-medium text-[#2D2A26]">{t("settings.blocked_users")}</h3>
          </div>
          {blockedUsers.length === 0 ? <p className="text-sm text-[#8C8882]">{t('settings.no_blocked')}</p> : (
            <div className="space-y-2">
              {blockedUsers.map(u => (
                <div key={u.user_id} className="flex items-center justify-between py-2 border-b border-[#EAE5DD] last:border-0">
                  <span className="text-sm text-[#2D2A26]">{u.display_name}</span>
                  <Button variant="outline" size="sm" onClick={() => handleUnblock(u.user_id)} className="text-xs border-[#EAE5DD] rounded-lg">Unblock</Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Privacy */}
        <div className="mt-6 bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-6 text-sm text-[#5C5852]">
          <p className="font-medium text-[#2D2A26] mb-2">{t("settings.privacy_title")}</p>
          <p>Your raw birth data is encrypted at rest (AES-256) and never shared. Only derived behavioral intelligence is visible to others.</p>
        </div>
      </main>

      {/* Location pickers */}
      {showBirthPicker && (
        <LocationPicker
          value={birthLocation}
          onChange={(loc) => {
            setBirthLocation(loc);
            setBirthCity(loc?.city || '');
            setShowBirthPicker(false);
          }}
          onClose={() => setShowBirthPicker(false)}
        />
      )}
      {showCurrentCityPicker && (
        <LocationPicker
          value={currentCity ? { city: currentCity } : null}
          onChange={(loc) => {
            setCurrentCity(loc?.city || '');
            setShowCurrentCityPicker(false);
          }}
          onClose={() => setShowCurrentCityPicker(false)}
        />
      )}
    </div>
  );
}
