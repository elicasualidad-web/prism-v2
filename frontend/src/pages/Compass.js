import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Users, X, Ghost, CheckCircle, Search, MapPin, Send, Pencil, Heart, Sparkles, Blocks } from 'lucide-react';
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
            <h1 className="text-3xl font-normal text-[#2D2A26] tracking-tight">Compass</h1>
            <p className="text-sm text-[#5C5852] mt-0.5">Your relational field. Click people to see forces between them.</p>
          </div>
          <Button onClick={() => setShowCreate(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2 text-sm"><Plus className="w-4 h-4" strokeWidth={1.5} /> New Deck</Button>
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
                  {stressMode ? 'Under Stress' : 'Baseline'}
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
              <InsightDock insight={selectionInsight} members={members} positions={positions} user={user} navigate={navigate} />

              {/* Add person */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-3 prism-shadow">
                <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 text-xs font-medium text-[#2D2A26] w-full">
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Add Person
                </button>
                {showAdd && (
                  <div className="mt-2 space-y-2 animate-fade-in">
                    <div className="flex gap-1">
                      <button onClick={() => setAddMode('search')} className={`flex-1 py-1 rounded-lg text-[10px] font-medium ${addMode === 'search' ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#5C5852]'}`}><Search className="w-3 h-3 inline mr-0.5" /> User</button>
                      <button onClick={() => setAddMode('ghost')} className={`flex-1 py-1 rounded-lg text-[10px] font-medium ${addMode === 'ghost' ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#5C5852]'}`}><Ghost className="w-3 h-3 inline mr-0.5" /> Ghost</button>
                    </div>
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
                        <Input value={ghostName} onChange={e => setGhostName(e.target.value)} placeholder="Name *" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <Input type="date" value={ghostBirth} onChange={e => setGhostBirth(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <Input type="time" value={ghostTime} onChange={e => setGhostTime(e.target.value)} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" />
                        <button onClick={() => setShowMap(true)} className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-[10px] text-[#8C8882]">
                          <MapPin className="w-3 h-3" strokeWidth={1.5} /> {ghostLocation?.city || 'Add location'}
                        </button>
                        <Button onClick={handleAddGhost} className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-[10px]"><Ghost className="w-3 h-3 mr-1" /> Create Ghost</Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* People drawer */}
              <details className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl prism-shadow">
                <summary className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-[#8C8882] cursor-pointer">People ({members.length})</summary>
                <div className="px-3 pb-3 max-h-60 overflow-auto space-y-1">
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
                      <div key={m.member_id} className={`flex items-center gap-1.5 py-1 px-1 rounded transition-colors ${isSel ? 'bg-[#2D2A26]/5' : ''}`}>
                        <button onClick={() => toggleSelect(m.member_id)} className={`w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0 transition-all ${m.is_ghost ? 'border-2 border-dashed' : 'border'}`}
                          style={{ borderColor: isSel ? '#2D2A26' : roleInfo.color, backgroundColor: isSel ? '#2D2A26' : '#F4EFE7', color: isSel ? '#FAF8F4' : '#8C8882' }}>
                          {m.display_name?.charAt(0)}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                          <p className="text-[8px] text-[#8C8882]">{roleInfo.label}{m.match_type ? ` · ${m.match_type}` : ''}</p>
                        </div>
                        {m.is_ghost && (
                          <div className="flex gap-0.5">
                            <button onClick={() => { setEditingId(m.member_id); setEditData({ name: m.display_name, birth_date: m.birth_date || '', birth_time: m.birth_time || '', role: m.role }); }} className="text-[#8C8882] hover:text-[#2D2A26] p-0.5"><Pencil className="w-2.5 h-2.5" strokeWidth={1.5} /></button>
                            <button onClick={async () => { const r = await api.inviteGhost(activeDeck, m.member_id); await navigator.clipboard.writeText(`${window.location.origin}/invite/${r.invite_id}`); toast.success('Link copied'); }} className="text-[#1E7FCB] p-0.5"><Send className="w-2.5 h-2.5" strokeWidth={1.5} /></button>
                          </div>
                        )}
                        <button onClick={() => handleRemove(m.member_id)} className="text-[#8C8882] hover:text-[#E40303] p-0.5"><X className="w-2.5 h-2.5" strokeWidth={1.5} /></button>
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

/* ═══ PHYSICS MAP ═══ */
function PhysicsMap({ members, positions, pairs, selected, onSelect, center, stressMode }) {
  const size = 500;
  const cx = size / 2, cy = size / 2;
  const maxR = size / 2 - 40;

  // Place nodes based on physics distance
  const placed = members.map((m, i) => {
    const mid = m.member_id;
    const pos = positions[mid];
    const dist = pos ? (pos.distance / 100) * maxR : maxR * 0.7;
    // Angle: distribute by index with role clustering
    const roleAngles = { lover: 0, family: 72, friend: 144, colleague: 216, friend_of_friend: 288 };
    const baseAngle = roleAngles[m.role] || 0;
    const roleMembers = members.filter(x => x.role === m.role);
    const roleIdx = roleMembers.indexOf(m);
    const spread = 60 / Math.max(roleMembers.length, 1);
    const angle = ((baseAngle + roleIdx * spread - 90) * Math.PI) / 180;
    return { ...m, x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle), dist, heat: pos?.heat || 50, friction: pos?.friction || 50, stability: pos?.stability || 50 };
  });

  // Force lines between selected
  const lines = [];
  for (let i = 0; i < selected.length; i++) {
    for (let j = i + 1; j < selected.length; j++) {
      const a = placed.find(p => p.member_id === selected[i]);
      const b = placed.find(p => p.member_id === selected[j]);
      const pair = pairs[`${selected[i]}|${selected[j]}`] || pairs[`${selected[j]}|${selected[i]}`]
        || pairs[`_owner|${selected[i]}`] || pairs[`${selected[i]}|_owner`] || null;
      if (a && b) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, pair, a: a.display_name, b: b.display_name });
    }
  }
  // Also draw lines from owner to selected
  if (selected.length === 1) {
    const s = placed.find(p => p.member_id === selected[0]);
    if (s) {
      const pair = pairs[`_owner|${selected[0]}`] || pairs[`${selected[0]}|_owner`] || null;
      lines.push({ x1: cx, y1: cy, x2: s.x, y2: s.y, pair, a: 'You', b: s.display_name });
    }
  }

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} data-testid="physics-map">
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full">
        {/* Ring guides */}
        {[0.33, 0.66, 1.0].map((r, i) => (
          <circle key={i} cx={cx} cy={cy} r={maxR * r} fill="none" stroke="#EAE5DD" strokeWidth="0.5" strokeDasharray="4,8" />
        ))}
        {/* Center ring */}
        <circle cx={cx} cy={cy} r={24} fill="#FAF8F4" stroke="#2D2A26" strokeWidth="1.5" />

        {/* Force lines */}
        {lines.map((l, i) => {
          if (!l.pair) return <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#EAE5DD" strokeWidth="1" />;
          const { attraction, friction, stability } = l.pair;
          // Dominant force determines line color
          let color = '#2D9B2D'; // flow (stability dominant)
          let width = 1.5;
          if (stressMode) {
            color = friction > 50 ? '#FF8C00' : '#E40303';
            width = Math.max(1, friction / 30);
          } else {
            if (attraction > stability && attraction > friction) { color = '#6B3FA0'; width = Math.max(1, attraction / 40); }
            else if (friction > stability) { color = '#FF8C00'; width = Math.max(1, friction / 40); }
            else { width = Math.max(1, stability / 40); }
          }
          return <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={color} strokeWidth={width} opacity="0.5" strokeLinecap="round" />;
        })}
      </svg>

      {/* Center — You */}
      <div className="absolute flex flex-col items-center" style={{ left: cx - 14, top: cy - 14 }}>
        <div className="w-7 h-7 rounded-full border-2 border-[#2D2A26] bg-[#F4EFE7] flex items-center justify-center overflow-hidden text-[10px] font-bold text-[#2D2A26]">
          {center?.picture ? <img src={center.picture} alt="" className="w-full h-full object-cover" /> : 'Y'}
        </div>
      </div>

      {/* Nodes */}
      {placed.map(m => {
        const isSel = selected.includes(m.member_id);
        const roleInfo = ROLES.find(r => r.value === m.role);
        const haloColor = m.heat > 65 ? '#E40303' : m.heat > 45 ? '#FF8C00' : '#2D9B2D';
        const haloSize = isSel ? 36 : 30;
        const pulseClass = m.heat > 70 && !stressMode ? 'animate-pulse' : '';
        const jitterClass = stressMode && m.friction > 60 ? 'animate-bounce' : '';

        return (
          <button key={m.member_id} onClick={() => onSelect(m.member_id)}
            className={`absolute flex flex-col items-center transition-all duration-500 group ${jitterClass}`}
            style={{ left: m.x - haloSize / 2, top: m.y - haloSize / 2, zIndex: isSel ? 20 : 10 }}>
            {/* Halo */}
            <div className={`rounded-full flex items-center justify-center ${pulseClass}`}
              style={{ width: haloSize, height: haloSize, boxShadow: `0 0 ${isSel ? 12 : 6}px ${haloColor}${isSel ? '60' : '30'}`, backgroundColor: haloColor + '12', border: `2px ${m.is_ghost ? 'dashed' : 'solid'} ${isSel ? '#2D2A26' : haloColor + '60'}` }}>
              <div className="w-5 h-5 rounded-full overflow-hidden bg-[#F4EFE7] flex items-center justify-center text-[8px] font-bold text-[#8C8882]">
                {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
              </div>
            </div>
            <span className="text-[7px] font-medium text-[#2D2A26] mt-0.5 max-w-[50px] truncate">{m.display_name?.split(' ')[0]}</span>
            {/* Tooltip */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#2D2A26] text-[#FAF8F4] text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
              {m.display_name}{m.match_type ? ` · ${m.match_type}` : ''}{m.is_ghost ? ' · Ghost' : ''}
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ═══ INSIGHT DOCK ═══ */
function InsightDock({ insight, members, positions, user, navigate }) {
  if (!insight) {
    // Default: top dynamics
    const sorted = Object.entries(positions).sort((a, b) => a[1].distance - b[1].distance);
    const closest = sorted.slice(0, 3);
    const hottest = Object.entries(positions).sort((a, b) => b[1].heat - a[1].heat).slice(0, 2);
    const strained = Object.entries(positions).filter(([, p]) => p.friction > 55).slice(0, 2);

    return (
      <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow" data-testid="insight-dock">
        <p className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Field Overview</p>
        {closest.length > 0 && (
          <div className="mb-3">
            <p className="text-[8px] text-[#2D9B2D] font-medium mb-1">Closest to you</p>
            {closest.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26] mb-0.5">{m.display_name} <span className="text-[#8C8882]">({Math.round(100 - pos.distance)})</span></p> : null;
            })}
          </div>
        )}
        {strained.length > 0 && (
          <div className="mb-3">
            <p className="text-[8px] text-[#FF8C00] font-medium mb-1">Rising tension</p>
            {strained.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26] mb-0.5">{m.display_name} <span className="text-[#8C8882]">friction {Math.round(pos.friction)}</span></p> : null;
            })}
          </div>
        )}
        {hottest.length > 0 && (
          <div>
            <p className="text-[8px] text-[#E40303] font-medium mb-1">Highest heat</p>
            {hottest.map(([mid, pos]) => {
              const m = members.find(x => x.member_id === mid);
              return m ? <p key={mid} className="text-[10px] text-[#2D2A26] mb-0.5">{m.display_name} <span className="text-[#8C8882]">attraction {Math.round(pos.heat)}</span></p> : null;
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
            <div className="flex items-center gap-1.5 mb-2">
              <ArchetypeSymbol type={p.match_type} size={16} />
              <span className="text-sm font-medium text-[#2D2A26]">{p.match_type}</span>
            </div>
            <div className="space-y-1 mb-3">
              {[{ l: 'Pull', v: p.attraction, c: '#E40303' }, { l: 'Friction', v: p.friction, c: '#FF8C00' }, { l: 'Ground', v: p.stability, c: '#2D9B2D' }, { l: 'Repair', v: p.repair, c: '#1E7FCB' }].map(i => (
                <div key={i.l} className="flex items-center gap-1.5">
                  <span className="text-[8px] text-[#8C8882] w-10 text-right">{i.l}</span>
                  <div className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${i.v}%`, backgroundColor: i.c }} /></div>
                  <span className="text-[8px] font-mono text-[#5C5852] w-4">{Math.round(i.v)}</span>
                </div>
              ))}
            </div>
            {m?.user_id && <button onClick={() => navigate(`/match/${m.user_id}`)} className="text-[10px] text-[#1E7FCB] hover:text-[#2D2A26] transition-colors">Full dynamic →</button>}
          </>
        )}
        {!p && <p className="text-[10px] text-[#8C8882]">No birth data — cannot compute dynamics.</p>}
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
            <div className="flex items-center gap-1.5 mb-2"><ArchetypeSymbol type={p.match_type} size={16} /><span className="text-sm font-medium text-[#2D2A26]">{p.match_type}</span></div>
            <div className="space-y-1 mb-2">
              {[{ l: 'Pull', v: p.attraction, c: '#E40303' }, { l: 'Friction', v: p.friction, c: '#FF8C00' }, { l: 'Ground', v: p.stability, c: '#2D9B2D' }].map(i => (
                <div key={i.l} className="flex items-center gap-1.5">
                  <span className="text-[8px] text-[#8C8882] w-10 text-right">{i.l}</span>
                  <div className="flex-1 h-1 bg-[#EAE5DD] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${i.v}%`, backgroundColor: i.c }} /></div>
                  <span className="text-[8px] font-mono text-[#5C5852] w-4">{Math.round(i.v)}</span>
                </div>
              ))}
            </div>
          </>
        ) : <p className="text-[10px] text-[#8C8882]">Missing birth data for one or both.</p>}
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
            return (
              <div key={i} className="p-2 rounded-lg bg-[#F6F3ED]">
                <p className="text-[9px] text-[#2D2A26] font-medium mb-0.5">{na} × {nb}</p>
                <div className="flex items-center gap-1.5">
                  <ArchetypeSymbol type={p.match_type} size={12} />
                  <span className="text-[9px] text-[#5C5852]">{p.match_type}</span>
                  <span className="text-[8px] text-[#8C8882] ml-auto">A{Math.round(p.attraction)} F{Math.round(p.friction)} S{Math.round(p.stability)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : <p className="text-[10px] text-[#8C8882]">Select people with birth data to see dynamics.</p>}
    </div>
  );
}
