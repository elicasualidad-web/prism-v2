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
import { Plus, Trash2, Users, X, Ghost, CheckCircle, Search, MapPin, Send, Pencil, Heart, Sparkles, Blocks, Share2, UserPlus } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { toast } from 'sonner';

const ROLES = [
  { value: 'lover', label: 'Lover', color: '#E40303' },
  { value: 'family', label: 'Family', color: '#6B3FA0' },
  { value: 'friend', label: 'Friend', color: '#1E7FCB' },
  { value: 'colleague', label: 'Colleague', color: '#2D9B2D' },
  { value: 'friend_of_friend', label: 'Acquaintance', color: '#8C8882' },
];

const LENSES = [
  { key: 'intimacy', label: 'Closeness', icon: Heart, color: '#E40303' },
  { key: 'friendship', label: 'Friendship', icon: Sparkles, color: '#1E7FCB' },
  { key: 'collaboration', label: 'Build', icon: Blocks, color: '#2D9B2D' },
];

export default function Compass() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [deckData, setDeckData] = useState(null);
  const [physics, setPhysics] = useState(null);
  const [lens, setLens] = useState('intimacy');
  const [stressMode, setStressMode] = useState(false);
  const [selected, setSelected] = useState([]); // multi-select: pair, triangle, group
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
  const handleInviteGhost = async (memberId) => {
    try {
      const r = await api.inviteGhost(activeDeck, memberId);
      await navigator.clipboard.writeText(`${window.location.origin}/invite/${r.invite_id}`);
      toast.success('Invite link copied — send it to them');
    } catch { toast.error('Failed to generate invite'); }
  };

  const toggleSelect = (mid) => {
    setSelected(prev => {
      if (prev.includes(mid)) return prev.filter(x => x !== mid);
      if (prev.length >= 5) return [...prev.slice(1), mid]; // max 5
      return [...prev, mid];
    });
  };

  const members = deckData?.members || [];
  const pairs = physics?.pairs || {};
  const positions = physics?.positions || {};

  // Get pair data for two selected members
  const getpair = (a, b) => pairs[`${a}|${b}`] || pairs[`${b}|${a}`] || pairs[`_owner|${a}`] || pairs[`${a}|_owner`] || null;

  // Selection insight
  const selectionInsight = (() => {
    if (selected.length === 0) return null;
    if (selected.length === 1) {
      const mid = selected[0];
      const p = getpair('_owner', mid);
      const m = members.find(x => x.member_id === mid);
      return { mode: 'single', member: m, pair: p };
    }
    if (selected.length === 2) {
      const p = getpair(selected[0], selected[1]);
      const m0 = members.find(x => x.member_id === selected[0]);
      const m1 = members.find(x => x.member_id === selected[1]);
      return { mode: 'pair', members: [m0, m1], pair: p };
    }
    // Triangle or group
    const sMembers = selected.map(s => members.find(x => x.member_id === s)).filter(Boolean);
    const sPairs = [];
    for (let i = 0; i < selected.length; i++) {
      for (let j = i + 1; j < selected.length; j++) {
        const p = getpair(selected[i], selected[j]);
        if (p) sPairs.push({ a: selected[i], b: selected[j], ...p });
      }
    }
    return { mode: selected.length === 3 ? 'triangle' : 'group', members: sMembers, pairs: sPairs };
  })();

  if (loading) return <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="compass-page">
      <Navigation />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-normal text-[#2D2A26] tracking-tight">{t("compass.title")}</h1>
            <p className="text-sm text-[#5C5852] mt-0.5">{t('compass.subtitle')}</p>
          </div>
          <Button onClick={() => setShowCreate(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2 text-sm"><Plus className="w-4 h-4" strokeWidth={1.5} /> {t('compass.new_deck')}</Button>
        </div>

        {showCreate && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 mb-4 flex gap-3 animate-fade-in">
            <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Deck name..." className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }} />
            <Button onClick={handleCreate} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-sm">Create</Button>
            <Button variant="outline" onClick={() => setShowCreate(false)} className="border-[#EAE5DD] rounded-lg text-sm">Cancel</Button>
          </div>
        )}

        {/* Deck tabs */}
        {decks.length > 0 && (
          <div className="flex gap-2 mb-4 overflow-x-auto">
            {decks.map(d => (
              <button key={d.deck_id} onClick={() => { setActiveDeck(d.deck_id); setSelected([]); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${activeDeck === d.deck_id ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]' : 'bg-[#FAF8F4] text-[#5C5852] border-[#EAE5DD]'}`}>
                {d.name} <span className="opacity-50 ml-1">{d.member_count}</span>
              </button>
            ))}
          </div>
        )}

        {activeDeck && deckData && physics ? (
          <div className="grid grid-cols-[1fr_280px] gap-4">
            {/* ═══ LEFT: Physics Map ═══ */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 prism-shadow">
              {/* Controls bar */}
              <div className="flex items-center justify-between mb-3">
                {/* Lens toggle */}
                <div className="flex gap-1">
                  {LENSES.map(l => {
                    const Icon = l.icon;
                    const active = lens === l.key;
                    return (
                      <button key={l.key} onClick={() => setLens(l.key)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${active ? 'text-[#FAF8F4]' : 'text-[#8C8882] hover:text-[#2D2A26]'}`}
                        style={active ? { backgroundColor: l.color } : {}}>
                        <Icon className="w-3 h-3" strokeWidth={1.5} /> {l.label}
                      </button>
                    );
                  })}
                </div>
                {/* Stress toggle */}
                <button onClick={() => setStressMode(!stressMode)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${stressMode ? 'bg-[#E40303] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882]'}`}>
                  {stressMode ? t('compass.under_stress') : t('compass.baseline')}
                </button>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 mb-2 text-[8px] text-[#8C8882]">
                <span>Distance = closeness</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#E40303]/60" /> Heat</span>
                <span className="flex items-center gap-1"><span className="w-6 h-0.5 bg-[#2D9B2D]" /> Flow</span>
                <span className="flex items-center gap-1"><span className="w-6 h-0.5 bg-[#FF8C00]" /> Friction</span>
                <span className="flex items-center gap-1"><span className="w-6 h-0.5 bg-[#6B3FA0]" /> Magnetism</span>
              </div>

              {/* Map */}
              {members.length === 0 ? (
                <div className="text-center py-20"><Users className="w-10 h-10 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} /><p className="text-sm text-[#5C5852]">Add people to see the field.</p></div>
              ) : (
                <PhysicsMap members={members} positions={positions} pairs={pairs} selected={selected} onSelect={toggleSelect} center={user} stressMode={stressMode} />
              )}

              {/* Selection clear */}
              {selected.length > 0 && (
                <div className="flex items-center justify-between mt-2 text-[10px] text-[#8C8882]">
                  <span>{selected.length} selected — {selected.length === 2 ? 'pair view' : selected.length === 3 ? 'triangle' : selected.length > 3 ? 'group' : 'solo'}</span>
                  <button onClick={() => setSelected([])} className="text-[#5C5852] hover:text-[#2D2A26]">Clear</button>
                </div>
              )}
            </div>

            {/* ═══ RIGHT: Insight Dock ═══ */}
            <div className="space-y-3">
              {/* Context-aware insight */}
              <InsightDock insight={selectionInsight} members={members} positions={positions} user={user} navigate={navigate} onInviteGhost={handleInviteGhost} />

              {/* Add person — ghost invite as primary CTA */}
              <div className="space-y-2">
                {/* Primary: Add Ghost & Invite */}
                <button
                  onClick={() => { setShowAdd(!showAdd); setAddMode('ghost'); }}
                  className="w-full flex items-center gap-2 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3 py-2.5 text-xs font-medium hover:bg-[#2D2A26]/90 transition-all"
                  data-testid="add-ghost-cta"
                >
                  <UserPlus className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.5} />
                  <div className="text-left flex-1">
                    <p className="text-[11px] font-medium">{t('compass.add_ghost_cta')}</p>
                    <p className="text-[9px] text-[#FAF8F4]/60">{t('compass.add_ghost_sub')}</p>
                  </div>
                  <Share2 className="w-3 h-3 opacity-50" strokeWidth={1.5} />
                </button>

                {/* Secondary: Add Prism User */}
                <button
                  onClick={() => { setShowAdd(!showAdd); setAddMode('search'); }}
                  className="w-full flex items-center gap-2 border border-[#EAE5DD] bg-[#FAF8F4] rounded-xl px-3 py-2 text-xs text-[#5C5852] hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-all"
                >
                  <Search className="w-3 h-3 flex-shrink-0" strokeWidth={1.5} />
                  <span>{t('compass.add_user')}</span>
                </button>

                {showAdd && (
                  <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-3 animate-fade-in space-y-2">
                    <Select value={addRole} onValueChange={setAddRole}>
                      <SelectTrigger className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-[10px]"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">{ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
                    </Select>
                    {addMode === 'search' ? (
                      <div>
                        <Input value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search connected..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        {searchResults.map(r => (
                          <button key={r.user_id} onClick={() => handleAddUser(r.user_id)} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[#F4EFE7] text-left text-xs text-[#2D2A26] mt-1">{r.display_name}</button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{t('compass.their_details')}</p>
                        <Input value={ghostName} onChange={e => setGhostName(e.target.value)} placeholder="Name *" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <Input type="date" value={ghostBirth} onChange={e => setGhostBirth(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <Input type="time" value={ghostTime} onChange={e => setGhostTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <button onClick={() => setShowMap(true)} className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-[10px] text-[#8C8882]">
                          <MapPin className="w-3 h-3" strokeWidth={1.5} /> {ghostLocation?.city || 'Add location'}
                        </button>
                        <Button onClick={handleAddGhost} className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-[10px] gap-1.5">
                          <Ghost className="w-3 h-3" /> Create ghost — then share invite
                        </Button>
                        <p className="text-[8px] text-[#8C8882] text-center">{t('compass.ghost_hint')}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* People drawer */}
              <details className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl prism-shadow">
                <summary className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-[#8C8882] cursor-pointer">People ({members.length})</summary>
                <div className="px-3 pb-3 max-h-72 overflow-auto space-y-1.5">
                  {members.map(m => {
                    const roleInfo = ROLES.find(r => r.value === m.role) || ROLES[2];
                    const isSel = selected.includes(m.member_id);
                    if (editingId === m.member_id) {
                      return (
                        <div key={m.member_id} className="space-y-1 py-1 animate-fade-in">
                          <Input value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded text-[10px] h-7" />
                          <Input type="date" value={editData.birth_date || ''} onChange={e => setEditData({...editData, birth_date: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded text-[10px] h-7" />
                          <Input type="time" value={editData.birth_time || ''} onChange={e => setEditData({...editData, birth_time: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded text-[10px] h-7" />
                          <div className="flex gap-1">
                            <Button size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded text-[9px] h-6 flex-1" onClick={async () => { await api.editDeckMember(activeDeck, m.member_id, editData); setEditingId(null); loadDeck(activeDeck); loadPhysics(activeDeck, lens); }}>Save</Button>
                            <Button size="sm" variant="outline" className="border-[#EAE5DD] rounded text-[9px] h-6" onClick={() => setEditingId(null)}>Cancel</Button>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div key={m.member_id} className={`rounded-lg transition-colors ${isSel ? 'bg-[#2D2A26]/5' : ''}`}>
                        <div className="flex items-center gap-1.5 py-1 px-1">
                          <button onClick={() => toggleSelect(m.member_id)} className={`w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0 transition-all ${m.is_ghost ? 'border-2 border-dashed' : 'border'}`}
                            style={{ borderColor: isSel ? '#2D2A26' : roleInfo.color, backgroundColor: isSel ? '#2D2A26' : '#F4EFE7', color: isSel ? '#FAF8F4' : '#8C8882' }}>
                            {m.display_name?.charAt(0)}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="text-[10px] font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                              {m.is_ghost && <span className="text-[7px] font-mono bg-[#EAE5DD] text-[#8C8882] px-1 rounded uppercase tracking-wide flex-shrink-0">{t('compass.not_on_prism')}</span>}
                            </div>
                            <p className="text-[8px] text-[#8C8882]">{roleInfo.label}{m.match_type ? ` · ${m.match_type}` : ''}</p>
                          </div>
                          <div className="flex gap-0.5 flex-shrink-0">
                            {m.is_ghost && <button onClick={() => { setEditingId(m.member_id); setEditData({ name: m.display_name, birth_date: m.birth_date || '', birth_time: m.birth_time || '', role: m.role }); }} className="text-[#8C8882] hover:text-[#2D2A26] p-0.5"><Pencil className="w-2.5 h-2.5" strokeWidth={1.5} /></button>}
                            <button onClick={() => handleRemove(m.member_id)} className="text-[#8C8882] hover:text-[#E40303] p-0.5"><X className="w-2.5 h-2.5" strokeWidth={1.5} /></button>
                          </div>
                        </div>
                        {/* Ghost invite CTA — visible row */}
                        {m.is_ghost && (
                          <button
                            onClick={() => handleInviteGhost(m.member_id)}
                            className="mx-1 mb-1.5 w-[calc(100%-8px)] flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#2D2A26] text-[#FAF8F4] text-[9px] font-medium hover:bg-[#2D2A26]/90 transition-all"
                            data-testid={`invite-ghost-${m.member_id}`}
                          >
                            <Share2 className="w-2.5 h-2.5" strokeWidth={2} />
                            {t('compass.copy_invite_link')}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </details>
            </div>
          </div>
        ) : decks.length === 0 ? (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-16 text-center prism-shadow">
            <Users className="w-12 h-12 text-[#8C8882] mx-auto mb-4" strokeWidth={1.5} />
            <h3 className="text-xl font-medium text-[#2D2A26] mb-2">No decks yet</h3>
            <p className="text-sm text-[#5C5852] mb-4">Create a deck to map your relational field.</p>
            <Button onClick={() => setShowCreate(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2"><Plus className="w-4 h-4" /> Create First Deck</Button>
          </div>
        ) : null}

        {showMap && <LocationPicker value={ghostLocation} onChange={(loc) => { setGhostLocation(loc); setShowMap(false); }} onClose={() => setShowMap(false)} />}
      </main>
    </div>
  );
}

/* ═══ PHYSICS MAP v2 — auto-scaled, amplified forces, recentering ═══ */
function PhysicsMap({ members, positions, pairs, selected, onSelect, center, stressMode }) {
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
  const scale = (size * 0.35) / maxDist;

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
    const dist = (pos ? pos.distance : maxDist * 0.8) * scale + 40;
    const roleAngles = { lover: -60, family: 10, friend: 120, colleague: 200, friend_of_friend: 280 };
    const base = roleAngles[m.role] || (i * 137.5);
    const rm = members.filter(x => x.role === m.role);
    const ri = rm.indexOf(m);
    const sp = Math.min(50, 180 / Math.max(rm.length, 1));
    const jit = (ri - rm.length / 2) * sp;
    const drift = ((base + jit) + tick * (0.0003 + i * 0.00007) * (i % 2 === 0 ? 1 : -1)) * Math.PI / 180;
    let x = ecx + dist * Math.cos(drift), y = ecy + dist * Math.sin(drift);
    if (mousePos) {
      const dx = x - mousePos.x, dy = y - mousePos.y, d = Math.sqrt(dx*dx+dy*dy);
      if (d < 80 && d > 0 && m.member_id !== hoveredId) { const f = (80-d)/80*8; x += (dx/d)*f; y += (dy/d)*f; }
    }
    const heat = pos?.heat || 50, friction = pos?.friction || 50, stability = pos?.stability || 50;
    const mag = (heat + stability) / 2, ns = 26 + (mag / 100) * 14;
    return { ...m, x, y, dist, heat, friction, stability, nodeSize: ns, magnitude: mag };
  });

  const lines = [];
  for (let i = 0; i < selected.length; i++) for (let j = i+1; j < selected.length; j++) {
    const a = placed.find(p => p.member_id === selected[i]), b = placed.find(p => p.member_id === selected[j]);
    const pair = pairs[`${selected[i]}|${selected[j]}`] || pairs[`${selected[j]}|${selected[i]}`] || null;
    if (a && b) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, pair, idA: selected[i], idB: selected[j] });
  }
  if (selected.length === 1) {
    const s = placed.find(p => p.member_id === selected[0]);
    if (s) lines.push({ x1: ecx, y1: ecy, x2: s.x, y2: s.y, pair: pairs[`_owner|${selected[0]}`] || pairs[`${selected[0]}|_owner`], idA: '_owner', idB: selected[0] });
  }

  return (
    <div ref={mapRef} className="relative mx-auto cursor-crosshair" style={{ width: size, height: size }} data-testid="physics-map"
      onMouseMove={handleMouseMove} onMouseLeave={() => setMousePos(null)}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full">
        {[0.25, 0.5, 0.75, 1.0].map((r, i) => (
          <circle key={i} cx={ecx} cy={ecy} r={(size/2-20)*r} fill="none" stroke="currentColor" className="text-[#EAE5DD]" strokeWidth="0.3" opacity="0.4">
            {i === 0 && <animate attributeName="r" values={`${(size/2-20)*r};${(size/2-20)*r+2};${(size/2-20)*r}`} dur="6s" repeatCount="indefinite" />}
          </circle>
        ))}
        {placed.map((a, i) => <line key={`a${i}`} x1={ecx} y1={ecy} x2={a.x} y2={a.y} stroke="currentColor" className="text-[#EAE5DD]" strokeWidth="0.4" opacity={hoveredId ? 0.03 : 0.12} />)}
        {hoveredId && placed.filter(m => m.member_id !== hoveredId).map((m, i) => {
          const hov = placed.find(p => p.member_id === hoveredId); if (!hov) return null;
          const pair = pairs[`${hoveredId}|${m.member_id}`] || pairs[`${m.member_id}|${hoveredId}`]; if (!pair) return null;
          const str = (pair.attraction + pair.stability) / 2; if (str < 40) return null;
          return <line key={`h${i}`} x1={hov.x} y1={hov.y} x2={m.x} y2={m.y} stroke={pair.friction > 50 ? '#FF5A00' : pair.attraction > 60 ? '#6A00FF' : '#7ED321'} strokeWidth={1+str/50} opacity={0.2} />;
        })}
        {lines.map((l, i) => {
          if (!l.pair) return <line key={`f${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#8C8882" strokeWidth="1.5" opacity="0.2" />;
          const { attraction: at, friction: fr, stability: st } = l.pair;
          let color = st > fr ? '#7ED321' : fr > at ? '#FF5A00' : '#6A00FF';
          let w = 2 + Math.max(at, fr, st) / 25;
          if (stressMode) { color = fr > 50 ? '#FF5A00' : '#E10600'; w = 2 + fr/20; }
          const mx = (l.x1+l.x2)/2 + (l.y2-l.y1)*0.15, my = (l.y1+l.y2)/2 - (l.x2-l.x1)*0.15;
          const hl = hoveredLine === `${l.idA}|${l.idB}`;
          return (
            <g key={`f${i}`} onMouseEnter={() => setHoveredLine(`${l.idA}|${l.idB}`)} onMouseLeave={() => setHoveredLine(null)}>
              <path d={`M ${l.x1} ${l.y1} Q ${mx} ${my} ${l.x2} ${l.y2}`} fill="none" stroke={color} strokeWidth={hl ? w+2 : w} opacity={hl ? 0.8 : 0.5} strokeLinecap="round">
                {fr > 50 && <animate attributeName="opacity" values="0.5;0.25;0.5" dur="1.5s" repeatCount="indefinite" />}
              </path>
              <circle r="2" fill={color} opacity="0.5"><animateMotion dur={`${3-at/50}s`} repeatCount="indefinite" path={`M ${l.x1} ${l.y1} Q ${mx} ${my} ${l.x2} ${l.y2}`} /></circle>
            </g>
          );
        })}
        {hoveredLine && (() => {
          const pair = pairs[hoveredLine] || pairs[hoveredLine.split('|').reverse().join('|')]; if (!pair) return null;
          const ids = hoveredLine.split('|');
          const a = ids[0] === '_owner' ? { x: ecx, y: ecy } : placed.find(p => p.member_id === ids[0]);
          const b = placed.find(p => p.member_id === ids[1]); if (!a || !b) return null;
          const tx = (a.x+b.x)/2, ty = (a.y+b.y)/2-20;
          return (<g><rect x={tx-55} y={ty-15} width="110" height="30" rx="6" fill="#2D2A26" opacity="0.9" />
            <text x={tx} y={ty} textAnchor="middle" fill="#FAF8F4" fontSize="8" fontFamily="monospace">{pair.match_type}</text>
            <text x={tx} y={ty+10} textAnchor="middle" fill="#FAF8F4" fontSize="7" fontFamily="monospace" opacity="0.6">A{Math.round(pair.attraction)} F{Math.round(pair.friction)} S{Math.round(pair.stability)}</text></g>);
        })()}
        <circle cx={ecx} cy={ecy} r="22" fill="#FAF8F4" stroke="#2D2A26" strokeWidth="2.5"><animate attributeName="r" values="22;23.5;22" dur="4s" repeatCount="indefinite" /></circle>
        <circle cx={ecx} cy={ecy} r="30" fill="none" stroke="#2D2A26" strokeWidth="0.5" opacity="0.15"><animate attributeName="r" values="30;38;30" dur="5s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.15;0;0.15" dur="5s" repeatCount="indefinite" /></circle>
        {recentered && (() => { const rn = placed.find(p => p.member_id === recentered); return rn ? <line x1={ecx} y1={ecy} x2={rn.x} y2={rn.y} stroke="#2D2A26" strokeWidth="1" opacity="0.3" strokeDasharray="4,4" /> : null; })()}
      </svg>
      <div className="absolute flex flex-col items-center z-10" style={{ left: ecx-16, top: ecy-16 }}>
        <div className="w-8 h-8 rounded-full border-[3px] border-[#2D2A26] bg-[#F4EFE7] flex items-center justify-center overflow-hidden shadow-md">
          {center?.picture ? <img src={center.picture} alt="" className="w-full h-full object-cover" /> : <span className="text-xs font-black text-[#2D2A26]">You</span>}
        </div>
      </div>
      {placed.map((m, ni) => {
        const isSel = selected.includes(m.member_id), isHov = hoveredId === m.member_id, isFaded = hoveredId && !isHov && !isSel;
        const isRec = recentered === m.member_id;
        const hc = stressMode ? (m.friction > 55 ? '#FF5A00' : m.friction > 35 ? '#E10600' : '#8C8882') : (m.heat > 65 ? '#E10600' : m.heat > 45 ? '#FF5A00' : '#7ED321');
        const ns = m.nodeSize, breathe = m.heat > 60 && !stressMode, tense = stressMode && m.friction > 55;
        const pred = m.friction > 55 && m.stability < 50 ? { t: '! Friction rising.', c: '#FF5A00' } : m.friction > 50 ? { t: '! Tension building.', c: '#FF5A00' } : m.heat > 65 && m.friction < 30 ? { t: 'High pull, low resistance.', c: '#6A00FF' } : m.heat < 35 && m.stability > 60 ? { t: 'Cooling off.', c: '#8C8882' } : m.stability > 65 ? { t: 'Stable. Low risk.', c: '#7ED321' } : { t: 'Depends on investment.', c: '#5C5852' };
        const move = m.friction > 55 ? 'Give clarity.' : m.heat > 65 ? 'Invest time.' : m.heat < 35 ? 'Initiate.' : m.stability > 70 ? 'Add novelty.' : 'Stay present.';
        return (
          <button key={m.member_id} onClick={() => onSelect(m.member_id)} onDoubleClick={() => handleDoubleClick(m.member_id)}
            onMouseEnter={() => setHoveredId(m.member_id)} onMouseLeave={() => setHoveredId(null)}
            className={`absolute flex flex-col items-center ${tense ? 'animate-pulse' : ''}`}
            style={{ left: m.x-ns/2, top: m.y-ns/2, zIndex: isHov ? 40 : isSel ? 30 : 10+Math.round(m.magnitude/10), opacity: isFaded ? 0.2 : 1, transition: 'left 1.2s ease-out, top 1.2s ease-out, opacity 0.3s', animation: `fadeIn 0.4s ease-out ${ni*0.04}s both` }}>
            <div className="rounded-full flex items-center justify-center" style={{ width: isHov ? ns+8 : ns, height: isHov ? ns+8 : ns, boxShadow: `0 0 ${isHov ? 28 : isSel ? 22 : 8+m.magnitude/8}px ${hc}${isHov ? '90' : isSel ? '70' : '35'}`, backgroundColor: hc + (isHov ? '25' : isSel ? '20' : '10'), border: `${isHov||isRec ? 3 : isSel ? 3 : 2}px ${m.is_ghost ? 'dashed' : 'solid'} ${isHov||isSel||isRec ? '#2D2A26' : hc+'70'}`, transition: 'all 0.3s', animation: breathe ? 'pulse 3s ease-in-out infinite' : 'none' }}>
              <div className="rounded-full overflow-hidden bg-[#F4EFE7] flex items-center justify-center font-bold" style={{ width: ns*0.65, height: ns*0.65, fontSize: ns*0.22, color: '#8C8882' }}>
                {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
              </div>
            </div>
            <span className="text-[7px] font-medium text-[#2D2A26] mt-0.5 max-w-[55px] truncate">{m.display_name?.split(' ')[0]}</span>
            {m.is_ghost && !isHov && !isSel && (
              <span className="text-[6px] font-mono text-[#8C8882] bg-[#EAE5DD] px-1 rounded-full">{t('compass.not_on_prism')}</span>
            )}
            {isRec && <span className="text-[6px] text-[#6A00FF]">focused</span>}
            {isHov && (
              <div className="absolute left-1/2 -translate-x-1/2 bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-3.5 py-3 z-50 pointer-events-none w-52 shadow-xl" style={{ bottom: ns+14 }}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <p className="text-xs font-medium">{m.display_name}</p>
                  {m.is_ghost && <span className="text-[7px] bg-[#FAF8F4]/15 px-1.5 py-0.5 rounded-full font-mono uppercase tracking-wide">{t('compass.not_on_prism_tooltip')}</span>}
                </div>
                <div className="flex gap-3 text-[9px] mb-2"><span>Close <span className="font-mono">{Math.round(100-m.dist)}</span></span><span>Heat <span className="font-mono">{Math.round(m.heat)}</span></span><span>Fric <span className="font-mono">{Math.round(m.friction)}</span></span></div>
                <p className="text-[10px] mb-1.5" style={{ color: pred.c }}>{pred.t}</p>
                <div className="border-t border-[#FAF8F4]/15 pt-1.5">
                  {m.is_ghost ? (
                    <p className="text-[9px] text-[#FAF8F4]/70 flex items-center gap-1"><Share2 className="w-2.5 h-2.5" /> {t('compass.invite_from_sidebar')}</p>
                  ) : (
                    <><p className="text-[8px] text-[#FAF8F4]/40 uppercase mb-0.5">Best move</p><p className="text-[9px] text-[#FAF8F4]/80 italic">{move}</p></>
                  )}
                </div>
              </div>
            )}
          </button>
        );
      })}
      {!recentered && selected.length === 0 && <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] text-[#8C8882]">click to select · double-click to focus</div>}
    </div>
  );
}
function InsightDock({ insight, members, positions, user, navigate, onInviteGhost }) {
  const { t } = useI18n();
  if (!insight) {
    const sorted = Object.entries(positions).sort((a, b) => a[1].distance - b[1].distance);
    const closest = sorted.slice(0, 3);
    const rising = Object.entries(positions).filter(([, p]) => p.friction > 50).sort((a, b) => b[1].friction - a[1].friction).slice(0, 3);
    const cooling = Object.entries(positions).filter(([, p]) => p.heat < 35 && p.stability > 60).slice(0, 2);
    const opportunity = Object.entries(positions).filter(([, p]) => p.heat > 60 && p.friction < 35).sort((a, b) => b[1].heat - a[1].heat).slice(0, 1);

    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Intelligence Feed</p>

        {opportunity.length > 0 && (
          <div className="mb-3 p-2.5 rounded-lg bg-[#6B3FA0]/5 border border-[#6B3FA0]/15">
            <p className="text-[8px] font-mono uppercase text-[#6B3FA0] mb-1">Invest in</p>
            {opportunity.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26]">{m.display_name} — <span className="text-[#6B3FA0]">high pull, low friction</span></p> : null;
            })}
          </div>
        )}

        {closest.length > 0 && (
          <div className="mb-3">
            <p className="text-[8px] font-mono uppercase text-[#2D9B2D] mb-1">Strongest bonds</p>
            {closest.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26] mb-0.5">{m.display_name} <span className="text-[#8C8882] text-[8px]">{Math.round(100 - pos.distance)} closeness</span></p> : null;
            })}
          </div>
        )}

        {rising.length > 0 && (
          <div className="mb-3 p-2.5 rounded-lg bg-[#FF8C00]/5 border border-[#FF8C00]/15">
            <p className="text-[8px] font-mono uppercase text-[#FF8C00] mb-1">Tension forming</p>
            {rising.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26] mb-0.5">{m.display_name} — <span className="text-[#FF8C00]">friction {Math.round(pos.friction)}</span></p> : null;
            })}
          </div>
        )}

        {cooling.length > 0 && (
          <div>
            <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-1">Cooling off</p>
            {cooling.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#5C5852] mb-0.5">{m.display_name} — stable but flat</p> : null;
            })}
          </div>
        )}
      </div>
    );
  }

  if (insight.mode === 'single') {
    const { member: m, pair: p } = insight;
    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow animate-fade-in" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">You × {m?.display_name}</p>
        {p && (
          <>
            <div className="flex items-center gap-1.5 mb-3"><ArchetypeSymbol type={p.match_type} size={18} /><span className="text-sm font-medium text-[#2D2A26]">{p.match_type}</span></div>
            <div className="space-y-1.5 mb-3">
              {[{ l: 'Pull', v: p.attraction, c: '#E10600' }, { l: 'Friction', v: p.friction, c: '#FF5A00' }, { l: 'Ground', v: p.stability, c: '#FFD400' }, { l: 'Repair', v: p.repair, c: '#7ED321' }, { l: 'Similar', v: p.similarity, c: '#00A651' }, { l: 'Balance', v: p.balance, c: '#00C2D1' }, { l: 'Align', v: p.alignment, c: '#2E5BFF' }, { l: 'Charge', v: p.charge, c: '#6A00FF' }, { l: 'Resil', v: p.resilience, c: '#E10098' }].map(i => (
                <div key={i.l} className="flex items-center gap-1.5">
                  <span className="text-[8px] text-[#8C8882] w-10 text-right">{i.l}</span>
                  <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${i.v}%`, backgroundColor: i.c }} /></div>
                  <span className="text-[8px] font-mono text-[#5C5852] w-5 text-right">{Math.round(i.v)}</span>
                </div>
              ))}
            </div>
            {/* Predictive insight */}
            <div className="p-2.5 rounded-lg bg-[#F6F3ED] mb-2">
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-1">Predicted pattern</p>
              <p className="text-[10px] text-[#2D2A26]">
                {p.friction > 55 && p.repair < 50 ? 'Tension likely to escalate without intervention.'
                  : p.attraction > 70 && p.stability < 50 ? 'High pull but thin ground — intensity may cycle.'
                  : p.stability > 70 && p.friction < 30 ? 'Stable and calm — risk of drifting to autopilot.'
                  : p.attraction > 60 && p.stability > 60 ? 'Strong foundation — likely to deepen over time.'
                  : 'Moderate dynamic — direction depends on investment.'}
              </p>
            </div>
            {m?.user_id && <button onClick={() => navigate(`/match/${m.user_id}`)} className="text-[10px] text-[#1E7FCB] hover:text-[#2D2A26] transition-colors">Full dynamic →</button>}
          </>
        )}
        {!p && !m?.is_ghost && <p className="text-[10px] text-[#8C8882]">No birth data — add date/time to compute.</p>}
        {m?.is_ghost && (
          <div className="mt-3 p-3 rounded-xl border-2 border-dashed border-[#2D2A26]/20 bg-[#2D2A26]/3 space-y-2">
            <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">{m.display_name} {t('compass.ghost_not_joined')}</p>
            <p className="text-[10px] text-[#5C5852]">{t('compass.invite_card_desc')}</p>
            <button
              onClick={async () => {
                try {
                  await onInviteGhost?.(m.member_id);
                } catch {}
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-[10px] font-medium hover:bg-[#2D2A26]/90 transition-all"
              data-testid="insight-invite-ghost"
            >
              <Share2 className="w-3.5 h-3.5" strokeWidth={2} />
              {t('compass.copy_invite_card')}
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
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow animate-fade-in" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{m0?.display_name} × {m1?.display_name}</p>
        {p ? (
          <>
            <div className="flex items-center gap-1.5 mb-3"><ArchetypeSymbol type={p.match_type} size={18} /><span className="text-sm font-medium text-[#2D2A26]">{p.match_type}</span></div>
            <div className="space-y-1.5 mb-3">
              {[{ l: 'Pull', v: p.attraction, c: '#E10600' }, { l: 'Friction', v: p.friction, c: '#FF5A00' }, { l: 'Ground', v: p.stability, c: '#FFD400' }, { l: 'Repair', v: p.repair, c: '#7ED321' }, { l: 'Similar', v: p.similarity, c: '#00A651' }, { l: 'Balance', v: p.balance, c: '#00C2D1' }, { l: 'Align', v: p.alignment, c: '#2E5BFF' }, { l: 'Charge', v: p.charge, c: '#6A00FF' }, { l: 'Resil', v: p.resilience, c: '#E10098' }].map(i => (
                <div key={i.l} className="flex items-center gap-1.5">
                  <span className="text-[8px] text-[#8C8882] w-10 text-right">{i.l}</span>
                  <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${i.v}%`, backgroundColor: i.c }} /></div>
                  <span className="text-[8px] font-mono text-[#5C5852] w-5">{Math.round(i.v)}</span>
                </div>
              ))}
            </div>
            <div className="p-2.5 rounded-lg bg-[#F6F3ED]">
              <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-1">Between them</p>
              <p className="text-[10px] text-[#2D2A26]">
                {p.friction > 55 ? `High friction pair — may need a mediator.`
                  : p.attraction > 70 ? `Strong mutual pull — likely to gravitate toward each other.`
                  : p.stability > 70 ? `Solid bond — reliable pair in the group.`
                  : `Neutral — neither strongly drawn nor repelled.`}
              </p>
            </div>
          </>
        ) : <p className="text-[10px] text-[#8C8882]">Missing data for this pair.</p>}
      </div>
    );
  }

  // Triangle / Group
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow animate-fade-in" data-testid="insight-dock">
      <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">{insight.mode === 'triangle' ? 'Triangle' : 'Group'} — {insight.members?.length} people</p>
      {insight.pairs?.length > 0 ? (
        <div className="space-y-2">
          {insight.pairs.map((p, i) => {
            const na = insight.members.find(m => m?.member_id === p.a)?.display_name || '?';
            const nb = insight.members.find(m => m?.member_id === p.b)?.display_name || '?';
            const lineColor = p.friction > 50 ? '#FF8C00' : p.attraction > 60 ? '#6B3FA0' : '#2D9B2D';
            return (
              <div key={i} className="p-2 rounded-lg" style={{ backgroundColor: lineColor + '08', borderLeft: `3px solid ${lineColor}` }}>
                <p className="text-[9px] text-[#2D2A26] font-medium">{na} × {nb}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <ArchetypeSymbol type={p.match_type} size={11} />
                  <span className="text-[8px] text-[#5C5852]">{p.match_type}</span>
                  <span className="text-[7px] text-[#8C8882] ml-auto">A{Math.round(p.attraction)} F{Math.round(p.friction)} S{Math.round(p.stability)}</span>
                </div>
              </div>
            );
          })}
          {/* Group prediction */}
          {insight.pairs.length >= 3 && (() => {
            const avgFriction = insight.pairs.reduce((s, p) => s + (p.friction || 0), 0) / insight.pairs.length;
            const avgStability = insight.pairs.reduce((s, p) => s + (p.stability || 0), 0) / insight.pairs.length;
            return (
              <div className="p-2 rounded-lg bg-[#F6F3ED] mt-1">
                <p className="text-[8px] font-mono uppercase text-[#8C8882] mb-0.5">Group forecast</p>
                <p className="text-[10px] text-[#2D2A26]">
                  {avgFriction > 50 ? 'High collective tension — conflict likely without a stabilizer.'
                    : avgStability > 65 ? 'Strong group cohesion — this constellation holds.'
                    : 'Mixed dynamics — some pairs carry, some strain.'}
                </p>
              </div>
            );
          })()}
        </div>
      ) : <p className="text-[10px] text-[#8C8882]">Select people with birth data.</p>}
    </div>
  );
}
