import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import { useTheme } from '../contexts/ThemeContext';
import Navigation from '../components/Navigation';
import PrismCard from '../components/PrismCard';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { SkeletonCard, SkeletonText } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { handleError } from '../lib/errorHandler';
import { Compass, ChevronDown, ChevronUp, Brain, Heart, Link2, Zap, Moon, Target, Users, Briefcase, Activity, AlertTriangle, Star, Plus, Minus, Pencil, Check, X, Lock, Wrench, MapPin, Calendar, Clock, Camera, ImagePlus } from 'lucide-react';

// ─── Dark-mode theme helper ───────────────────────────────────────────────────
const T = (dark) => ({
  bg:      dark ? '#111009' : '#F6F3ED',
  bgCard:  dark ? '#1C1A16' : '#FAF8F4',
  bgInput: dark ? '#0F0D0A' : '#F6F3ED',
  bd:      dark ? '#2D2A26' : '#EAE5DD',
  t1:      dark ? '#FAF8F4' : '#2D2A26',
  t2:      dark ? '#A8A29C' : '#5C5852',
  t3:      dark ? '#6B6560' : '#8C8882',
});

const MODE_PHOTO_RULES = {
  closeness:  { label: 'Portrait only',             allowed: ['Self portrait', 'Self full body', 'Lifestyle self'], blocked: ['Group shots', 'Objects only', 'Memes'] },
  friendship: { label: 'People + moments + things', allowed: ['With friends', 'Group moments', 'Hobbies + pets'], blocked: [] },
  build:      { label: 'Work + proof + tools',      allowed: ['Work setup', 'Projects + tools', 'Portfolio shots'], blocked: [] },
};

const MODE_INTERESTS = {
  closeness: {
    label: 'Intimacy & Connection',
    suggestions: ['slow-burn', 'direct', 'physical touch', 'words of affirmation', 'acts of service', 'quality time', 'deep presence', 'playful', 'romantic', 'sensual', 'intellectual bond', 'spiritual connection', 'consistency', 'spontaneity', 'emotional depth', 'vulnerability'],
  },
  friendship: {
    label: 'Interests & Vibe',
    suggestions: ['travel', 'food & dining', 'music', 'hiking', 'art', 'gaming', 'reading', 'movies', 'cooking', 'photography', 'fitness', 'concerts', 'one-on-one', 'group hangs', 'spontaneous plans', 'coffee dates', 'deep convos', 'humor', 'sports', 'nature', 'nightlife', 'creativity'],
  },
  build: {
    label: 'Skills & Focus',
    suggestions: ['product', 'design', 'engineering', 'marketing', 'writing', 'strategy', 'operations', 'research', 'async-first', 'visual thinker', 'analytical', 'systems', 'creative direction', 'tech', 'startup', 'impact-driven', 'data', 'brand', 'growth', 'finance', 'consulting'],
  },
};

async function compressPhoto(file) {
  return new Promise((resolve) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxW = 800;
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.80));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

// ─── Mode config ──────────────────────────────────────────────────────────────
const MODE_CONFIG = {
  closeness:  { label: 'Intimacy',   emoji: '❤️', color: '#E40303', icon: Heart,   desc: 'How you bond intimately' },
  friendship: { label: 'Friendship', emoji: '🤝', color: '#1E7FCB', icon: Users,   desc: 'How you show up as a friend' },
  build:      { label: 'Collab',     emoji: '🛠', color: '#2D9B2D', icon: Wrench,  desc: 'How you work and create' },
};

const MODE_FIELD_CONFIG = {
  closeness: [
    { key: 'description',    label: 'How you bond',        type: 'textarea', placeholder: 'Describe how intimacy works for you…' },
    { key: 'attachment_note',label: 'Attachment note',     type: 'text',     placeholder: 'e.g. Secure when respected' },
    { key: 'intimacy_pace',  label: 'Intimacy pace',       type: 'select',   options: ['slow', 'medium', 'fast', 'depends'] },
    { key: 'emotional_needs',label: 'Emotional needs',     type: 'text',     placeholder: 'e.g. Consistency and presence' },
    { key: 'visibility',     label: 'Who can see this',    type: 'select',   options: ['private', 'matched', 'connected'] },
  ],
  friendship: [
    { key: 'description',      label: 'As a friend',       type: 'textarea', placeholder: 'Describe your friendship style…' },
    { key: 'social_battery',   label: 'Social battery',    type: 'select',   options: ['low', 'medium', 'high'] },
    { key: 'hang_frequency',   label: 'Hang frequency',    type: 'select',   options: ['daily', 'weekly', 'monthly', 'as needed'] },
    { key: 'texting_rhythm',   label: 'Texting rhythm',    type: 'text',     placeholder: 'e.g. Slow replies, but always meaningful' },
    { key: 'humor_tone',       label: 'Humor tone',        type: 'text',     placeholder: 'e.g. Dry, absurd, sarcastic' },
    { key: 'group_preference', label: 'Group preference',  type: 'select',   options: ['1:1', 'small groups', 'mixed', 'all good'] },
  ],
  build: [
    { key: 'description',          label: 'How you work',       type: 'textarea', placeholder: 'Describe your collaboration style…' },
    { key: 'leadership_style',     label: 'Leadership style',   type: 'select',   options: ['leading', 'supporting', 'peer', 'depends on context'] },
    { key: 'structure_preference', label: 'Structure need',     type: 'select',   options: ['highly structured', 'flexible', 'mixed'] },
    { key: 'collaboration_type',   label: 'Collaboration type', type: 'text',     placeholder: 'e.g. Deep focus then async review' },
    { key: 'decision_speed',       label: 'Decision speed',     type: 'select',   options: ['fast', 'deliberate', 'depends on stakes'] },
    { key: 'feedback_style',       label: 'Feedback style',     type: 'text',     placeholder: 'e.g. Direct but warm' },
  ],
};

// ─── Profile Mode Card ────────────────────────────────────────────────────────
function ProfileModeCard({ profile, user, domLabel, domPlanet, chartLagna, onActiveModeChange }) {
  const { dark } = useTheme();
  const th = T(dark);
  const [tab, setTab] = useState('friendship');
  const [modesData, setModesData] = useState(null);
  const [birthDisplay, setBirthDisplay] = useState({});
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [activating, setActivating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState(profile?.bio || '');
  const [localActiveMode, setLocalActiveMode] = useState(user?.active_mode || 'friendship');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef(null);

  useEffect(() => {
    api.getProfileModes().then(d => {
      setModesData(d);
      setBirthDisplay(d.birth_display || {});
      setBio(d.bio || profile?.bio || '');
      setLocalActiveMode(d.active_mode || 'friendship');
      setTab(d.active_mode || 'friendship');
    }).catch(() => {});
  }, []);

  const startEdit = (modeType) => {
    const m = modesData?.modes?.[modeType] || {};
    setEditForm({ ...m });
    setEditing(modeType);
  };

  const handleAddPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressPhoto(file);
      const currentPhotos = editForm.photos || m.photos || [];
      if (currentPhotos.length >= 3) { toast.error('Max 3 photos per mode'); return; }
      setEditForm(prev => ({ ...prev, photos: [...currentPhotos, dataUrl] }));
    } catch { toast.error('Failed to process image'); }
    finally { setUploadingPhoto(false); e.target.value = ''; }
  };

  const handleRemovePhoto = (idx) => {
    const currentPhotos = editForm.photos || m.photos || [];
    setEditForm(prev => ({ ...prev, photos: currentPhotos.filter((_, i) => i !== idx) }));
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await api.updateProfileMode(editing, editForm);
      setModesData(prev => ({
        ...prev,
        modes: { ...prev.modes, [editing]: { ...prev.modes[editing], ...editForm } },
      }));
      setEditing(null);
    } catch { } finally { setSaving(false); }
  };

  const activateMode = async (modeType) => {
    setActivating(true);
    try {
      await api.setActiveMode(modeType);
      setLocalActiveMode(modeType);
      onActiveModeChange?.(modeType);
    } catch { } finally { setActivating(false); }
  };

  const saveBio = async () => {
    try { await api.updateProfile({ bio }); } catch { }
    setEditingBio(false);
  };

  const m = modesData?.modes?.[tab] || {};
  const cfg = MODE_CONFIG[tab];
  const isActive = localActiveMode === tab;
  const isUnlocked = true;
  const fields = MODE_FIELD_CONFIG[tab] || [];
  const filledFields = fields.filter(f => m[f.key]);
  const photoRules = MODE_PHOTO_RULES[tab] || MODE_PHOTO_RULES.friendship;
  const modePhotos = m.photos || [];

  const looksEncrypted = (v) => {
    if (typeof v !== 'string') return false;
    const t = v.trim();
    return /^gAAAAA[A-Za-z0-9_\-+/=]+$/.test(t);
  };

  const formatDate = (d) => {
    if (!d || looksEncrypted(d) || String(d).toLowerCase().includes('invalid')) return null;
    try {
      const dt = new Date(d + 'T12:00:00');
      return Number.isNaN(dt.getTime()) ? null : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch { return null; }
  };

  const safeBirthTime = (!birthDisplay.time || looksEncrypted(birthDisplay.time) || String(birthDisplay.time).toLowerCase().includes('invalid')) ? '' : String(birthDisplay.time);
  const safeBirthCity = (() => {
    const city = birthDisplay.city || profile?.city;
    if (!city || looksEncrypted(city) || String(city).toLowerCase().includes('invalid')) return '';
    return String(city);
  })();

  return (
    <div className="rounded-2xl overflow-hidden border" style={{ background: th.bgCard, borderColor: th.bd }}>
      {/* ── Identity row ── */}
      <div className="p-4 border-b" style={{ borderColor: th.bd }}>
        <div className="flex items-start gap-2.5">
          {/* Avatar */}
          <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 border" style={{ borderColor: th.bd, background: th.t1 + '15' }}>
            {profile?.picture || user?.picture
              ? <img src={profile?.picture || user?.picture} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-xl font-semibold" style={{ color: th.t1 }}>
                  {(profile?.display_name || user?.display_name || 'U').charAt(0)}
                </div>}
          </div>

          {/* Name + identity */}
          <div className="flex-1 min-w-0">
            <p className="text-lg font-light mb-0.5" style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>
              {profile?.display_name || user?.display_name}
            </p>
            {(domLabel || chartLagna) && (
              <p className="text-xs font-mono mb-2" style={{ color: th.t3 }}>
                {[domLabel, chartLagna && `${chartLagna} Rising`].filter(Boolean).join(' · ')}
              </p>
            )}
            {/* Birth info row */}
            <div className="flex flex-wrap gap-3">
              {birthDisplay.date && (
                <span className="flex items-center gap-1 text-xs font-mono" style={{ color: th.t3 }}>
                  <Calendar className="w-2.5 h-2.5" strokeWidth={1.5} />
                  {formatDate(birthDisplay.date)}
                </span>
              )}
              {safeBirthTime && (
                <span className="flex items-center gap-1 text-xs font-mono" style={{ color: th.t3 }}>
                  <Clock className="w-2.5 h-2.5" strokeWidth={1.5} />
                  {safeBirthTime}
                </span>
              )}
              {safeBirthCity && (
                <span className="flex items-center gap-1 text-xs font-mono" style={{ color: th.t3 }}>
                  <MapPin className="w-2.5 h-2.5" strokeWidth={1.5} />
                  {safeBirthCity}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-2">
          {editingBio ? (
            <div className="flex gap-2">
              <textarea value={bio} onChange={e => setBio(e.target.value)} rows={2} autoFocus
                className="flex-1 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none"
                style={{ background: th.bgInput, border: `1px solid ${th.bd}`, color: th.t1 }} />
              <div className="flex flex-col gap-1">
                <button onClick={saveBio} className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-90"
                  style={{ background: th.t1, color: th.bgCard }}>
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                </button>
                <button onClick={() => setEditingBio(false)} className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors"
                  style={{ borderColor: th.bd, color: th.t3 }}>
                  <X className="w-3 h-3" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setEditingBio(true)} className="w-full text-left group flex items-start gap-2">
              <p className="text-sm leading-relaxed flex-1" style={{ color: bio ? th.t2 : th.t3, fontStyle: bio ? 'normal' : 'italic' }}>
                {bio || 'Add a bio…'}
              </p>
              <Pencil className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: th.t3 }} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* ── Mode tabs ── */}
      <div className="flex border-b" style={{ borderColor: th.bd }}>
        {Object.entries(MODE_CONFIG).map(([mode, c]) => {
          const modeData = modesData?.modes?.[mode] || {};
          const locked = modeData.is_unlocked === false;
          const isAct = localActiveMode === mode;
          return (
            <button key={mode} onClick={() => setTab(mode)}
              className="flex-1 flex flex-col items-center gap-0.5 py-2.5 px-2 text-center transition-all relative focus:outline-none border-b-2"
              style={{
                borderBottomColor: tab === mode ? c.color : 'transparent',
                background: tab !== mode ? 'transparent' : undefined,
              }}
              onMouseEnter={e => { if (tab !== mode) e.currentTarget.style.background = th.bg; }}
              onMouseLeave={e => { if (tab !== mode) e.currentTarget.style.background = 'transparent'; }}>
              <span className="text-base">{c.emoji}</span>
              <span className="text-xs font-mono" style={{ color: tab === mode ? c.color : th.t3 }}>
                {c.label}
              </span>
              {isAct && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Mode content ── */}
      <div className="p-5">
        {!isUnlocked ? (
          /* Locked state */
          <div className="text-center py-6">
            <div className="w-10 h-10 rounded-full border-dashed border flex items-center justify-center mx-auto mb-3" style={{ borderColor: th.bd }}>
              <Lock className="w-4 h-4" strokeWidth={1.5} style={{ color: th.t3 }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: th.t1 }}>
              {tab === 'closeness' ? 'Closeness unlocks with your first connection' : 'Build unlocks when your profile is complete'}
            </p>
            <p className="text-xs" style={{ color: th.t3 }}>
              {tab === 'closeness' ? 'Accept a connection request to unlock this mode.' : 'Add bio, birth time, and location to unlock.'}
            </p>
          </div>
        ) : editing === tab ? (
          /* Edit form */
          <div className="space-y-3 animate-fade-in">
            {fields.map(f => (
              <div key={f.key}>
                <label className="text-xs font-mono uppercase tracking-wider block mb-1" style={{ color: th.t3 }}>{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea value={editForm[f.key] || ''} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} rows={3}
                    className="w-full rounded-xl px-3 py-2 text-sm resize-none focus:outline-none"
                    style={{ background: th.bgInput, border: `1px solid ${th.bd}`, color: th.t1 }} />
                ) : f.type === 'select' ? (
                  <div className="flex flex-wrap gap-2">
                    {f.options.map(o => (
                      <button key={o} type="button" onClick={() => setEditForm(p => ({ ...p, [f.key]: o }))}
                        className="px-3 py-1 rounded-full text-xs font-mono transition-all border"
                        style={editForm[f.key] === o
                          ? { borderColor: th.t1, background: th.t1, color: th.bgCard }
                          : { borderColor: th.bd, color: th.t2, background: 'transparent' }}>
                        {o}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input type="text" value={editForm[f.key] || ''} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none"
                    style={{ background: th.bgInput, border: `1px solid ${th.bd}`, color: th.t1 }} />
                )}
              </div>
            ))}

            {/* Contextual interests chip picker */}
            {(() => {
              const interestCfg = MODE_INTERESTS[tab];
              const selected = editForm.interests || m.interests || [];
              const toggle = (tag) => {
                const cur = editForm.interests || m.interests || [];
                setEditForm(p => ({ ...p, interests: cur.includes(tag) ? cur.filter(x => x !== tag) : [...cur, tag] }));
              };
              return (
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider block mb-2" style={{ color: th.t3 }}>
                    {interestCfg.label}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {interestCfg.suggestions.map(tag => (
                      <button key={tag} type="button" onClick={() => toggle(tag)}
                        className="px-2.5 py-1 rounded-full text-xs font-medium transition-all border"
                        style={selected.includes(tag)
                          ? { backgroundColor: cfg.color, color: '#FAF8F4', borderColor: cfg.color }
                          : { backgroundColor: 'transparent', borderColor: th.bd, color: th.t2 }}>
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Photo upload section */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider" style={{ color: th.t3 }}>
                  Photos · {photoRules.label}
                </label>
                <span className="text-xs" style={{ color: th.t3 }}>{(editForm.photos || m.photos || []).length}/3</span>
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                {photoRules.allowed.map(a => <span key={a} className="text-xs text-[#2D9B2D] bg-[#2D9B2D]/8 px-1.5 py-0.5 rounded">✓ {a}</span>)}
                {photoRules.blocked.map(b => <span key={b} className="text-xs text-[#E40303]/60 bg-[#E40303]/5 px-1.5 py-0.5 rounded">✕ {b}</span>)}
              </div>
              <div className="flex gap-2">
                {(editForm.photos || m.photos || []).map((photo, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden group">
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => handleRemovePhoto(i)}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <X className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
                {(editForm.photos || m.photos || []).length < 3 && (
                  <button onClick={() => photoInputRef.current?.click()} disabled={uploadingPhoto}
                    className="w-16 h-16 rounded-xl border-2 border-dashed flex items-center justify-center transition-colors flex-shrink-0"
                    style={{ borderColor: th.bd, color: th.t3 }}>
                    {uploadingPhoto ? <div className="w-3 h-3 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: th.t1 }} /> : <Camera className="w-4 h-4" strokeWidth={1.5} />}
                  </button>
                )}
                <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handleAddPhoto} />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={saveEdit} disabled={saving}
                className="flex-1 py-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-60"
                style={{ background: th.t1, color: th.bgCard }}>
                {saving ? 'Saving…' : `Save ${cfg.label} profile`}
              </button>
              <button onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border text-xs transition-colors"
                style={{ borderColor: th.bd, color: th.t2 }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          /* View mode */
          <div className="animate-fade-in">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider mb-1" style={{ color: cfg.color }}>{cfg.label} Profile</p>
                <p className="text-xs" style={{ color: th.t3 }}>{cfg.desc}</p>
              </div>
              {isActive && (
                <span className="text-xs font-mono px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: cfg.color + '15', color: cfg.color }}>ACTIVE</span>
              )}
            </div>

            {m.description ? (
              <p className="text-sm leading-relaxed mb-3" style={{ color: th.t1 }}>{m.description}</p>
            ) : (
              <p className="text-sm italic mb-3" style={{ color: th.t3 }}>No {cfg.label.toLowerCase()} description yet.</p>
            )}

            {modePhotos.length > 0 && <PhotoLightbox photos={modePhotos} />}

            {filledFields.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {filledFields.filter(f => f.key !== 'description' && f.key !== 'visibility').map(f => (
                  <span key={f.key} className="text-xs font-mono px-2.5 py-1 rounded-full border"
                    style={{ borderColor: th.bd, color: th.t2 }}>
                    {f.label}: <span style={{ color: cfg.color }}>{m[f.key]}</span>
                  </span>
                ))}
              </div>
            )}

            {(m.interests || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(m.interests || []).map(tag => (
                  <span key={tag} className="text-xs px-2.5 py-1 rounded-full border font-medium"
                    style={{ borderColor: cfg.color + '40', backgroundColor: cfg.color + '0A', color: th.t1 }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-1 border-t" style={{ borderColor: th.bd }}>
              {!isActive && (
                <button onClick={() => activateMode(tab)} disabled={activating}
                  className="flex-1 py-2 rounded-xl text-xs font-medium transition-all border disabled:opacity-60"
                  style={{ borderColor: cfg.color + '50', color: cfg.color, backgroundColor: cfg.color + '08' }}>
                  {activating ? '…' : `Activate ${cfg.label}`}
                </button>
              )}
              <button onClick={() => startEdit(tab)}
                className={`${isActive ? 'flex-1' : ''} flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs transition-colors`}
                style={{ borderColor: th.bd, color: th.t2 }}>
                <Pencil className="w-3 h-3" strokeWidth={1.5} /> Edit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Photo Lightbox ───────────────────────────────────────────────────────────
function PhotoLightbox({ photos = [] }) {
  const [open, setOpen] = useState(null);
  if (!photos.length) return null;
  return (
    <>
      <div className="flex gap-2 mb-3 flex-wrap">
        {photos.map((photo, i) => (
          <button key={i} onClick={() => setOpen(photo)} className="focus:outline-none group">
            <img src={photo} alt="" className="w-14 h-14 rounded-xl object-cover border border-[#EAE5DD] group-hover:scale-105 transition-transform shadow-sm" />
          </button>
        ))}
      </div>
      {open && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm"
          onClick={() => setOpen(null)}>
          <img src={open} alt="" className="rounded-2xl shadow-2xl object-contain max-h-[85vh] max-w-[85vw]"
            onClick={e => e.stopPropagation()} />
          <button onClick={() => setOpen(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 text-xl">
            ×
          </button>
        </div>
      )}
    </>
  );
}

// ── Tile config: color + icon per section ────────────────────────────────────
const TILE_CONFIG = {
  cognitive:      { color: '#6A00FF', icon: Brain,         label: 'Cognitive Style' },
  emotional:      { color: '#E10098', icon: Heart,         label: 'Emotional Structure' },
  attachment:     { color: '#F59E0B', icon: Link2,         label: 'Attachment Profile' },
  conflict:       { color: '#FF5A00', icon: Zap,           label: 'Conflict Pattern' },
  shadow:         { color: '#2D2A26', icon: Moon,          label: 'Shadow Mechanics' },
  power:          { color: '#E40303', icon: Target,        label: 'Power & Identity' },
  relationship:   { color: '#1E7FCB', icon: Users,         label: 'Relational Pattern' },
  business:       { color: '#FFD400', icon: Briefcase,     label: 'How You Contribute' },
  nervous_system: { color: '#00C2D1', icon: Activity,      label: 'Activation Profile' },
  core_fear:      { color: '#9333EA', icon: AlertTriangle, label: 'Core Fear' },
  core_strength:  { color: '#2D9B2D', icon: Star,          label: 'Core Strength' },
};

// ── Extract the primary signal + traits for a tile ───────────────────────────
function extractTileSignal(section) {
  const signal = section.headline || section.primary || section.style || section.strength || '';
  const mainTraits = (
    section.patterns || section.bonds_through || section.capacity ||
    section.best_as || section.attracted_to || section.under_stress ||
    section.tied_to || section.fears || []
  ).slice(0, 3);
  const counterTraits = (
    section.detaches_when || section.dislikes || section.repelled_by ||
    section.escalates_when || section.when_hurt || []
  ).slice(0, 2);
  const note = section.growth_edge || section.does_not || section.pattern ||
    section.default_response?.[0] || section.note || '';
  return { signal, mainTraits, counterTraits, note };
}

// ── Profile Mosaic component ─────────────────────────────────────────────────
function ProfileMosaic({ sections }) {
  const { dark } = useTheme();
  const th = T(dark);
  const [expanded, setExpanded] = useState(null);
  const toggle = (id) => setExpanded(prev => prev === id ? null : id);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {sections.map((section, idx) => {
        const cfg = TILE_CONFIG[section.id] || { color: '#2D2A26', icon: Brain, label: section.title };
        const Icon = cfg.icon;
        const { signal, mainTraits, counterTraits, note } = extractTileSignal(section);
        const isExp = expanded === section.id;
        const isShadow = section.id === 'shadow';
        const tileBg = isShadow ? (dark ? '#2A1A0F' : '#2D2A26') : th.bgCard;
        const tileBorder = isShadow ? 'none' : `1px solid ${th.bd}`;
        const textPrimary = isShadow ? '#FAF8F4' : th.t1;
        const textMuted = isShadow ? 'rgba(250,248,244,0.40)' : th.t3;
        const borderFaint = isShadow ? 'rgba(250,248,244,0.10)' : th.bd;

        return (
          <div key={section.id}
            className={`rounded-2xl transition-all duration-300 overflow-hidden ${isExp ? 'lg:col-span-1' : ''}`}
            style={{ background: tileBg, border: tileBorder }}>

            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: cfg.color + '30' }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.25em]" style={{ color: cfg.color }}>
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <p className="text-xs font-mono" style={{ color: textMuted }}>{cfg.label}</p>
                  </div>
                </div>
                <button onClick={() => toggle(section.id)}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-colors flex-shrink-0 focus:outline-none"
                  style={{ backgroundColor: cfg.color + '15', color: cfg.color }}>
                  {isExp ? <Minus className="w-2.5 h-2.5" strokeWidth={2.5} /> : <Plus className="w-2.5 h-2.5" strokeWidth={2.5} />}
                </button>
              </div>

              {signal && (
                <p className="text-base font-medium leading-snug mb-4"
                  style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
                  {signal.length > 80 ? signal.slice(0, 80) + '…' : signal}
                </p>
              )}

              {mainTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {mainTraits.map((t, i) => (
                    <span key={i} className="text-xs font-mono px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: cfg.color + '12', color: cfg.color }}>
                      {t.length > 32 ? t.slice(0, 32) + '…' : t}
                    </span>
                  ))}
                </div>
              )}

              {counterTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {counterTraits.map((t, i) => (
                    <span key={i} className="text-xs font-mono px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: th.bd, color: th.t2 }}>
                      {t.length > 32 ? t.slice(0, 32) + '…' : t}
                    </span>
                  ))}
                </div>
              )}

              {!isExp && note && (
                <p className="text-xs italic mt-3 leading-relaxed border-t pt-2"
                  style={{ color: textMuted, borderColor: borderFaint }}>
                  {note.length > 80 ? note.slice(0, 80) + '…' : note}
                </p>
              )}
            </div>

            {/* Expanded detail */}
            {isExp && (
              <div className="px-5 pb-5 pt-2 border-t animate-fade-in" style={{ borderColor: borderFaint }}>
                <ExpandedTileContent section={section} isShadow={isShadow} color={cfg.color} dark={dark} th={th} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Expanded tile content ─────────────────────────────────────────────────────
function ExpandedTileContent({ section, isShadow, color, dark, th }) {
  const textPrimary = isShadow ? 'rgba(250,248,244,0.80)' : th.t1;
  const textSecondary = isShadow ? 'rgba(250,248,244,0.50)' : th.t2;
  const labelColor = isShadow ? color + 'CC' : color;

  const SubLabel = ({ children }) => (
    <p className="text-xs font-mono uppercase tracking-[0.25em] mt-4 mb-1.5" style={{ color: labelColor }}>{children}</p>
  );
  const Item = ({ text }) => (
    <p className="text-sm mb-1 leading-relaxed" style={{ color: textSecondary }}>· {text}</p>
  );

  const listFields = [
    ['patterns', 'Patterns'], ['prefers', 'Prefers'], ['dislikes', 'Dislikes'],
    ['bonds_through', 'Bonds through'], ['detaches_when', 'Detaches when'],
    ['escalates_when', 'Escalates when'], ['default_response', 'Default response'],
    ['tied_to', 'Tied to'], ['attracted_to', 'Drawn to'], ['repelled_by', 'Repelled by'],
    ['best_as', 'Excels as'], ['struggles_when', 'Struggles when'],
    ['calm_requires', 'Calm requires'], ['capacity', 'Capacity'],
    ['when_hurt', 'When hurt'], ['fears', 'Fears'],
    ['under_stress', 'Under stress'],
  ];

  return (
    <div className="space-y-0.5">
      {section.headline && !['cognitive','attachment'].includes(section.id) && (
        <p className="text-sm leading-relaxed mb-3 italic" style={{ color: textSecondary }}>{section.headline}</p>
      )}
      {section.strength && section.id === 'core_strength' && (
        <p className="text-sm font-light leading-relaxed mb-3"
          style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>{section.strength}</p>
      )}
      {section.detail && <p className="text-sm leading-relaxed mb-3" style={{ color: textSecondary }}>{section.detail}</p>}
      {listFields.map(([field, label]) => section[field]?.length > 0 && (
        <div key={field}>
          <SubLabel>{label}</SubLabel>
          {section[field].map((x, i) => <Item key={i} text={x} />)}
        </div>
      ))}
      {section.note && <p className="text-xs italic mt-3" style={{ color: textSecondary }}>{section.note}</p>}
      {section.pattern && <p className="text-xs italic mt-3" style={{ color: textSecondary }}>{section.pattern}</p>}
      {section.does_not && <p className="text-sm mt-2" style={{ color: textSecondary }}>Does not {section.does_not}.</p>}
      {section.would_rather && <p className="text-sm mt-2" style={{ color: textSecondary }}>Would rather {section.would_rather}.</p>}
      {section.risk && <p className="text-xs italic mt-2" style={{ color: textSecondary }}>{section.risk}</p>}
      {section.growth_edge && (
        <div className="border-l-2 pl-3 mt-3" style={{ borderColor: isShadow ? 'rgba(250,248,244,0.20)' : th.bd }}>
          <SubLabel>Growth edge</SubLabel>
          <p className="text-sm" style={{ color: textPrimary }}>{section.growth_edge}</p>
        </div>
      )}
      {section.threat && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[['Threat', section.threat], ['Chaos', section.chaos], ['Pressure', section.pressure]].map(([l, v]) => (
            <div key={l} className="rounded-lg p-2" style={{ background: isShadow ? 'rgba(250,248,244,0.05)' : th.bg }}>
              <p className="text-xs font-mono uppercase" style={{ color: labelColor }}>{l}</p>
              <p className="text-xs mt-0.5" style={{ color: textSecondary }}>{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ── Planet system ────────────────────────────────────────────────────────────
const PLANET_COLORS = {
  Sun: '#E40303', Moon: '#FF8C00', Mars: '#FF5A00',
  Mercury: '#FFD400', Jupiter: '#2D9B2D', Venus: '#1E7FCB',
  Saturn: '#6B3FA0', Rahu: '#D63384', Ketu: '#E40303',
};
const PLANET_LABELS = {
  Sun: 'Direction & Authority', Moon: 'Emotional Processing',
  Mars: 'Activation & Desire', Mercury: 'Articulation & Analysis',
  Jupiter: 'Expansion & Meaning', Venus: 'Bonding & Attraction',
  Saturn: 'Structure & Discipline', Rahu: 'Intensity & Obsession',
  Ketu: 'Detachment & Release',
};

// TLDR Planet Personalities for hover tooltips
const PLANET_TLDR = {
  Sun: 'The Leader — Core identity, confidence, vitality. Drives ego and purpose.',
  Moon: 'The Feeler — Emotions, instincts, nurturing. Governs reactions and needs.',
  Mars: 'The Warrior — Action, drive, aggression. Fuels ambition and desire.',
  Mercury: 'The Thinker — Communication, logic, learning. Rules mind and speech.',
  Jupiter: 'The Sage — Wisdom, growth, luck. Expands horizons and beliefs.',
  Venus: 'The Lover — Beauty, harmony, relationships. Attracts and connects.',
  Saturn: 'The Architect — Structure, discipline, limits. Builds through patience.',
  Rahu: 'The Obsessor — Intensity, craving, disruption. Obsesses and transforms.',
  Ketu: 'The Mystic — Detachment, spirituality, release. Liberates from attachment.',
};

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

// ── Intelligence layer (fix: outline-none on focus) ──────────────────────────
function ReadingCard({ section, index }) {
  const { dark } = useTheme();
  const th = T(dark);
  const [open, setOpen] = useState(false);

  const SubLabel = ({ children, color }) => (
    <div className="flex items-center gap-2 mt-4 mb-2">
      <span className="w-3 h-px" style={{ backgroundColor: (color || th.t3) + '60' }} />
      <p className="text-xs font-mono uppercase tracking-[0.25em]" style={{ color: color || th.t3 }}>{children}</p>
    </div>
  );

  const renderBody = () => {
    if (section.id === 'core_os') return (
      <div className="grid grid-cols-3 gap-6 pt-1">
        <div><SubLabel color="#2D9B2D">Thrives</SubLabel>{section.thrives?.map((x, i) => <p key={i} className="text-sm mb-1.5" style={{ color: th.t2 }}>· {x}</p>)}</div>
        <div><SubLabel color="#E40303">Struggles</SubLabel>{section.struggles?.map((x, i) => <p key={i} className="text-sm mb-1.5" style={{ color: th.t2 }}>· {x}</p>)}</div>
        <div><SubLabel color="#1E7FCB">Needs</SubLabel>{section.needs?.map((x, i) => <p key={i} className="text-sm mb-1.5" style={{ color: th.t2 }}>· {x}</p>)}</div>
      </div>
    );
    if (section.id === 'shadow') return (
      <div className="space-y-4 pt-1">
        <SubLabel>Under stress</SubLabel>
        {section.under_stress?.map((x, i) => <p key={i} className="text-sm mb-1.5" style={{ color: th.t2 }}>· {x}</p>)}
        {section.internal_narrative && (
          <div className="rounded-xl p-4 mt-3" style={{ background: dark ? '#1C1410' : '#F4EFE7' }}>
            <SubLabel>Internal narrative</SubLabel>
            <p className="text-sm italic" style={{ color: th.t1 }}>{section.internal_narrative}</p>
          </div>
        )}
        {section.growth_edge && (
          <div className="border-l-2 pl-4 mt-3" style={{ borderColor: th.t1 }}>
            <SubLabel>Growth edge</SubLabel>
            <p className="text-sm" style={{ color: th.t1 }}>{section.growth_edge}</p>
          </div>
        )}
      </div>
    );
    if (section.id === 'core_strength') return (
      <div className="pt-1">
        <p className="text-xl font-light mb-3" style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>{section.strength}</p>
        <p className="text-sm leading-relaxed" style={{ color: th.t2 }}>{section.detail}</p>
      </div>
    );

    const listFields = ['patterns', 'prefers', 'dislikes', 'bonds_through', 'detaches_when',
      'escalates_when', 'default_response', 'tied_to', 'attracted_to', 'repelled_by',
      'best_as', 'struggles_when', 'calm_requires', 'capacity', 'when_hurt', 'fears'];
    const FIELD_COLORS = {
      patterns: th.t1, prefers: '#2D9B2D', dislikes: '#E40303',
      bonds_through: '#1E7FCB', detaches_when: '#FF5A00', escalates_when: '#FF5A00',
      when_hurt: '#E40303', fears: '#FF5A00', capacity: '#2D9B2D',
    };
    return (
      <div className="pt-1">
        {section.headline && <p className="text-sm font-medium mb-3" style={{ color: th.t1 }}>{section.headline}</p>}
        {section.primary && <p className="text-sm font-medium mb-3" style={{ color: th.t1 }}>{section.primary}</p>}
        {section.style && <p className="text-sm font-medium mb-3" style={{ color: th.t1 }}>{section.style}</p>}
        {listFields.map(f => section[f]?.length > 0 && (
          <div key={f}>
            <SubLabel color={FIELD_COLORS[f]}>{f.replace(/_/g, ' ')}</SubLabel>
            {section[f].map((x, i) => <p key={i} className="text-sm mb-1" style={{ color: th.t2 }}>· {x}</p>)}
          </div>
        ))}
        {section.note && <blockquote className="text-sm italic border-l-2 pl-4 mt-4" style={{ color: th.t2, borderColor: th.bd }}>{section.note}</blockquote>}
        {section.pattern && <p className="text-sm italic mt-3" style={{ color: th.t2 }}>{section.pattern}</p>}
        {section.does_not && <p className="text-sm mt-3" style={{ color: th.t1 }}>Does not {section.does_not}</p>}
        {section.growth_edge && <div className="border-l-2 pl-4 mt-4" style={{ borderColor: th.t1 }}><p className="text-sm" style={{ color: th.t1 }}>{section.growth_edge}</p></div>}
        {section.risk && <p className="text-xs italic mt-3" style={{ color: th.t3 }}>{section.risk}</p>}
        {section.strength && section.id !== 'core_strength' && <p className="text-sm font-medium mt-3" style={{ color: th.t1 }}>{section.strength}</p>}
      </div>
    );
  };

  return (
    <div className="border-t" style={{ borderColor: th.bd }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between py-5 text-left group focus:outline-none focus-visible:outline-none"
        data-testid={`dash-reading-${section.id}`}>
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono font-bold" style={{ color: th.t3 }}>{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-xl font-light group-hover:translate-x-1 transition-transform duration-200"
            style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>
            {section.title}
          </h3>
        </div>
        {open
          ? <ChevronUp className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} style={{ color: th.t3 }} />
          : <ChevronDown className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} style={{ color: th.t3 }} />}
      </button>
      {open && (
        <div className="pb-8 -mt-1 animate-fade-in">{renderBody()}</div>
      )}
    </div>
  );
}

// ─── Vedic Section Accordion ─────────────────────────────────────────────────
function VedicSection({ section, index }) {
  const { dark } = useTheme();
  const th = T(dark);
  const [open, setOpen] = useState(index < 2);
  const title = section.title || '';

  const renderBody = () => {
    if (section.sentence) return (
      <div className="rounded-2xl px-8 py-8" style={{ background: th.t1 === '#FAF8F4' ? '#FAF8F4' : '#2D2A26' }}>
        <p className="text-xl font-light leading-relaxed whitespace-pre-line"
          style={{ fontFamily: "'Playfair Display', serif", color: th.t1 === '#FAF8F4' ? '#2D2A26' : '#FAF8F4' }}>{section.sentence}</p>
      </div>
    );
    if (section.lines) return (
      <div className="space-y-2">
        {section.lines.filter(Boolean).map((line, i) => (
          <p key={i} className="text-sm leading-relaxed" style={{ color: th.t1 }}>{line}</p>
        ))}
      </div>
    );
    return (
      <div className="space-y-4">
        {section.core && <p className="text-base font-medium" style={{ color: th.t1 }}>{section.core}</p>}
        {section.synthesis && <p className="text-sm italic leading-relaxed whitespace-pre-line" style={{ color: th.t2 }}>{section.synthesis}</p>}
        {section.traits && <div className="flex flex-wrap gap-2">{section.traits.map((t,i)=><span key={i} className="text-xs px-3 py-1 rounded-full border" style={{ background: th.bg, borderColor: th.bd, color: th.t1 }}>{t}</span>)}</div>}
        {section.needs && <><p className="text-xs font-mono uppercase tracking-wider mt-3 mb-1" style={{ color: th.t3 }}>Needs</p><div className="flex flex-wrap gap-2">{section.needs.map((t,i)=><span key={i} className="text-xs px-3 py-1 rounded-full border border-[#2D9B2D]/30 text-[#2D9B2D] bg-[#2D9B2D]/5">{t}</span>)}</div></>}
        {section.struggles && <><p className="text-xs font-mono uppercase tracking-wider mt-3 mb-1" style={{ color: th.t3 }}>Struggles with</p><div className="flex flex-wrap gap-2">{section.struggles.map((t,i)=><span key={i} className="text-xs px-3 py-1 rounded-full border border-[#E40303]/20 text-[#E40303] bg-[#E40303]/5">{t}</span>)}</div></>}
        {section.core_sentence && <blockquote className="border-l-2 pl-4 mt-2" style={{ borderColor: th.t1 }}><p className="text-base font-medium" style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>"{section.core_sentence}"</p></blockquote>}
        {section.items && <div className="space-y-1.5">{section.items.map((t,i)=><div key={i} className="flex items-start gap-2"><span className="w-1 h-1 rounded-full mt-2 flex-shrink-0" style={{ background: th.t3 }}/><p className="text-sm" style={{ color: th.t1 }}>{t}</p></div>)}</div>}
        {section.core_shadow && <p className="text-sm italic border-l-2 pl-4 mt-3" style={{ color: th.t2, borderColor: th.bd }}>{section.core_shadow}</p>}
        {section.closing && <p className="text-sm italic border-l-2 pl-4 mt-3" style={{ color: th.t2, borderColor: th.bd }}>{section.closing}</p>}
        {section.signature_behavior && <p className="text-sm italic whitespace-pre-line mt-3" style={{ color: th.t1 }}>{section.signature_behavior}</p>}
        {section.money_pattern && <p className="text-sm whitespace-pre-line mt-3 leading-relaxed" style={{ color: th.t2 }}>{section.money_pattern}</p>}
      </div>
    );
  };

  return (
    <div className="border-t" style={{ borderColor: th.bd }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group focus:outline-none">
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono font-bold flex-shrink-0" style={{ color: th.t3 }}>{String(index + 1).padStart(2, '0')}</span>
          <h3 className="text-xl font-light group-hover:translate-x-1 transition-transform"
            style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>{title}</h3>
        </div>
        {open ? <ChevronUp className="w-4 h-4" strokeWidth={1.5} style={{ color: th.t3 }} /> : <ChevronDown className="w-4 h-4" strokeWidth={1.5} style={{ color: th.t3 }} />}
      </button>
      {open && <div className="pb-8 -mt-1 animate-fade-in">{renderBody()}</div>}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const { dark } = useTheme();
  const th = T(dark);
  const [profile, setProfile] = useState(null);
  const [reading, setReading] = useState(null);
  const [forces, setForces] = useState(null);
  const [chart, setChart] = useState(null);
  const [dailyMatches, setDailyMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCelebs, setShowCelebs] = useState(false);
  const [activeMode, setActiveMode] = useState(user?.active_mode || 'friendship');
  const [jyotishReading, setJyotishReading] = useState(null);
  const [readingLayer, setReadingLayer] = useState('intelligence'); // 'intelligence' | 'jyotish'

  const loadData = async (celebToggle) => {
    try {
      const [prof, matches, rd, ch] = await Promise.all([
        api.getMyProfile(),
        api.discover({ mode: user?.primary_mode || 'intimacy', limit: 6, show_celebrities: celebToggle || false }),
        api.getPersonalReading().catch(() => null),
        api.getProfileChart().catch(() => null),
      ]);
      setProfile(prof);
      setDailyMatches(matches);
      if (rd && !rd.detail) setReading(rd);
      if (ch && !ch.detail) setChart(ch);
      setForces(prof?.forces || null);
      // Load Jyotish reading in background
      api.getJyotishReading().then(j => { if (j && j.type) setJyotishReading(j); }).catch(() => {});
    } catch (e) {
      if (e.message?.includes('onboarding')) navigate('/onboarding');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.onboarded) loadData(showCelebs);
    else if (user && !user.onboarded) navigate('/onboarding');
  }, [user, showCelebs]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="h-8 bg-[#EAE5DD] rounded w-48 mb-6 animate-pulse" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    </div>
  );

  // ── Data ──
  const domPlanet = reading?.dominant_planet || 'Venus';
  const domColor = PLANET_COLORS[domPlanet] || '#1E7FCB';
  const domLabel = reading?.dominant_label || PLANET_LABELS[domPlanet] || '';
  const oneLine = reading?.one_line_truth || '';
  const firstName = user?.display_name?.split(' ')[0] || user?.name?.split(' ')[0] || 'You';

  const coreOS = reading?.sections?.find(s => s.id === 'core_os');
  const shadowSection = reading?.sections?.find(s => s.id === 'shadow');
  const coreStrength = reading?.sections?.find(s => s.id === 'core_strength');
  const terminalSections = reading?.sections || [];

  const rawForces = forces || {};
  const sortedForces = PLANETS.map(p => ({
    planet: p, label: PLANET_LABELS[p],
    score: rawForces[p] || 0, color: PLANET_COLORS[p],
  }));
  const topForces = [...sortedForces].sort((a, b) => b.score - a.score).slice(0, 3);
  const maxForce = Math.max(...sortedForces.map(f => f.score), 1);

  return (
    <div className="min-h-screen" style={{ background: th.bg }}>
      <Navigation />

      {/* ══ 1. HERO ══ */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: th.bd,
        background: `radial-gradient(ellipse 60% 90% at 85% 30%, ${domColor}14 0%, transparent 65%), ${th.bg}` }}
        data-testid="dashboard-hero">

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 grid md:grid-cols-[1fr_280px] gap-8 items-start">
          <ProfileModeCard
            profile={profile} user={user}
            domLabel={domLabel} domPlanet={domPlanet} chartLagna={chart?.lagna_name}
            onActiveModeChange={(mode) => setActiveMode(mode)}
          />

          {topForces.some(f => f.score > 0) && (
            <div className="rounded-2xl p-6 space-y-5 border" style={{ background: th.bgCard, borderColor: th.bd }}>
              <p className="text-sm font-mono uppercase tracking-[0.2em]" style={{ color: th.t3 }}>Current Signal</p>
              <div className="flex items-end justify-between pb-4 border-b" style={{ borderColor: th.bd }}>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider mb-0.5" style={{ color: th.t3 }}>Dominant</p>
                  <p className="text-sm font-medium" style={{ color: th.t1 }}>{domLabel}</p>
                </div>
                <p className="text-3xl font-mono font-light" style={{ color: domColor }}>
                  {Math.round(rawForces[domPlanet] || 0)}
                </p>
              </div>
              <div className="space-y-3">
                {topForces.map(f => (
                  <div key={f.planet}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono" style={{ color: th.t3 }}>{f.label}</span>
                      <span className="text-xs font-mono" style={{ color: f.color }}>{Math.round(f.score)}</span>
                    </div>
                    <div className="h-0.5 rounded-full overflow-hidden" style={{ background: th.bd }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${f.score}%`, backgroundColor: f.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="absolute top-0 right-0 w-[400px] h-[400px] pointer-events-none"
          style={{ background: `radial-gradient(circle, ${domColor}08 0%, transparent 70%)` }} />
      </section>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

        {/* ══ 2. THREE BIG CARDS ══ */}
        {(coreStrength || shadowSection) && (
          <section className="py-10 border-b" style={{ borderColor: th.bd }} data-testid="cockpit-cards">
            <div className="grid md:grid-cols-3 gap-5">
              {coreStrength && (
                <div className="border rounded-2xl p-6 flex flex-col" style={{ borderColor: th.bd, background: th.bgCard }}>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2D9B2D]" />
                    <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#2D9B2D]">Core Strength</p>
                  </div>
                  <p className="text-base font-light leading-snug flex-1"
                    style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>
                    {coreStrength.strength}
                  </p>
                  {coreStrength.detail && (
                    <p className="text-sm leading-relaxed mt-3 border-t pt-3" style={{ color: th.t3, borderColor: th.bd }}>
                      {coreStrength.detail.slice(0, 140)}{coreStrength.detail.length > 140 ? '…' : ''}
                    </p>
                  )}
                </div>
              )}
              {shadowSection && (
                <div className="rounded-2xl p-6 flex flex-col" style={{ background: dark ? '#2A1A0F' : '#2D2A26' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A00]" />
                    <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#FAF8F4]/40">Under Stress</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {shadowSection.under_stress?.slice(0, 3).map((x, i) => (
                      <p key={i} className="text-sm text-[#FAF8F4]/65 leading-relaxed">· {x}</p>
                    ))}
                  </div>
                </div>
              )}
              {shadowSection?.growth_edge && (
                <div className="rounded-2xl p-6 flex flex-col"
                  style={{ background: domColor + '08', border: `1px solid ${domColor}30` }}>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: domColor }} />
                    <p className="text-xs font-mono uppercase tracking-[0.3em]" style={{ color: domColor }}>Growth Edge</p>
                  </div>
                  <p className="text-sm leading-relaxed flex-1" style={{ color: th.t1 }}>{shadowSection.growth_edge}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══ 3. PLANETARY HIERARCHY ══ */}
        {sortedForces.some(f => f.score > 0) && (
          <section className="py-10 border-b" style={{ borderColor: th.bd }} data-testid="planet-forces">
            <p className="text-sm font-mono uppercase tracking-[0.2em] mb-8" style={{ color: th.t3 }}>Your Inner Forces</p>
            
            {/* HERO PLANET - Center Stage */}
            {(() => {
              const hero = sortedForces[0];
              const heroArchetype = hero.planet === 'Sun' ? 'The Leader' :
                                   hero.planet === 'Moon' ? 'The Nurturer' :
                                   hero.planet === 'Mars' ? 'The Warrior' :
                                   hero.planet === 'Mercury' ? 'The Messenger' :
                                   hero.planet === 'Jupiter' ? 'The Sage' :
                                   hero.planet === 'Venus' ? 'The Lover' :
                                   hero.planet === 'Saturn' ? 'The Architect' :
                                   hero.planet === 'Rahu' ? 'The Disruptor' : 'The Mystic';
              
              return (
                <div className="flex flex-col items-center text-center mb-10">
                  {/* Hero Symbol */}
                  <div 
                    className="w-32 h-32 rounded-full flex items-center justify-center text-5xl font-bold mb-6"
                    style={{ 
                      background: `radial-gradient(circle at 30% 30%, ${hero.color}40, ${hero.color}20)`,
                      border: `3px solid ${hero.color}`,
                      color: hero.color,
                      boxShadow: `0 0 60px ${hero.color}40, inset 0 0 40px ${hero.color}20`
                    }}
                  >
                    {hero.planet.charAt(0)}
                  </div>
                  
                  {/* Hero Info */}
                  <div className="max-w-md">
                    <div className="flex items-center justify-center gap-3 mb-2">
                      <h3 className="text-4xl font-bold" style={{ color: hero.color }}>{hero.planet}</h3>
                      <span className="px-3 py-1 rounded-full text-sm font-medium" 
                        style={{ backgroundColor: hero.color + '20', color: hero.color }}>
                        {Math.round(hero.score)}%
                      </span>
                    </div>
                    <p className="text-xl mb-3" style={{ color: th.t2 }}>{heroArchetype}</p>
                    <p className="text-base leading-relaxed" style={{ color: th.t1 }}>
                      {PLANET_TLDR[hero.planet]}
                    </p>
                    <p className="text-sm mt-4 px-6 py-3 rounded-xl" 
                      style={{ backgroundColor: hero.color + '10', color: th.t2 }}>
                      This is your dominant force — it shapes how you approach life, relationships, and decisions.
                    </p>
                  </div>
                </div>
              );
            })()}
            
            {/* SUPPORTING PLANETS - Next 3 */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {sortedForces.slice(1, 4).map(f => {
                const archetype = f.planet === 'Sun' ? 'Leader' :
                                 f.planet === 'Moon' ? 'Nurturer' :
                                 f.planet === 'Mars' ? 'Warrior' :
                                 f.planet === 'Mercury' ? 'Messenger' :
                                 f.planet === 'Jupiter' ? 'Sage' :
                                 f.planet === 'Venus' ? 'Lover' :
                                 f.planet === 'Saturn' ? 'Architect' :
                                 f.planet === 'Rahu' ? 'Disruptor' : 'Mystic';
                
                return (
                  <div key={f.planet} className="text-center p-4 rounded-2xl" 
                    style={{ backgroundColor: f.color + '08', border: `1px solid ${f.color}20` }}>
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-3"
                      style={{ backgroundColor: f.color + '20', color: f.color, border: `2px solid ${f.color}` }}
                    >
                      {f.planet.charAt(0)}
                    </div>
                    <h4 className="text-lg font-semibold mb-1" style={{ color: f.color }}>{f.planet}</h4>
                    <p className="text-sm mb-2" style={{ color: th.t2 }}>{archetype}</p>
                    <p className="text-xs leading-relaxed" style={{ color: th.t3 }}>
                      {PLANET_TLDR[f.planet].split('—')[1]?.trim() || PLANET_TLDR[f.planet]}
                    </p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-mono" 
                      style={{ backgroundColor: f.color + '15', color: f.color }}>
                      {Math.round(f.score)}%
                    </span>
                  </div>
                );
              })}
            </div>
            
            {/* REMAINING PLANETS - Expandable */}
            {sortedForces.length > 4 && (
              <div className="text-center">
                <button 
                  onClick={() => document.getElementById('remaining-planets')?.classList.toggle('hidden')}
                  className="px-6 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: th.bd, color: th.t2 }}
                >
                  Show {sortedForces.length - 4} more planets
                </button>
                
                <div id="remaining-planets" className="hidden mt-6">
                  <div className="flex flex-wrap justify-center gap-3">
                    {sortedForces.slice(4).map(f => (
                      <div key={f.planet} 
                        className="group relative px-4 py-3 rounded-xl cursor-pointer transition-all hover:scale-105"
                        style={{ backgroundColor: f.color + '10', border: `1px solid ${f.color}30` }}>
                        <span className="text-sm font-semibold" style={{ color: f.color }}>{f.planet}</span>
                        <span className="ml-2 text-xs font-mono" style={{ color: th.t3 }}>{Math.round(f.score)}%</span>
                        
                        {/* Hover tooltip */}
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-3 rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50"
                          style={{ 
                            backgroundColor: dark ? '#1A1A1A' : '#FFFFFF',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                          }}>
                          <p className="text-xs font-semibold mb-1" style={{ color: f.color }}>{f.planet}</p>
                          <p className="text-[11px]" style={{ color: th.t2 }}>{PLANET_TLDR[f.planet]}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ══ 4. CORE ARCHITECTURE ══ */}
        {coreOS && (
          <section className="py-10 border-b" style={{ borderColor: th.bd }} data-testid="core-architecture">
            <p className="text-sm font-mono uppercase tracking-[0.2em] mb-8" style={{ color: th.t3 }}>Core Architecture</p>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rounded-2xl overflow-hidden border"
              style={{ borderColor: th.bd, divideColor: th.bd }}>
              {[
                { label: 'Thrives on',      items: coreOS.thrives,   color: '#2D9B2D', bg: '#2D9B2D06' },
                { label: 'Struggles with',  items: coreOS.struggles, color: '#E40303', bg: '#E4030306' },
                { label: 'Needs',           items: coreOS.needs,     color: '#1E7FCB', bg: '#1E7FCB06' },
              ].map(col => (
                <div key={col.label} className="p-7 border-t md:border-t-0 md:border-l first:border-l-0"
                  style={{ backgroundColor: dark ? col.color + '08' : col.bg, borderColor: th.bd }}>
                  <p className="text-xs font-mono uppercase tracking-[0.3em] mb-5" style={{ color: col.color }}>{col.label}</p>
                  <div className="space-y-2.5">
                    {col.items?.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: col.color }} />
                        <p className="text-sm leading-snug" style={{ color: th.t1 }}>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {coreOS.note && (
              <p className="text-sm italic mt-5 pl-4 border-l-2" style={{ color: th.t2, borderColor: domColor }}>
                {coreOS.note}
              </p>
            )}
          </section>
        )}

        {/* ══ 5. PLANETARY PLACEMENTS ══ */}
        {chart?.planets?.length > 0 && (
          <section className="py-10 border-b" style={{ borderColor: th.bd }} data-testid="jyotish-chart">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-sm font-mono uppercase tracking-[0.2em] mb-1" style={{ color: th.t3 }}>Your Chart</p>
                <h2 className="text-2xl font-light" style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>
                  Planetary Placements
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono uppercase tracking-wider" style={{ color: th.t3 }}>Rising</p>
                <p className="text-sm font-medium" style={{ color: th.t1 }}>{chart.lagna_name}</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {chart.planets.map(p => {
                const pColor = PLANET_COLORS[p.planet] || th.t1;
                const dignityColor = p.dignity === 'exalted' ? '#2D9B2D' : p.dignity === 'own' ? '#1E7FCB' : p.dignity === 'enemy' ? '#E40303' : th.t3;
                const dignityLabel = { exalted: 'Exalted', own: 'Own sign', friendly: 'Friendly', enemy: 'Enemy', neutral: 'Neutral' }[p.dignity] || p.dignity;
                return (
                  <div key={p.planet} className="border rounded-xl p-4 transition-colors"
                    style={{ borderColor: th.bd, background: th.bgCard }}>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: pColor + '15' }}>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: pColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="text-sm font-medium" style={{ color: th.t1 }}>{p.planet}</span>
                          <span className="text-xs" style={{ color: th.t3 }}>—</span>
                          <span className="text-xs font-mono" style={{ color: th.t3 }}>{p.label}</span>
                          <span className="text-xs font-mono px-2 py-0.5 rounded-full" style={{ background: th.bg, color: th.t1 }}>{p.sign_name} · H{p.house}</span>
                          <span className="text-xs font-mono" style={{ color: th.t3 }}>{p.degree}°</span>
                          {p.dignity && (
                            <span className="text-xs font-mono uppercase px-1.5 py-0.5 rounded"
                              style={{ color: dignityColor, backgroundColor: dignityColor + '15' }}>{dignityLabel}</span>
                          )}
                          {p.retrograde && (
                            <span className="text-xs font-mono text-[#FF5A00] px-1.5 py-0.5 rounded bg-[#FF5A00]/10">℞ Retro</span>
                          )}
                        </div>
                        {p.interpretation && <p className="text-sm leading-relaxed" style={{ color: th.t2 }}>{p.interpretation}</p>}
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p className="text-base font-mono font-medium" style={{ color: pColor }}>{p.force_score}</p>
                        <p className="text-xs font-mono" style={{ color: th.t3 }}>force</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {!chart.has_birth_time && (
              <p className="text-xs font-mono mt-3" style={{ color: th.t3 }}>* Houses approximate without exact birth time.</p>
            )}
          </section>
        )}

        {/* ══ 6/7. READING LAYERS ══ */}
        <section className="py-10 border-b" style={{ borderColor: th.bd }}>
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex rounded-2xl border overflow-hidden p-1 gap-1" style={{ borderColor: th.bd, background: th.bgCard }}>
                <button onClick={() => setReadingLayer('intelligence')}
                  className="px-5 py-2 rounded-xl text-xs font-medium transition-all focus:outline-none"
                  style={readingLayer === 'intelligence'
                    ? { background: th.t1, color: th.bgCard }
                    : { color: th.t2 }}>
                  Intelligence Layers
                </button>
                <button onClick={() => {
                  setReadingLayer('jyotish');
                  if (!jyotishReading) api.getJyotishReading().then(j => { if (j && j.type) setJyotishReading(j); }).catch(() => {});
                }}
                  className="px-5 py-2 rounded-xl text-xs font-medium transition-all focus:outline-none"
                  style={readingLayer === 'jyotish'
                    ? { background: th.t1, color: th.bgCard }
                    : { color: th.t2 }}>
                  Classical Jyotish
                </button>
              </div>
            </div>
            <p className="text-xs font-mono" style={{ color: th.t3 }}>
              {readingLayer === 'jyotish' ? 'Psychological & karmic · Vedic system' : 'Behavioral architecture · Prism system'}
            </p>
          </div>

          {readingLayer === 'intelligence' && (
            <div>
              <p className="text-xs mb-8" style={{ color: th.t3 }}>Engine-derived intelligence from your /reading terminal output.</p>
              {terminalSections.length > 0 ? (
                <div>
                  {terminalSections.map((section, i) => (
                    <ReadingCard key={section.id || i} section={section} index={i} />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center py-16">
                  <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: th.t1 }} />
                </div>
              )}
            </div>
          )}

          {readingLayer === 'jyotish' && (
            jyotishReading ? (
              <div>
                {jyotishReading.birth_signature && (
                  <div className="flex flex-wrap gap-5 mb-8 pb-6 border-b" style={{ borderColor: th.bd }}>
                    {[
                      { l: 'Sun',       v: jyotishReading.birth_signature.sun },
                      { l: 'Moon',      v: jyotishReading.birth_signature.moon },
                      { l: 'Nakshatra', v: jyotishReading.birth_signature.nakshatra },
                      { l: 'Lagna',     v: jyotishReading.birth_signature.lagna },
                    ].filter(x => x.v).map(x => (
                      <div key={x.l}>
                        <p className="text-xs font-mono uppercase tracking-wider mb-0.5" style={{ color: th.t3 }}>{x.l}</p>
                        <p className="text-base font-medium" style={{ color: th.t1 }}>{x.v}</p>
                      </div>
                    ))}
                    {jyotishReading.birth_signature.chart_theme && (
                      <div className="border-l pl-5" style={{ borderColor: th.bd }}>
                        <p className="text-xs font-mono uppercase tracking-wider mb-0.5" style={{ color: th.t3 }}>Theme</p>
                        <p className="text-base font-medium" style={{ color: th.t1 }}>{jyotishReading.birth_signature.chart_theme}</p>
                      </div>
                    )}
                  </div>
                )}
                <div>
                  {jyotishReading.sections?.map((section, i) => (
                    <VedicSection key={section.title} section={section} index={i} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-16">
                <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: th.t1 }} />
              </div>
            )
          )}
        </section>

        {/* ══ 7. YOUR FIELD ══ */}
        <section className="py-12" data-testid="your-field">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-sm font-mono uppercase tracking-[0.2em] mb-1" style={{ color: th.t3 }}>Your Field</p>
              <h2 className="text-2xl font-light" style={{ fontFamily: "'Playfair Display', serif", color: th.t1 }}>Who complements you</h2>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowCelebs(!showCelebs)}
                className="px-3 py-1.5 rounded-lg text-xs transition-all border"
                style={showCelebs
                  ? { borderColor: th.t1, background: th.t1, color: th.bgCard }
                  : { borderColor: th.bd, color: th.t2 }}>
                {showCelebs ? 'Celebrities On' : 'Show Celebrities'}
              </button>
              <button onClick={() => navigate('/discover')}
                className="flex items-center gap-1.5 text-xs transition-colors"
                style={{ color: th.t3 }}>
                <Compass className="w-3.5 h-3.5" strokeWidth={1.5} /> See all
              </button>
            </div>
          </div>

          {dailyMatches.length === 0 ? (
            <div className="border rounded-2xl p-16 text-center" style={{ borderColor: th.bd }}>
              <p className="text-sm mb-3" style={{ color: th.t3 }}>{t('dashboard.connect_to_see')}</p>
              <button onClick={() => navigate('/discover')}
                className="px-5 py-2.5 rounded-full border text-xs transition-colors"
                style={{ borderColor: th.bd, color: th.t2 }}>
                Go to Discover
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dailyMatches.map((match, i) => (
                <PrismCard key={match.user_id} match={match}
                  onClick={() => navigate(`/match/${match.user_id}`)} rank={i}
                  data-testid={`field-match-${match.user_id}`} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
