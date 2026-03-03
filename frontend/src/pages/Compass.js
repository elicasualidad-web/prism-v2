import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Users, X, Ghost, CheckCircle, Search, MapPin, Send, Pencil, Heart, Sparkles, Blocks, Share2, UserPlus, ChevronDown, ChevronUp } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { toast } from 'sonner';

const ROLES = [
  { value: 'lover',           label: 'Lover',        color: '#E40303' },
  { value: 'family',          label: 'Family',        color: '#9B59B6' },
  { value: 'friend',          label: 'Friend',        color: '#1E7FCB' },
  { value: 'colleague',       label: 'Colleague',     color: '#2D9B2D' },
  { value: 'friend_of_friend',label: 'Acquaintance',  color: '#8C8882' },
];

const LENSES = [
  { key: 'intimacy',      label: 'Intimacy',   icon: Heart,    color: '#E40303' },
  { key: 'friendship',    label: 'Friendship', icon: Sparkles, color: '#1E7FCB' },
  { key: 'collaboration', label: 'Collab',     icon: Blocks,   color: '#2D9B2D' },
];

export default function Compass() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  // (tab state removed — Circles is back as standalone nav item)
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [deckData, setDeckData] = useState(null);
  const [physics, setPhysics] = useState(null);
  const [lens, setLens] = useState('intimacy');
  const [stressMode, setStressMode] = useState(false);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [addMode, setAddMode] = useState('search');
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [addRole, setAddRole] = useState('friend');
  const [ghostName, setGhostName] = useState('');
  const [ghostBirth, setGhostBirth] = useState('');
  const [ghostTime, setGhostTime] = useState('');
  const [ghostLocation, setGhostLocation] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [peopleOpen, setPeopleOpen] = useState(true);

  // ── Temporal drift: localStorage per deck ──
  const [checkins, setCheckins] = useState({});
  useEffect(() => {
    if (!activeDeck) return;
    try { setCheckins(JSON.parse(localStorage.getItem(`prism_checkins_${activeDeck}`) || '{}')); }
    catch { setCheckins({}); }
  }, [activeDeck]);
  const handleCheckin = (memberId) => {
    if (!activeDeck) return;
    const updated = { ...checkins, [memberId]: Date.now() };
    setCheckins(updated);
    localStorage.setItem(`prism_checkins_${activeDeck}`, JSON.stringify(updated));
    toast.success('Checked in');
  };

  const loadDecks = async () => {
    try { const d = await api.getDecks(); setDecks(d); if (d.length > 0 && !activeDeck) setActiveDeck(d[0].deck_id); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };
  const loadDeck = async (id) => { try { setDeckData(await api.getDeck(id)); } catch (e) { console.error(e); } };
  const loadPhysics = useCallback(async (id, l) => { try { setPhysics(await api.getDeckPhysics(id, l)); } catch (e) { console.error(e); } }, []);

  useEffect(() => { loadDecks(); }, []);
  useEffect(() => { if (activeDeck) { loadDeck(activeDeck); loadPhysics(activeDeck, lens); } }, [activeDeck, lens, loadPhysics]);

  const handleCreate = async () => { if (!newName.trim()) return; const r = await api.createDeck(newName.trim()); setNewName(''); setShowCreate(false); await loadDecks(); setActiveDeck(r.deck_id); toast.success('Deck created'); };
  const handleSearch = async (q) => { setSearchQ(q); if (q.length < 1) { setSearchResults([]); return; } setSearchResults(await api.searchUsers(q, 'connected')); };
  const handleAddUser = async (userId) => { await api.addDeckMember(activeDeck, { user_id: userId, role: addRole }); setSearchQ(''); setSearchResults([]); setShowAdd(false); loadDeck(activeDeck); loadPhysics(activeDeck, lens); toast.success('Added'); };
  const handleAddGhost = async () => { if (!ghostName.trim()) return; await api.addDeckMember(activeDeck, { name: ghostName.trim(), birth_date: ghostBirth || null, birth_time: ghostTime || null, latitude: ghostLocation?.latitude || null, longitude: ghostLocation?.longitude || null, city: ghostLocation?.city || null, timezone: ghostLocation?.timezone || null, role: addRole }); setGhostName(''); setGhostBirth(''); setGhostTime(''); setGhostLocation(null); setShowAdd(false); loadDeck(activeDeck); loadPhysics(activeDeck, lens); toast.success('Ghost profile added'); };
  const handleRemove = async (mid) => { await api.removeDeckMember(activeDeck, mid); loadDeck(activeDeck); loadPhysics(activeDeck, lens); };
  const handleDeleteDeck = async (deckId) => {
    if (!window.confirm(`Delete this deck? This removes all members from the map.`)) return;
    try {
      await api.deleteDeck(deckId);
      toast.success('Deck deleted');
      const remaining = decks.filter(d => d.deck_id !== deckId);
      setDecks(remaining);
      if (activeDeck === deckId) {
        setActiveDeck(remaining[0]?.deck_id || null);
        setDeckData(null);
        setPhysics(null);
        setSelected([]);
      }
    } catch { toast.error('Failed to delete deck'); }
  };
  const handleInviteGhost = async (memberId) => {
    try { const r = await api.inviteGhost(activeDeck, memberId); await navigator.clipboard.writeText(`${window.location.origin}/invite/${r.invite_id}`); toast.success('Invite link copied — send it to them'); }
    catch { toast.error('Failed to generate invite'); }
  };
  const toggleSelect = (mid) => {
    setSelected(prev => {
      if (prev.includes(mid)) return prev.filter(x => x !== mid);
      if (prev.length >= 5) return [...prev.slice(1), mid];
      return [...prev, mid];
    });
  };

  const members = deckData?.members || [];
  const pairs = physics?.pairs || {};
  const positions = physics?.positions || {};

  const getpair = (a, b) => pairs[`${a}|${b}`] || pairs[`${b}|${a}`] || pairs[`_owner|${a}`] || pairs[`${a}|_owner`] || null;

  const selectionInsight = (() => {
    if (selected.length === 0) return null;
    if (selected.length === 1) { const mid = selected[0]; return { mode: 'single', member: members.find(x => x.member_id === mid), pair: getpair('_owner', mid) }; }
    if (selected.length === 2) { const p = getpair(selected[0], selected[1]); return { mode: 'pair', members: [members.find(x => x.member_id === selected[0]), members.find(x => x.member_id === selected[1])], pair: p }; }
    const sMembers = selected.map(s => members.find(x => x.member_id === s)).filter(Boolean);
    const sPairs = [];
    for (let i = 0; i < selected.length; i++) for (let j = i+1; j < selected.length; j++) { const p = getpair(selected[i], selected[j]); if (p) sPairs.push({ a: selected[i], b: selected[j], ...p }); }
    return { mode: selected.length === 3 ? 'triangle' : 'group', members: sMembers, pairs: sPairs };
  })();

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="compass-page">
      <Navigation />
      <main className="max-w-[1300px] mx-auto px-6 lg:px-10 py-8">

        {/* ── Header ── */}
        <div className="flex items-end justify-between mb-8 border-b border-[#EAE5DD] pb-6">
          <div>
            <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-1">Prism</p>
            <h1 className="text-4xl font-light text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>
              {t('compass.title')}
            </h1>
            <p className="text-sm text-[#8C8882] mt-1">{t('compass.subtitle')}</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} /> {t('compass.new_deck')}
          </button>
        </div>


        {/* ── Create deck form ── */}
        {showCreate && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 mb-6 flex gap-3 animate-fade-in shadow-sm">
            <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Name this deck..." className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-sm" onKeyDown={e => e.key === 'Enter' && handleCreate()} autoFocus />
            <button onClick={handleCreate} className="px-5 py-2 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium hover:bg-[#2D2A26]/90">Create</button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl border border-[#EAE5DD] text-sm text-[#5C5852] hover:border-[#2D2A26]/30">Cancel</button>
          </div>
        )}

        {/* ── Deck tabs ── */}
        {decks.length > 0 && (
          <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1 items-center">
            {decks.map(d => {
              const isActive = activeDeck === d.deck_id;
              return (
                <div key={d.deck_id} className="relative group flex-shrink-0">
                  <button onClick={() => { setActiveDeck(d.deck_id); setSelected([]); }}
                    className={`pl-4 pr-8 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]'
                        : 'bg-transparent text-[#5C5852] border-[#EAE5DD] hover:border-[#2D2A26]/30 hover:text-[#2D2A26]'
                    }`}>
                    {d.name}
                    <span className="ml-1.5 text-[9px] opacity-40 font-mono">{d.member_count}</span>
                  </button>
                  {/* Delete button — shows on hover or when active */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteDeck(d.deck_id); }}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-all
                      ${isActive ? 'opacity-50 hover:opacity-100 hover:bg-[#FAF8F4]/20' : 'opacity-0 group-hover:opacity-60 hover:!opacity-100 hover:bg-[#EAE5DD]'}`}
                    title="Delete deck">
                    <X className="w-2.5 h-2.5" strokeWidth={2.5} style={{ color: isActive ? '#FAF8F4' : '#8C8882' }} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeDeck && deckData && physics ? (
          <div className="grid lg:grid-cols-[1fr_300px] gap-6">

            {/* ═══ LEFT: Dark Map Canvas ═══ */}
            <div className="rounded-2xl overflow-hidden" style={{ background: '#111009', boxShadow: '0 0 0 1px #2A2520, 0 20px 60px rgba(0,0,0,0.3)' }}>

              {/* Map Controls */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2A2520]">
                {/* Lens pills */}
                <div className="flex gap-1">
                  {LENSES.map(l => {
                    const Icon = l.icon;
                    const active = lens === l.key;
                    return (
                      <button key={l.key} onClick={() => setLens(l.key)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-medium transition-all ${active ? 'text-[#FAF8F4]' : 'text-[#6C6560] hover:text-[#A09890]'}`}
                        style={active ? { backgroundColor: l.color + '22', color: l.color, border: `1px solid ${l.color}44` } : { border: '1px solid transparent' }}>
                        <Icon className="w-2.5 h-2.5" strokeWidth={2} /> {l.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3">
                  {/* Legend */}
                  <div className="hidden md:flex items-center gap-3 text-[9px] text-[#5C5852] font-mono">
                    <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded bg-[#2D9B2D]" />flow</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded bg-[#FF5A00]" />friction</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded bg-[#6A00FF]" />pull</span>
                  </div>
                  {/* Stress toggle */}
                  <button onClick={() => setStressMode(!stressMode)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-medium transition-all border ${
                      stressMode
                        ? 'bg-[#E40303] text-[#FAF8F4] border-[#E40303]'
                        : 'text-[#6C6560] border-[#2A2520] hover:border-[#4A4540] hover:text-[#A09890]'
                    }`}>
                    {stressMode ? t('compass.under_stress') : t('compass.baseline')}
                  </button>
                </div>
              </div>

              {/* Physics Map */}
              {members.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-28 text-center px-8">
                  <div className="w-16 h-16 rounded-full border border-[#2A2520] flex items-center justify-center mb-5">
                    <Users className="w-7 h-7 text-[#4A4540]" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm text-[#6C6560] mb-1">Your relational field is empty.</p>
                  <p className="text-[11px] text-[#4A4540]">Add someone to begin mapping.</p>
                </div>
              ) : (
                <PhysicsMap members={members} positions={positions} pairs={pairs} selected={selected} onSelect={toggleSelect} center={user} stressMode={stressMode} checkins={checkins} onCheckin={handleCheckin} />
              )}

              {/* Selection bar */}
              {selected.length > 0 && (
                <div className="flex items-center justify-between px-5 py-2 border-t border-[#2A2520]">
                  <span className="text-[9px] font-mono text-[#6C6560]">
                    {selected.length} selected — {selected.length === 2 ? 'pair view' : selected.length === 3 ? 'triangle' : selected.length > 3 ? 'group' : 'solo'}
                  </span>
                  <button onClick={() => setSelected([])} className="text-[9px] font-mono text-[#5C5852] hover:text-[#A09890] transition-colors">Clear selection</button>
                </div>
              )}
            </div>

            {/* ═══ RIGHT: Insight dock + controls ═══ */}
            <div className="flex flex-col gap-4">

              {/* Insight dock */}
              <InsightDock insight={selectionInsight} members={members} positions={positions} user={user} navigate={navigate} onInviteGhost={handleInviteGhost} />

              {/* Circles panel */}
              <CirclesPanel navigate={navigate} />

              {/* Add buttons */}
              <div className="space-y-2">
                <button
                  onClick={() => { setShowAdd(!showAdd); setAddMode('ghost'); }}
                  className="w-full flex items-center gap-3 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-4 py-3 text-xs font-medium hover:bg-[#2D2A26]/90 transition-all group"
                  data-testid="add-ghost-cta"
                >
                  <UserPlus className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.5} />
                  <div className="text-left flex-1">
                    <p className="text-[11px] font-medium leading-none mb-0.5">{t('compass.add_ghost_cta')}</p>
                    <p className="text-[9px] text-[#FAF8F4]/50">{t('compass.add_ghost_sub')}</p>
                  </div>
                  <Share2 className="w-3 h-3 opacity-30 group-hover:opacity-60 transition-opacity" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => { setShowAdd(!showAdd); setAddMode('search'); }}
                  className="w-full flex items-center gap-2 border border-[#EAE5DD] bg-[#FAF8F4] rounded-xl px-4 py-2.5 text-xs text-[#5C5852] hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-all"
                >
                  <Search className="w-3 h-3 flex-shrink-0" strokeWidth={1.5} />
                  <span>{t('compass.add_user')}</span>
                </button>

                {showAdd && (
                  <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 animate-fade-in space-y-3">
                    <Select value={addRole} onValueChange={setAddRole}>
                      <SelectTrigger className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">{ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
                    </Select>
                    {addMode === 'search' ? (
                      <div className="space-y-1">
                        <Input value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search connected users..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs" />
                        {searchResults.map(r => (
                          <button key={r.user_id} onClick={() => handleAddUser(r.user_id)} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F4EFE7] text-left text-xs text-[#2D2A26]">
                            <div className="w-6 h-6 rounded-full bg-[#EAE5DD] flex items-center justify-center text-[9px] font-bold text-[#5C5852]">{r.display_name?.charAt(0)}</div>
                            {r.display_name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[9px] font-mono uppercase tracking-widest text-[#8C8882]">{t('compass.their_details')}</p>
                        <Input value={ghostName} onChange={e => setGhostName(e.target.value)} placeholder="Name *" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs" />
                        <Input type="date" value={ghostBirth} onChange={e => setGhostBirth(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs" />
                        <Input type="time" value={ghostTime} onChange={e => setGhostTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs" />
                        <button onClick={() => setShowMap(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED] text-xs text-[#8C8882] hover:border-[#2D2A26]/20 transition-colors">
                          <MapPin className="w-3 h-3" strokeWidth={1.5} /> {ghostLocation?.city || 'Add location'}
                        </button>
                        <button onClick={handleAddGhost} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-all">
                          <Ghost className="w-3.5 h-3.5" strokeWidth={1.5} /> Create ghost profile
                        </button>
                        <p className="text-[8px] text-[#8C8882] text-center">{t('compass.ghost_hint')}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* People drawer */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl overflow-hidden">
                <button
                  onClick={() => setPeopleOpen(!peopleOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left"
                >
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#8C8882]">People · {members.length}</span>
                  {peopleOpen ? <ChevronUp className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} /> : <ChevronDown className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />}
                </button>
                {peopleOpen && (
                  <div className="px-3 pb-3 max-h-72 overflow-auto space-y-1 border-t border-[#EAE5DD]">
                    {members.map(m => {
                      const roleInfo = ROLES.find(r => r.value === m.role) || ROLES[2];
                      const isSel = selected.includes(m.member_id);
                      if (editingId === m.member_id) {
                        return (
                          <div key={m.member_id} className="space-y-1.5 py-2 animate-fade-in">
                            <Input value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} placeholder="Name" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs h-8" />
                            <div className="flex gap-1.5">
                              <div className="flex-1">
                                <p className="text-[9px] text-[#8C8882] mb-0.5 font-mono uppercase">Birth date</p>
                                <Input type="date" value={editData.birth_date || ''} onChange={e => setEditData({...editData, birth_date: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs h-8" />
                              </div>
                              <div className="flex-1">
                                <p className="text-[9px] text-[#8C8882] mb-0.5 font-mono uppercase">Birth time</p>
                                <Input type="time" value={editData.birth_time || ''} onChange={e => setEditData({...editData, birth_time: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-xl text-xs h-8" />
                              </div>
                            </div>
                            <button onClick={() => setShowMap(true)} className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#EAE5DD] text-[10px] text-[#5C5852] hover:border-[#2D2A26]/30 transition-colors">
                              <MapPin className="w-3 h-3" strokeWidth={1.5} /> {editData.city || 'Set birth city'}
                            </button>
                            <div className="flex gap-1.5">
                              <button className="flex-1 py-1.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-[10px] font-medium" onClick={async () => { await api.editDeckMember(activeDeck, m.member_id, editData); setEditingId(null); loadDeck(activeDeck); loadPhysics(activeDeck, lens); toast.success('Saved'); }}>Save</button>
                              <button className="px-3 py-1.5 rounded-xl border border-[#EAE5DD] text-[10px] text-[#5C5852]" onClick={() => setEditingId(null)}>Cancel</button>
                            </div>
                          </div>
                        );
                      }
                      // Format birth date nicely
                      const birthLabel = m.birth_date
                        ? new Date(m.birth_date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : null;
                      return (
                        <div key={m.member_id} className={`rounded-xl transition-colors mt-1 ${isSel ? 'bg-[#2D2A26]/5' : 'hover:bg-[#F4EFE7]'}`}>
                          <div className="flex items-center gap-2 py-2 px-2">
                            <button onClick={() => toggleSelect(m.member_id)}
                              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-all"
                              style={{ border: `2px ${m.is_ghost ? 'dashed' : 'solid'} ${isSel ? '#2D2A26' : roleInfo.color + '80'}`, backgroundColor: isSel ? '#2D2A26' : roleInfo.color + '12', color: isSel ? '#FAF8F4' : '#8C8882' }}>
                              {m.display_name?.charAt(0)}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="text-[11px] font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                                {m.is_ghost && <span className="text-[7px] font-mono bg-[#EAE5DD] text-[#8C8882] px-1 rounded uppercase tracking-wide flex-shrink-0">{t('compass.not_on_prism')}</span>}
                              </div>
                              <p className="text-[9px] text-[#8C8882]">{roleInfo.label}{m.match_type ? ` · ${m.match_type}` : ''}</p>
                              {/* Birth date display */}
                              {birthLabel && (
                                <p className="text-[9px] font-mono text-[#8C8882]/70 mt-0.5">
                                  {birthLabel}{m.birth_time ? ` · ${m.birth_time}` : ''}{m.city ? ` · ${m.city}` : ''}
                                </p>
                              )}
                              {!birthLabel && m.is_ghost && (
                                <p className="text-[9px] font-mono text-[#C0B8B0] mt-0.5 italic">no birth date</p>
                              )}
                            </div>
                            <div className="flex gap-0.5 flex-shrink-0">
                              {m.is_ghost && <button onClick={() => { setEditingId(m.member_id); setEditData({ name: m.display_name, birth_date: m.birth_date || '', birth_time: m.birth_time || '', city: m.city || '', role: m.role }); }} className="text-[#8C8882] hover:text-[#2D2A26] p-1 transition-colors" title="Edit birth data"><Pencil className="w-2.5 h-2.5" strokeWidth={1.5} /></button>}
                              <button onClick={() => handleRemove(m.member_id)} className="text-[#8C8882] hover:text-[#E40303] p-1 transition-colors"><X className="w-2.5 h-2.5" strokeWidth={1.5} /></button>
                            </div>
                          </div>
                          {m.is_ghost && (
                            <button onClick={() => handleInviteGhost(m.member_id)}
                              className="mx-2 mb-2 w-[calc(100%-16px)] flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#2D2A26] text-[#FAF8F4] text-[9px] font-medium hover:bg-[#2D2A26]/90 transition-all"
                              data-testid={`invite-ghost-${m.member_id}`}>
                              <Share2 className="w-2.5 h-2.5" strokeWidth={2} /> {t('compass.copy_invite_link')}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : decks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full border border-[#EAE5DD] flex items-center justify-center mb-6 bg-[#FAF8F4]">
              <Users className="w-9 h-9 text-[#C8C0B8]" strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-light text-[#2D2A26] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>No decks yet</h3>
            <p className="text-sm text-[#8C8882] mb-6 max-w-xs">Create a deck to begin mapping the invisible forces in your relational field.</p>
            <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium hover:bg-[#2D2A26]/90 transition-colors">
              <Plus className="w-4 h-4" strokeWidth={2} /> Create First Deck
            </button>
          </div>
        ) : null}

        {showMap && <LocationPicker value={ghostLocation} onChange={(loc) => {
          if (editingId) {
            setEditData(prev => ({ ...prev, city: loc.city, latitude: loc.latitude, longitude: loc.longitude, timezone: loc.timezone }));
            setShowMap(false);
          } else {
            setGhostLocation(loc);
            setShowMap(false);
          }
        }} onClose={() => setShowMap(false)} />}
      </main>
    </div>
  );
}

/* ═══ CIRCLES TAB ═══ */
function CirclesCreateButton() {
  const [open, setOpen] = useState(false);
  const [circleName, setCircleName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    api.searchUsers(searchQuery || '').then(setSearchResults).catch(() => {});
  }, [searchQuery]);

  const toggleMember = (person) => {
    setSelectedMembers(prev =>
      prev.find(m => m.user_id === person.user_id)
        ? prev.filter(m => m.user_id !== person.user_id)
        : prev.length < 6 ? [...prev, person] : prev
    );
  };

  const handleCreate = async () => {
    if (!circleName.trim() || selectedMembers.length === 0) { toast.error('Name and at least one member required'); return; }
    try {
      await api.createCircle(circleName, selectedMembers.map(m => m.user_id));
      toast.success('Circle created');
      setOpen(false); setCircleName(''); setSelectedMembers([]);
      window.dispatchEvent(new Event('circles-refresh'));
    } catch (e) { toast.error(e.message); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-colors">
          <Plus className="w-3.5 h-3.5" strokeWidth={2} /> New Circle
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#FAF8F4] border-[#EAE5DD] rounded-2xl max-w-lg">
        <DialogHeader><DialogTitle className="text-2xl font-normal">Create Circle</DialogTitle></DialogHeader>
        <div className="space-y-4 mt-4">
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Circle Name</Label>
            <Input value={circleName} onChange={e => setCircleName(e.target.value)} placeholder="e.g., Core Friend Group" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" />
          </div>
          {selectedMembers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedMembers.map(m => (
                <button key={m.user_id} onClick={() => toggleMember(m)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2D2A26] text-[#FAF8F4] text-xs hover:bg-[#2D2A26]/80">
                  {m.display_name} <X className="w-2.5 h-2.5 opacity-60" strokeWidth={2} />
                </button>
              ))}
            </div>
          )}
          <div>
            <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Add members</Label>
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by name..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg mb-2" />
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {searchResults.filter(r => !selectedMembers.find(m => m.user_id === r.user_id)).map(person => (
                <button key={person.user_id} onClick={() => toggleMember(person)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-[#EAE5DD] hover:border-[#2D2A26]/30 transition-colors text-left">
                  <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] flex-shrink-0 bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                    {person.picture ? <img src={person.picture} alt="" className="w-full h-full object-cover" /> : person.display_name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-[#2D2A26] truncate">{person.display_name}</p>
                    {person.city && <p className="text-[10px] text-[#8C8882]">{person.city}</p>}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleCreate} disabled={selectedMembers.length === 0}
            className="w-full py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium hover:bg-[#2D2A26]/90 disabled:opacity-40 transition-colors">
            Create Circle ({selectedMembers.length + 1} members)
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CirclesTab({ navigate }) {
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.getCircles().then(setCircles).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => { window.addEventListener('circles-refresh', load); return () => window.removeEventListener('circles-refresh', load); }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;

  if (circles.length === 0) return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-10">
      <div className="max-w-md mx-auto text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-5">
          <Users className="w-7 h-7 text-[#8C8882]" strokeWidth={1.5} />
        </div>
        <h3 className="text-xl font-medium text-[#2D2A26] mb-3">Group Dynamics Engine</h3>
        <p className="text-sm text-[#5C5852] mb-4 leading-relaxed">Create a circle to see who stabilizes the group, who polarizes it, and where conflict will surface.</p>
        <div className="bg-[#F4EFE7] rounded-xl p-4 text-left space-y-2 text-sm text-[#5C5852]">
          <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882] mb-1">What you get</p>
          <p>Group coherence score (stability + structural similarity)</p>
          <p>Power imbalance index (force magnitude asymmetry)</p>
          <p>Stability risk (max friction dyad + mean friction)</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid md:grid-cols-2 gap-5">
      {circles.map(circle => {
        const coh = circle.coherence;
        const coherenceLabel = coh ? (coh.group_coherence >= 70 ? 'Strong' : coh.group_coherence >= 50 ? 'Moderate' : 'Weak') : '?';
        const riskLabel = coh ? (coh.stability_risk >= 60 ? 'High friction risk' : coh.stability_risk >= 35 ? 'Moderate friction' : 'Low friction') : '';
        const failsWhen = coh ? (
          coh.stability_risk >= 60 ? 'Fails when the highest-friction pair escalates without mediation.'
          : coh.power_imbalance >= 40 ? 'Fails when the dominant member makes unilateral decisions.'
          : 'Fails when effort becomes inconsistent or communication drops.'
        ) : '';
        return (
          <div key={circle.circle_id}
            className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
            onClick={() => navigate(`/circles/${circle.circle_id}`)}>
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-medium text-[#2D2A26]">{circle.name}</h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-[#EAE5DD] text-[#8C8882]">{circle.members?.length || 0} members</span>
            </div>
            <div className="flex -space-x-2 mb-4">
              {circle.members_info?.slice(0, 6).map(m => (
                <div key={m.user_id} className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#FAF8F4] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                  {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
                </div>
              ))}
            </div>
            {coh && (
              <>
                <div className="grid grid-cols-3 gap-3 text-center mb-4">
                  {[['Coherence', Math.round(coh.group_coherence), coherenceLabel], ['Imbalance', Math.round(coh.power_imbalance), coh.power_imbalance < 20 ? 'Balanced' : coh.power_imbalance < 50 ? 'Some asymmetry' : 'Significant'], ['Risk', Math.round(coh.stability_risk), riskLabel]].map(([label, val, sub]) => (
                    <div key={label} className="p-2.5 rounded-lg bg-[#F6F3ED] border border-[#EAE5DD]">
                      <div className="text-lg font-mono font-medium text-[#2D2A26]">{val}</div>
                      <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</div>
                      <div className="text-[10px] text-[#5C5852] mt-0.5">{sub}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-[#F4EFE7] rounded-lg p-3 text-xs text-[#5C5852]">
                  <span className="font-mono uppercase tracking-wider text-[9px] text-[#8C8882]">Risk signal: </span>{failsWhen}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ═══ PHYSICS MAP — dark constellation canvas ═══ */

// Days since last check-in → drift multiplier (subtle — max ×1.3)
function getDriftLevel(memberId, checkins) {
  const last = checkins[memberId];
  if (!last) return { factor: 1.25, days: null, label: 'never', color: '#5C5852' };
  const days = Math.floor((Date.now() - last) / 86400000);
  if (days <= 3)  return { factor: 1.00, days, label: `${days}d`, color: '#4ADE80' };
  if (days <= 7)  return { factor: 1.05, days, label: `${days}d`, color: '#A3E635' };
  if (days <= 14) return { factor: 1.10, days, label: `${days}d`, color: '#FFD400' };
  if (days <= 30) return { factor: 1.18, days, label: `${days}d`, color: '#FF8C00' };
  if (days <= 60) return { factor: 1.25, days, label: `${days}d`, color: '#FF5A00' };
  return { factor: 1.30, days, label: `${days}d`, color: '#E40303' };
}

function PhysicsMap({ members, positions, pairs, selected, onSelect, center, stressMode, checkins = {}, onCheckin }) {
  const { t } = useI18n();
  const [hoveredId, setHoveredId] = useState(null);
  const [hoveredLine, setHoveredLine] = useState(null);
  const [mousePos, setMousePos] = useState(null);
  const [tick, setTick] = useState(0);
  const [recentered, setRecentered] = useState(null);
  const mapRef = useRef(null);
  const size = 560;
  const cx = size / 2, cy = size / 2;

  useEffect(() => { const i = setInterval(() => setTick(t => t + 1), 60); return () => clearInterval(i); }, []);
  const handleMouseMove = (e) => { if (!mapRef.current) return; const r = mapRef.current.getBoundingClientRect(); setMousePos({ x: e.clientX - r.left, y: e.clientY - r.top }); };
  const handleDoubleClick = (mid) => setRecentered(prev => prev === mid ? null : mid);

  const dists = Object.values(positions).map(p => p.distance);
  const maxDist = Math.max(...dists, 30);
  // Scale accounts for max drift so no node ever leaves the canvas
  const maxDriftFactor = members.length > 0
    ? Math.max(...members.map(m => getDriftLevel(m.member_id, checkins).factor))
    : 1.3;
  const scale = (size * 0.32) / (maxDist * maxDriftFactor);

  let ecx = cx, ecy = cy;
  if (recentered) {
    const rm = members.find(m => m.member_id === recentered);
    const rp = positions[recentered];
    if (rp && rm) {
      const rd = rp.distance * scale + 40;
      const ra = ({ lover: -60, family: 10, friend: 120, colleague: 200, friend_of_friend: 280 }[rm.role] || 0) * Math.PI / 180;
      ecx = (cx + cx + rd * Math.cos(ra)) / 2;
      ecy = (cy + cy + rd * Math.sin(ra)) / 2;
    }
  }

  const placed = members.map((m, i) => {
    const pos = positions[m.member_id];
    const drift = getDriftLevel(m.member_id, checkins);
    const baseDist = (pos ? pos.distance : maxDist * 0.8) * scale + 40;
    const dist = baseDist * drift.factor;  // temporal drift pushes node outward
    const roleAngles = { lover: -60, family: 10, friend: 120, colleague: 200, friend_of_friend: 280 };
    const base = roleAngles[m.role] || (i * 137.5);
    const rm = members.filter(x => x.role === m.role);
    const ri = rm.indexOf(m);
    const sp = Math.min(50, 180 / Math.max(rm.length, 1));
    const jit = (ri - rm.length / 2) * sp;
    const driftAng = ((base + jit) + tick * (0.0003 + i * 0.00007) * (i % 2 === 0 ? 1 : -1)) * Math.PI / 180;
    let x = ecx + dist * Math.cos(driftAng), y = ecy + dist * Math.sin(driftAng);
    if (mousePos) {
      const dx = x - mousePos.x, dy = y - mousePos.y, d = Math.sqrt(dx*dx+dy*dy);
      if (d < 80 && d > 0 && m.member_id !== hoveredId) { const f = (80-d)/80*8; x += (dx/d)*f; y += (dy/d)*f; }
    }
    const heat = pos?.heat || 50, friction = pos?.friction || 50, stability = pos?.stability || 50;
    const mag = (heat + stability) / 2;
    const ns = 26 + (mag / 100) * 14;
    return { ...m, x, y, dist, heat, friction, stability, nodeSize: ns, magnitude: mag, driftLevel: drift };
  });

  const lines = [];
  for (let i = 0; i < selected.length; i++) for (let j = i+1; j < selected.length; j++) {
    const a = placed.find(p => p.member_id === selected[i]), b = placed.find(p => p.member_id === selected[j]);
    const pair = pairs[`${selected[i]}|${selected[j]}`] || pairs[`${selected[j]}|${selected[i]}`] || null;
    if (a && b) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, pair, idA: selected[i], idB: selected[j] });
  }
  // Always connect selected members to the center (main user)
  selected.forEach((sid) => {
    const s = placed.find(p => p.member_id === sid);
    if (!s) return;
    lines.push({
      x1: ecx,
      y1: ecy,
      x2: s.x,
      y2: s.y,
      pair: pairs[`_owner|${sid}`] || pairs[`${sid}|_owner`] || null,
      idA: '_owner',
      idB: sid,
      centerLink: true,
    });
  });

  return (
    <div ref={mapRef} className="relative cursor-crosshair" style={{ width: '100%', paddingBottom: '100%' }}
      onMouseMove={handleMouseMove} onMouseLeave={() => setMousePos(null)} data-testid="physics-map">
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full">
        <defs>
          <radialGradient id="bg-radial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1F1C1A" />
            <stop offset="100%" stopColor="#0C0B09" />
          </radialGradient>
          <filter id="node-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="line-glow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width={size} height={size} fill="url(#bg-radial)" />

        {/* Orbit rings */}
        {[0.22, 0.42, 0.62, 0.82].map((r, i) => (
          <circle key={i} cx={ecx} cy={ecy} r={(size/2 - 16) * r}
            fill="none" stroke="#FAF8F4" strokeWidth={i === 0 ? 0.6 : 0.3} opacity={i === 0 ? 0.06 : 0.04}
            strokeDasharray={i % 2 === 0 ? "none" : "2,6"} />
        ))}

        {/* Ambient spokes to all nodes */}
        {placed.map((a, i) => (
          <line key={`s${i}`} x1={ecx} y1={ecy} x2={a.x} y2={a.y}
            stroke="#FAF8F4" strokeWidth={0.5} opacity={hoveredId ? 0.02 : 0.06} />
        ))}

        {/* Hover glow lines */}
        {hoveredId && placed.filter(m => m.member_id !== hoveredId).map((m, i) => {
          const hov = placed.find(p => p.member_id === hoveredId); if (!hov) return null;
          const pair = pairs[`${hoveredId}|${m.member_id}`] || pairs[`${m.member_id}|${hoveredId}`]; if (!pair) return null;
          const str = (pair.attraction + pair.stability) / 2; if (str < 40) return null;
          const lc = pair.friction > 50 ? '#FF5A00' : pair.attraction > 60 ? '#8B5CF6' : '#4ADE80';
          return <line key={`hg${i}`} x1={hov.x} y1={hov.y} x2={m.x} y2={m.y} stroke={lc} strokeWidth={1 + str/55} opacity={0.3} filter="url(#line-glow)" />;
        })}

        {/* Selection lines */}
        {lines.map((l, i) => {
          if (!l.pair) return <line key={`f${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#6C6560" strokeWidth="1.5" opacity="0.3" strokeDasharray="4,4" />;
          const { attraction: at, friction: fr, stability: st } = l.pair;
          let color = st > fr ? '#4ADE80' : fr > at ? '#FF5A00' : '#8B5CF6';
          let w = 1.5 + Math.max(at, fr, st) / 28;
          if (stressMode) { color = fr > 50 ? '#FF5A00' : '#E40303'; w = 1.5 + fr/22; }
          const mx = (l.x1+l.x2)/2 + (l.y2-l.y1)*0.15, my = (l.y1+l.y2)/2 - (l.x2-l.x1)*0.15;
          const hl = hoveredLine === `${l.idA}|${l.idB}`;
          return (
            <g key={`f${i}`} onMouseEnter={() => setHoveredLine(`${l.idA}|${l.idB}`)} onMouseLeave={() => setHoveredLine(null)}>
              <path d={`M ${l.x1} ${l.y1} Q ${mx} ${my} ${l.x2} ${l.y2}`} fill="none" stroke={color} strokeWidth={hl ? w+2 : w}
                opacity={hl ? 0.9 : 0.6} strokeLinecap="round" filter="url(#line-glow)">
                {fr > 50 && <animate attributeName="opacity" values="0.6;0.25;0.6" dur="1.5s" repeatCount="indefinite" />}
              </path>
              <circle r="1.5" fill={color} opacity="0.7">
                <animateMotion dur={`${3-at/55}s`} repeatCount="indefinite" path={`M ${l.x1} ${l.y1} Q ${mx} ${my} ${l.x2} ${l.y2}`} />
              </circle>
            </g>
          );
        })}

        {/* Line hover label */}
        {hoveredLine && (() => {
          const pair = pairs[hoveredLine] || pairs[hoveredLine.split('|').reverse().join('|')]; if (!pair) return null;
          const ids = hoveredLine.split('|');
          const a = ids[0] === '_owner' ? { x: ecx, y: ecy } : placed.find(p => p.member_id === ids[0]);
          const b = placed.find(p => p.member_id === ids[1]); if (!a || !b) return null;
          const tx = (a.x+b.x)/2, ty = (a.y+b.y)/2 - 22;
          return (
            <g>
              <rect x={tx-60} y={ty-16} width="120" height="32" rx="8" fill="#1A1816" stroke="#3A3733" strokeWidth="1" opacity="0.96" />
              <text x={tx} y={ty} textAnchor="middle" fill="#FAF8F4" fontSize="9" fontFamily="monospace" fontWeight="600">{pair.match_type}</text>
              <text x={tx} y={ty+11} textAnchor="middle" fill="#6C6560" fontSize="8" fontFamily="monospace">A{Math.round(pair.attraction)} · F{Math.round(pair.friction)} · S{Math.round(pair.stability)}</text>
            </g>
          );
        })()}

        {/* Center — You */}
        <circle cx={ecx} cy={ecy} r={38} fill="#FAF8F4" fillOpacity={0.03} stroke="#FAF8F4" strokeWidth={0.5} strokeOpacity={0.12}>
          <animate attributeName="r" values="38;42;38" dur="5s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.12;0.04;0.12" dur="5s" repeatCount="indefinite" />
        </circle>
        <circle cx={ecx} cy={ecy} r={22} fill="#1A1816" stroke="#FAF8F4" strokeWidth={2} strokeOpacity={0.7}>
          <animate attributeName="r" values="22;23;22" dur="4s" repeatCount="indefinite" />
        </circle>

        {recentered && (() => { const rn = placed.find(p => p.member_id === recentered); return rn ? <line x1={ecx} y1={ecy} x2={rn.x} y2={rn.y} stroke="#FAF8F4" strokeWidth={0.8} opacity={0.2} strokeDasharray="4,6" /> : null; })()}

        {/* Hint text */}
        {selected.length === 0 && !hoveredId && (
          <text x={size/2} y={size-14} textAnchor="middle" fill="#3A3733" fontSize="9" fontFamily="monospace">click to select · double-click to focus</text>
        )}
      </svg>

      {/* Center avatar */}
      <div className="absolute flex items-center justify-center" style={{
        left: `${ecx / size * 100}%`,
        top: `${ecy / size * 100}%`,
        transform: 'translate(-50%, -50%)',
        width: 44, height: 44,
        zIndex: 20,
      }}>
        <div className="w-[44px] h-[44px] rounded-full border-2 border-[#FAF8F4] border-opacity-70 bg-[#1A1816] flex items-center justify-center overflow-hidden shadow-lg">
          {center?.picture
            ? <img src={center.picture} alt="" className="w-full h-full object-cover" />
            : <span className="text-[10px] font-bold text-[#FAF8F4]">{center?.display_name?.charAt(0) || 'You'}</span>}
        </div>
      </div>

      {/* Node buttons */}
      {placed.map((m, ni) => {
        const isSel = selected.includes(m.member_id), isHov = hoveredId === m.member_id, isFaded = hoveredId && !isHov && !isSel;
        const dl = m.driftLevel;
        const drifting = dl.factor > 1.1;
        const hc = stressMode
          ? (m.friction > 55 ? '#FF5A00' : m.friction > 35 ? '#E40303' : '#6C6560')
          : (m.heat > 65 ? '#E40303' : m.heat > 45 ? '#F59E0B' : '#4ADE80');
        const ns = m.nodeSize;
        // Drift dims the node glow intensity
        const glowOpacity = Math.max(0.15, 1 - (dl.factor - 1) * 1.2);
        const pred = m.friction > 55 && m.stability < 50 ? { t: 'Friction rising.', c: '#FF5A00' }
          : m.friction > 50 ? { t: 'Tension building.', c: '#FF8C00' }
          : m.heat > 65 && m.friction < 30 ? { t: 'High pull, low resistance.', c: '#8B5CF6' }
          : m.heat < 35 && m.stability > 60 ? { t: 'Cooling off.', c: '#6C6560' }
          : m.stability > 65 ? { t: 'Stable. Low risk.', c: '#4ADE80' }
          : { t: 'Depends on investment.', c: '#6C6560' };
        const move = m.friction > 55 ? 'Give clarity.' : m.heat > 65 ? 'Invest time.' : m.heat < 35 ? 'Initiate.' : m.stability > 70 ? 'Add novelty.' : 'Stay present.';

        return (
          <button key={m.member_id} onClick={() => onSelect(m.member_id)} onDoubleClick={() => handleDoubleClick(m.member_id)}
            onMouseEnter={() => setHoveredId(m.member_id)} onMouseLeave={() => setHoveredId(null)}
            className="absolute flex flex-col items-center"
            style={{
              left: `${m.x / size * 100}%`, top: `${m.y / size * 100}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: isHov ? 40 : isSel ? 30 : 10 + Math.round(m.magnitude / 10),
              opacity: isFaded ? 0.15 : Math.max(0.35, glowOpacity + 0.1),
              transition: 'left 1.2s ease-out, top 1.2s ease-out, opacity 0.3s',
            }}>
            {/* Node circle */}
            <div className="rounded-full flex items-center justify-center transition-all duration-300"
              style={{
                width: isHov ? ns + 10 : ns,
                height: isHov ? ns + 10 : ns,
                background: `radial-gradient(circle at 35% 35%, ${hc}${drifting ? '18' : '30'}, ${hc}05)`,
                border: `${isSel || isHov ? 2 : 1.5}px ${(m.is_ghost || drifting) ? 'dashed' : 'solid'} ${isSel || isHov ? hc : hc + (drifting ? '40' : '60')}`,
                boxShadow: `0 0 ${isHov ? 24 : isSel ? 18 : 8}px ${hc}${isHov ? '70' : isSel ? '55' : Math.round(glowOpacity * 50).toString(16).padStart(2,'0')}`,
              }}>
              <div className="rounded-full overflow-hidden flex items-center justify-center font-semibold"
                style={{ width: ns * 0.6, height: ns * 0.6, fontSize: ns * 0.23, background: '#1A1816', color: '#8C8882' }}>
                {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
              </div>
            </div>
            {/* Name + drift indicator */}
            <span className="mt-1 text-[8px] font-medium text-[#A09890] max-w-[52px] truncate text-center" style={{ textShadow: '0 1px 3px #0C0B09' }}>
              {m.display_name?.split(' ')[0]}
            </span>
            {/* Drift timer badge */}
            {!isHov && dl.days !== null && (
              <span className="text-[7px] font-mono mt-0.5" style={{ color: dl.color, textShadow: '0 1px 2px #0C0B09' }}>
                {dl.label}
              </span>
            )}
            {m.is_ghost && !isHov && dl.days === null && (
              <span className="text-[6px] font-mono text-[#5C5852] mt-0.5">ghost</span>
            )}

            {/* Hover tooltip */}
            {isHov && (
              <div className="absolute z-50 pointer-events-none w-56"
                style={{ bottom: ns + 18, left: '50%', transform: 'translateX(-50%)',
                  background: '#1A1816', border: '1px solid #2A2520', borderRadius: 14,
                  padding: '12px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[11px] font-semibold text-[#FAF8F4]">{m.display_name}</p>
                    {m.is_ghost && <span className="text-[7px] bg-[#FAF8F4]/10 text-[#8C8882] px-1.5 py-0.5 rounded-full font-mono uppercase tracking-wide">{t('compass.not_on_prism_tooltip')}</span>}
                  </div>
                  {/* Drift status */}
                  <span className="text-[8px] font-mono flex-shrink-0" style={{ color: dl.color }}>
                    {dl.days === null ? 'never' : `${dl.days}d ago`}
                  </span>
                </div>
                <div className="flex gap-3 mb-2.5">
                  {[['Close', Math.round(100 - m.dist)], ['Heat', Math.round(m.heat)], ['Fric', Math.round(m.friction)]].map(([l, v]) => (
                    <div key={l}>
                      <p className="text-[7px] font-mono text-[#5C5852] uppercase">{l}</p>
                      <p className="text-[11px] font-mono text-[#FAF8F4]">{v}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] mb-2.5" style={{ color: pred.c }}>{pred.t}</p>
                <div className="border-t border-[#2A2520] pt-2.5 space-y-2">
                  {!m.is_ghost && (
                    <><p className="text-[8px] font-mono text-[#5C5852] uppercase mb-0.5">Best move</p><p className="text-[10px] text-[#A09890] italic mb-2">{move}</p></>
                  )}
                  {/* Check-in button — resets drift */}
                  <button
                    className="pointer-events-auto w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[9px] font-medium transition-all"
                    style={{ background: dl.color + '20', border: `1px solid ${dl.color}40`, color: dl.color }}
                    onClick={(e) => { e.stopPropagation(); onCheckin(m.member_id); }}
                  >
                    <CheckCircle className="w-2.5 h-2.5" strokeWidth={2} />
                    Check in today
                  </button>
                  {m.is_ghost && (
                    <p className="text-[9px] text-[#6C6560] flex items-center gap-1.5 mt-1"><Share2 className="w-2.5 h-2.5" /> Invite from sidebar</p>
                  )}
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ═══ INSIGHT DOCK ═══ */
function InsightDock({ insight, members, positions, user, navigate, onInviteGhost }) {
  const { t } = useI18n();
  const BARS = [
    { l: 'Pull',    k: 'attraction', c: '#E10600' }, { l: 'Friction', k: 'friction',  c: '#FF5A00' },
    { l: 'Ground',  k: 'stability',  c: '#FFD400' }, { l: 'Repair',   k: 'repair',    c: '#7ED321' },
    { l: 'Similar', k: 'similarity', c: '#00A651' }, { l: 'Balance',  k: 'balance',   c: '#00C2D1' },
    { l: 'Align',   k: 'alignment',  c: '#2E5BFF' }, { l: 'Charge',   k: 'charge',    c: '#6A00FF' },
    { l: 'Resil',   k: 'resilience', c: '#E10098' },
  ];

  const ScoreBars = ({ p }) => (
    <div className="space-y-1.5 my-3">
      {BARS.map(i => (
        <div key={i.l} className="flex items-center gap-2">
          <span className="text-[8px] text-[#8C8882] font-mono w-10 text-right">{i.l}</span>
          <div className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p[i.k] || 0}%`, backgroundColor: i.c }} />
          </div>
          <span className="text-[8px] font-mono text-[#8C8882] w-5 text-right">{Math.round(p[i.k] || 0)}</span>
        </div>
      ))}
    </div>
  );

  if (!insight) {
    const sorted = Object.entries(positions).sort((a, b) => a[1].distance - b[1].distance);
    const closest = sorted.slice(0, 3);
    const rising = Object.entries(positions).filter(([, p]) => p.friction > 50).sort((a, b) => b[1].friction - a[1].friction).slice(0, 3);
    const cooling = Object.entries(positions).filter(([, p]) => p.heat < 35 && p.stability > 60).slice(0, 2);
    const opportunity = Object.entries(positions).filter(([, p]) => p.heat > 60 && p.friction < 35).sort((a, b) => b[1].heat - a[1].heat).slice(0, 1);
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-4">Intelligence Feed</p>
        {opportunity.length > 0 && (
          <div className="mb-3 p-3 rounded-xl" style={{ background: '#6A00FF08', borderLeft: '2px solid #6A00FF40' }}>
            <p className="text-[8px] font-mono uppercase tracking-wider text-[#6A00FF] mb-1.5">Invest in</p>
            {opportunity.map(([mid, pos]) => { const m = members.find(x => x.member_id === mid); return m ? <p key={mid} className="text-[11px] text-[#2D2A26]">{m.display_name} <span className="text-[#6A00FF] text-[9px]">— high pull, low friction</span></p> : null; })}
          </div>
        )}
        {closest.length > 0 && (
          <div className="mb-3">
            <p className="text-[8px] font-mono uppercase tracking-wider text-[#2D9B2D] mb-2">Strongest bonds</p>
            {closest.map(([mid, pos]) => { const m = members.find(x => x.member_id === mid); return m ? <p key={mid} className="text-[11px] text-[#2D2A26] mb-1">{m.display_name} <span className="text-[#8C8882] text-[9px]">{Math.round(100 - pos.distance)} closeness</span></p> : null; })}
          </div>
        )}
        {rising.length > 0 && (
          <div className="mb-3 p-3 rounded-xl" style={{ background: '#FF5A0008', borderLeft: '2px solid #FF5A0040' }}>
            <p className="text-[8px] font-mono uppercase tracking-wider text-[#FF5A00] mb-1.5">Tension forming</p>
            {rising.map(([mid, pos]) => { const m = members.find(x => x.member_id === mid); return m ? <p key={mid} className="text-[11px] text-[#2D2A26] mb-0.5">{m.display_name} <span className="text-[#FF5A00] text-[9px]">friction {Math.round(pos.friction)}</span></p> : null; })}
          </div>
        )}
        {cooling.length > 0 && (
          <div>
            <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Cooling off</p>
            {cooling.map(([mid]) => { const m = members.find(x => x.member_id === mid); return m ? <p key={mid} className="text-[11px] text-[#5C5852] mb-0.5">{m.display_name} — stable but flat</p> : null; })}
          </div>
        )}
        {closest.length === 0 && rising.length === 0 && <p className="text-[11px] text-[#8C8882] italic">Select someone to see their dynamic.</p>}
      </div>
    );
  }

  if (insight.mode === 'single') {
    const { member: m, pair: p } = insight;
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 animate-fade-in" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">You × {m?.display_name}</p>
        {p && (
          <>
            <div className="flex items-center gap-2 mb-2">
              <ArchetypeSymbol type={p.match_type} size={16} />
              <span className="text-sm font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{p.match_type}</span>
            </div>
            <ScoreBars p={p} />
            <div className="p-3 rounded-xl bg-[#F6F3ED] mb-3">
              <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Predicted pattern</p>
              <p className="text-[11px] text-[#2D2A26] leading-relaxed">
                {p.friction > 55 && p.repair < 50 ? 'Tension likely to escalate without intervention.'
                  : p.attraction > 70 && p.stability < 50 ? 'High pull but thin ground — intensity may cycle.'
                  : p.stability > 70 && p.friction < 30 ? 'Stable and calm — risk of drifting to autopilot.'
                  : p.attraction > 60 && p.stability > 60 ? 'Strong foundation — likely to deepen over time.'
                  : 'Moderate dynamic — direction depends on investment.'}
              </p>
            </div>
            {m?.user_id && <button onClick={() => navigate(`/match/${m.user_id}`)} className="text-[10px] text-[#1E7FCB] hover:text-[#2D2A26] transition-colors font-medium">Full dynamic →</button>}
          </>
        )}
        {!p && !m?.is_ghost && <p className="text-[11px] text-[#8C8882]">No birth data — add date/time to compute.</p>}
        {m?.is_ghost && (
          <div className="mt-3 p-4 rounded-xl border border-dashed border-[#2D2A26]/20 space-y-2">
            <p className="text-[9px] font-mono uppercase tracking-widest text-[#8C8882]">{m.display_name} {t('compass.ghost_not_joined')}</p>
            <p className="text-[11px] text-[#5C5852] leading-relaxed">{t('compass.invite_card_desc')}</p>
            <button onClick={() => onInviteGhost?.(m.member_id)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-xs font-medium hover:bg-[#2D2A26]/90 transition-all"
              data-testid="insight-invite-ghost">
              <Share2 className="w-3.5 h-3.5" strokeWidth={2} /> {t('compass.copy_invite_card')}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (insight.mode === 'pair') {
    const [m0, m1] = insight.members;
    const p = insight.pair;
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 animate-fade-in" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">{m0?.display_name} × {m1?.display_name}</p>
        {p ? (
          <>
            <div className="flex items-center gap-2 mb-2">
              <ArchetypeSymbol type={p.match_type} size={16} />
              <span className="text-sm font-medium text-[#2D2A26]" style={{ fontFamily: "'Playfair Display', serif" }}>{p.match_type}</span>
            </div>
            <ScoreBars p={p} />
            <div className="p-3 rounded-xl bg-[#F6F3ED]">
              <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Between them</p>
              <p className="text-[11px] text-[#2D2A26] leading-relaxed">
                {p.friction > 55 ? 'High friction pair — may need a mediator.'
                  : p.attraction > 70 ? 'Strong mutual pull — likely to gravitate toward each other.'
                  : p.stability > 70 ? 'Solid bond — reliable pair in the group.'
                  : 'Neutral — neither strongly drawn nor repelled.'}
              </p>
            </div>
          </>
        ) : <p className="text-[11px] text-[#8C8882]">Missing data for this pair.</p>}
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 animate-fade-in" data-testid="insight-dock">
      <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">
        {insight.mode === 'triangle' ? 'Triangle' : 'Group'} · {insight.members?.length} people
      </p>
      {insight.pairs?.length > 0 ? (
        <div className="space-y-2">
          {insight.pairs.map((p, i) => {
            const na = insight.members.find(m => m?.member_id === p.a)?.display_name || '?';
            const nb = insight.members.find(m => m?.member_id === p.b)?.display_name || '?';
            const lc = p.friction > 50 ? '#FF5A00' : p.attraction > 60 ? '#6A00FF' : '#2D9B2D';
            return (
              <div key={i} className="p-3 rounded-xl" style={{ background: lc + '08', borderLeft: `2px solid ${lc}50` }}>
                <p className="text-[10px] text-[#2D2A26] font-medium mb-1">{na} × {nb}</p>
                <div className="flex items-center gap-2">
                  <ArchetypeSymbol type={p.match_type} size={11} />
                  <span className="text-[9px] text-[#5C5852]">{p.match_type}</span>
                  <span className="text-[8px] text-[#8C8882] ml-auto font-mono">A{Math.round(p.attraction)} F{Math.round(p.friction)} S{Math.round(p.stability)}</span>
                </div>
              </div>
            );
          })}
          {insight.pairs.length >= 3 && (() => {
            const avgF = insight.pairs.reduce((s, p) => s + (p.friction || 0), 0) / insight.pairs.length;
            const avgS = insight.pairs.reduce((s, p) => s + (p.stability || 0), 0) / insight.pairs.length;
            return (
              <div className="p-3 rounded-xl bg-[#F6F3ED] mt-1">
                <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882] mb-1.5">Group forecast</p>
                <p className="text-[11px] text-[#2D2A26] leading-relaxed">
                  {avgF > 50 ? 'High collective tension — conflict likely without a stabilizer.'
                    : avgS > 65 ? 'Strong group cohesion — this constellation holds.'
                    : 'Mixed dynamics — some pairs carry, some strain.'}
                </p>
              </div>
            );
          })()}
        </div>
      ) : <p className="text-[11px] text-[#8C8882]">Select people with birth data.</p>}
    </div>
  );
}
