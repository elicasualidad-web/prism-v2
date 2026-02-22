import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Users, UserPlus, X, Ghost, CheckCircle, Search, MapPin, Share2, Send, Pencil } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { toast } from 'sonner';

const ROLES = [
  { value: 'lover', label: 'Lover', color: '#E40303' },
  { value: 'family', label: 'Family', color: '#6B3FA0' },
  { value: 'friend', label: 'Friend', color: '#1E7FCB' },
  { value: 'colleague', label: 'Colleague', color: '#2D9B2D' },
  { value: 'friend_of_friend', label: 'Acquaintance', color: '#8C8882' },
];

const SUB_CIRCLE_COLORS = ['#E40303', '#1E7FCB', '#2D9B2D', '#6B3FA0', '#F5C518', '#D63384', '#FF8C00', '#8C8882'];

export default function Compass() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [deckData, setDeckData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [addMode, setAddMode] = useState('search'); // search | ghost
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [addRole, setAddRole] = useState('friend');
  const [addSubCircle, setAddSubCircle] = useState('');
  const [ghostName, setGhostName] = useState('');
  const [ghostBirth, setGhostBirth] = useState('');
  const [ghostTime, setGhostTime] = useState('');
  const [ghostLocation, setGhostLocation] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [showNewSub, setShowNewSub] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const loadDecks = async () => {
    try {
      const d = await api.getDecks();
      setDecks(d);
      if (d.length > 0 && !activeDeck) setActiveDeck(d[0].deck_id);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadDeck = async (id) => {
    try { setDeckData(await api.getDeck(id)); } catch (e) { console.error(e); }
  };

  useEffect(() => { loadDecks(); }, []);
  useEffect(() => { if (activeDeck) loadDeck(activeDeck); }, [activeDeck]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const r = await api.createDeck(newName.trim());
    setNewName(''); setShowCreate(false);
    await loadDecks(); setActiveDeck(r.deck_id);
    toast.success('Deck created');
  };

  const handleSearch = async (q) => {
    setSearchQ(q);
    if (q.length < 1) { setSearchResults([]); return; }
    const r = await api.searchUsers(q, 'connected');
    setSearchResults(r);
  };

  const handleAddUser = async (userId) => {
    await api.addDeckMember(activeDeck, { user_id: userId, role: addRole, sub_circle: addSubCircle || null });
    setSearchQ(''); setSearchResults([]); setShowAdd(false);
    loadDeck(activeDeck); toast.success('Added');
  };

  const handleAddGhost = async () => {
    if (!ghostName.trim()) return;
    await api.addDeckMember(activeDeck, {
      name: ghostName.trim(), birth_date: ghostBirth || null, birth_time: ghostTime || null,
      latitude: ghostLocation?.latitude || null, longitude: ghostLocation?.longitude || null,
      city: ghostLocation?.city || null, timezone: ghostLocation?.timezone || null,
      role: addRole, sub_circle: addSubCircle || null
    });
    setGhostName(''); setGhostBirth(''); setGhostTime(''); setGhostLocation(null); setShowAdd(false);
    loadDeck(activeDeck); toast.success('Ghost profile added');
  };

  const handleRemove = async (memberId) => {
    await api.removeDeckMember(activeDeck, memberId);
    loadDeck(activeDeck);
  };

  const handleAddSubCircle = async () => {
    if (!newSubName.trim()) return;
    await api.addSubCircle(activeDeck, newSubName.trim());
    setNewSubName(''); setShowNewSub(false);
    loadDeck(activeDeck); toast.success('Sub-circle added');
  };

  const members = deckData?.members || [];
  const subCircles = deckData?.sub_circles || [];

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="compass-page">
      <Navigation />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight">Compass</h1>
            <p className="text-[#5C5852] mt-1">Your relationship map. See how your people orbit you.</p>
          </div>
          <Button onClick={() => setShowCreate(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2" data-testid="create-deck-btn">
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New Deck
          </Button>
        </div>

        {showCreate && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 mb-6 prism-shadow animate-fade-in flex gap-3">
            <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Deck name..." data-testid="deck-name-input"
              className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }} />
            <Button onClick={handleCreate} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">Create</Button>
            <Button variant="outline" onClick={() => setShowCreate(false)} className="border-[#EAE5DD] rounded-lg">Cancel</Button>
          </div>
        )}

        {/* Deck tabs */}
        {decks.length > 0 && (
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {decks.map(d => (
              <button key={d.deck_id} onClick={() => setActiveDeck(d.deck_id)} data-testid={`deck-tab-${d.deck_id}`}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all whitespace-nowrap ${activeDeck === d.deck_id ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]' : 'bg-[#FAF8F4] text-[#5C5852] border-[#EAE5DD] hover:border-[#2D2A26]/30'}`}>
                {d.name} <span className="text-[10px] opacity-60 ml-1">{d.member_count}</span>
              </button>
            ))}
          </div>
        )}

        {activeDeck && deckData ? (
          <div className="grid md:grid-cols-[1fr_300px] gap-6">
            {/* Compass Wheel */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow" data-testid="compass-view">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-[#2D2A26]">{deckData.name}</h2>
                <div className="flex gap-2">
                  <button onClick={() => setShowNewSub(true)} className="text-xs text-[#5C5852] hover:text-[#2D2A26] transition-colors">+ Sub-circle</button>
                  <button onClick={() => { api.deleteDeck(activeDeck); setActiveDeck(null); setDeckData(null); loadDecks(); }}
                    className="text-[#8C8882] hover:text-[#E40303] transition-colors" data-testid="delete-deck-btn">
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {showNewSub && (
                <div className="flex gap-2 mb-4 animate-fade-in">
                  <Input value={newSubName} onChange={e => setNewSubName(e.target.value)} placeholder="Sub-circle name..." data-testid="sub-circle-input"
                    className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" onKeyDown={e => { if (e.key === 'Enter') handleAddSubCircle(); }} />
                  <Button onClick={handleAddSubCircle} size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-xs">Add</Button>
                </div>
              )}

              {/* Sub-circle tags */}
              {subCircles.length > 0 && (
                <div className="flex gap-2 mb-4 flex-wrap">
                  {subCircles.map((sc, i) => (
                    <span key={sc} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border" data-testid={`sub-circle-${sc}`}
                      style={{ borderColor: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] + '40', color: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length] }} />
                      {sc}
                      <button onClick={() => { api.removeSubCircle(activeDeck, sc); loadDeck(activeDeck); }} className="ml-1 hover:opacity-60">
                        <X className="w-2.5 h-2.5" strokeWidth={2} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {members.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="w-10 h-10 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-sm text-[#5C5852] mb-2">Add people to see your compass.</p>
                  <p className="text-xs text-[#8C8882]">You can add Prism users or create ghost profiles for people not yet on Prism.</p>
                </div>
              ) : (
                <CompassWheel members={members} subCircles={subCircles} center={user} onMemberClick={(m) => m.user_id ? navigate(`/match/${m.user_id}`) : null} />
              )}
            </div>

            {/* Sidebar — Add + Member list */}
            <div className="space-y-4">
              {/* Add panel */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 prism-shadow">
                <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 text-sm font-medium text-[#2D2A26] w-full" data-testid="add-member-toggle">
                  <Plus className="w-4 h-4" strokeWidth={1.5} /> Add Person
                </button>
                {showAdd && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    {/* Mode toggle */}
                    <div className="flex gap-1">
                      <button onClick={() => setAddMode('search')} className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${addMode === 'search' ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#5C5852]'}`} data-testid="mode-search">
                        <Search className="w-3 h-3 inline mr-1" strokeWidth={1.5} /> Prism User
                      </button>
                      <button onClick={() => setAddMode('ghost')} className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${addMode === 'ghost' ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#5C5852]'}`} data-testid="mode-ghost">
                        <Ghost className="w-3 h-3 inline mr-1" strokeWidth={1.5} /> Ghost Profile
                      </button>
                    </div>

                    {/* Role + Sub-circle selectors */}
                    <div className="flex gap-2">
                      <Select value={addRole} onValueChange={setAddRole}>
                        <SelectTrigger className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                          {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      {subCircles.length > 0 && (
                        <Select value={addSubCircle} onValueChange={setAddSubCircle}>
                          <SelectTrigger className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs"><SelectValue placeholder="Sub-circle" /></SelectTrigger>
                          <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                            <SelectItem value=" ">None</SelectItem>
                            {subCircles.map(sc => <SelectItem key={sc} value={sc}>{sc}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    {addMode === 'search' ? (
                      <div>
                        <Input value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search by name..." data-testid="member-search"
                          className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                        {searchResults.length > 0 && (
                          <div className="mt-2 max-h-40 overflow-auto space-y-1">
                            {searchResults.map(r => (
                              <button key={r.user_id} onClick={() => handleAddUser(r.user_id)} data-testid={`add-${r.user_id}`}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F4EFE7] transition-colors text-left">
                                <div className="w-6 h-6 rounded-lg bg-[#F4EFE7] flex items-center justify-center text-[10px] text-[#8C8882] overflow-hidden">
                                  {r.picture ? <img src={r.picture} alt="" className="w-full h-full object-cover" /> : r.display_name?.charAt(0)}
                                </div>
                                <span className="text-sm text-[#2D2A26]">{r.display_name}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Input value={ghostName} onChange={e => setGhostName(e.target.value)} placeholder="Name *" data-testid="ghost-name"
                          className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                        <Input type="date" value={ghostBirth} onChange={e => setGhostBirth(e.target.value)} placeholder="Birth date" data-testid="ghost-birth"
                          className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                        <div>
                          <Input type="time" value={ghostTime} onChange={e => setGhostTime(e.target.value)} placeholder="Birth time" data-testid="ghost-time"
                            className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                          <p className="text-[9px] text-[#8C8882] mt-1 leading-relaxed">
                            {ghostTime
                              ? <span className="text-[#2D9B2D]">Exact time improves accuracy significantly.</span>
                              : <span>Optional — but birth time is the single biggest factor in chart accuracy. Even an approximate time (e.g., "morning" or "around 3pm") is far better than none. Check birth certificates, baby books, or ask family.</span>
                            }
                          </p>
                        </div>
                        <div className="bg-[#F5C518]/8 border border-[#F5C518]/20 rounded-lg px-3 py-2">
                          <p className="text-[9px] text-[#2D2A26] font-medium mb-0.5">Why birth time matters</p>
                          <p className="text-[8px] text-[#5C5852] leading-relaxed">Birth time determines the Ascendant (rising sign) and house placements — which control how planetary forces express. Without it, Prism uses noon as a default, making Moon sign and house-dependent readings approximate.</p>
                        </div>
                        {/* Location */}
                        <div>
                          <button onClick={() => setShowMap(true)} data-testid="open-location-picker"
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED] text-left hover:border-[#2D2A26]/30 transition-colors">
                            <MapPin className="w-4 h-4 text-[#8C8882] flex-shrink-0" strokeWidth={1.5} />
                            {ghostLocation?.city ? (
                              <div>
                                <span className="text-sm text-[#2D2A26]">{ghostLocation.city}</span>
                                <span className="text-[10px] text-[#8C8882] ml-2">{ghostLocation.latitude}, {ghostLocation.longitude}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-[#8C8882]">Add birth location (optional)</span>
                            )}
                          </button>
                          <p className="text-[8px] text-[#8C8882] mt-1">Location + time together give the most accurate chart. Even a general region helps.</p>
                        </div>
                        <p className="text-[8px] text-[#8C8882]">This is a placeholder profile until they claim it.</p>
                        <Button onClick={handleAddGhost} className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-xs" data-testid="add-ghost-btn">
                          <Ghost className="w-3 h-3 mr-1" strokeWidth={1.5} /> Create Ghost Profile
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Member list */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 prism-shadow">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Members ({members.length})</p>
                <div className="space-y-2 max-h-96 overflow-auto">
                  {members.map(m => {
                    const roleInfo = ROLES.find(r => r.value === m.role) || ROLES[2];
                    const isEditing = editingId === m.member_id;
                    return (
                      <div key={m.member_id} className="py-2 border-b border-[#EAE5DD] last:border-0" data-testid={`member-${m.member_id}`}>
                        {isEditing ? (
                          <div className="space-y-2 animate-fade-in">
                            <Input value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} placeholder="Name" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                            <Input type="date" value={editData.birth_date || ''} onChange={e => setEditData({...editData, birth_date: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                            <Input type="time" value={editData.birth_time || ''} onChange={e => setEditData({...editData, birth_time: e.target.value})} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                            <Select value={editData.role || 'friend'} onValueChange={v => setEditData({...editData, role: v})}>
                              <SelectTrigger className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">{ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
                            </Select>
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-xs flex-1" onClick={async () => {
                                await api.editDeckMember(activeDeck, m.member_id, editData);
                                setEditingId(null); loadDeck(activeDeck); toast.success('Updated');
                              }}>Save</Button>
                              <Button size="sm" variant="outline" className="border-[#EAE5DD] rounded-lg text-xs" onClick={() => setEditingId(null)}>Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs ${m.is_ghost ? 'border-2 border-dashed border-[#8C8882] bg-[#F6F3ED] text-[#8C8882]' : 'border border-[#EAE5DD] bg-[#F4EFE7] text-[#8C8882]'}`}>
                              {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1">
                                <p className="text-sm font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                                {m.is_ghost && <Ghost className="w-3 h-3 text-[#8C8882]" strokeWidth={1.5} />}
                                {!m.is_ghost && <CheckCircle className="w-3 h-3 text-[#2D9B2D]" strokeWidth={1.5} />}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: roleInfo.color }} />
                                <span className="text-[10px] text-[#8C8882]">{roleInfo.label}</span>
                                {m.sub_circle && <span className="text-[10px] text-[#8C8882]">· {m.sub_circle}</span>}
                                {m.match_type && (
                                  <>
                                    <span className="text-[10px] text-[#EAE5DD]">·</span>
                                    <ArchetypeSymbol type={m.match_type} size={10} />
                                    <span className="text-[9px] text-[#8C8882]">{m.match_type}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-0.5">
                              {m.is_ghost && (
                                <>
                                  <button onClick={() => { setEditingId(m.member_id); setEditData({ name: m.display_name, birth_date: m.birth_date || '', birth_time: m.birth_time || '', role: m.role }); }}
                                    className="text-[#8C8882] hover:text-[#2D2A26] transition-colors p-1" title="Edit">
                                    <Pencil className="w-3 h-3" strokeWidth={1.5} />
                                  </button>
                                  <button onClick={async () => {
                                    try {
                                      const r = await api.inviteGhost(activeDeck, m.member_id);
                                      const url = `${window.location.origin}/invite/${r.invite_id}`;
                                      await navigator.clipboard.writeText(url);
                                      toast.success('Invite link copied!');
                                    } catch (e) { toast.error(e.message); }
                                  }} className="text-[#1E7FCB] hover:text-[#2D2A26] transition-colors p-1" title="Share invite">
                                    <Send className="w-3 h-3" strokeWidth={1.5} />
                                  </button>
                                </>
                              )}
                              <button onClick={() => handleRemove(m.member_id)} className="text-[#8C8882] hover:text-[#E40303] transition-colors p-1" title="Remove">
                                <X className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : decks.length === 0 ? (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-16 text-center prism-shadow">
            <Users className="w-12 h-12 text-[#8C8882] mx-auto mb-4" strokeWidth={1.5} />
            <h3 className="text-xl font-medium text-[#2D2A26] mb-2">No decks yet</h3>
            <p className="text-sm text-[#5C5852] mb-4">Create a deck to map your relationships.</p>
            <Button onClick={() => setShowCreate(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
              <Plus className="w-4 h-4" strokeWidth={1.5} /> Create Your First Deck
            </Button>
          </div>
        ) : null}

        {/* Location picker modal */}
        {showMap && (
          <LocationPicker
            value={ghostLocation}
            onChange={(loc) => { setGhostLocation(loc); setShowMap(false); }}
            onClose={() => setShowMap(false)}
          />
        )}
      </main>
    </div>
  );
}

/* ═══ COMPASS WHEEL — natal-chart-style circle ═══ */

function CompassWheel({ members, subCircles, center, onMemberClick }) {
  const size = 460;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 10;
  const innerR = 50;

  // Build sub-circle arcs
  const hasSubCircles = subCircles.length > 0;
  const unassigned = members.filter(m => !m.sub_circle || !subCircles.includes(m.sub_circle));
  const circleGroups = subCircles.map((name, i) => ({
    name,
    color: SUB_CIRCLE_COLORS[i % SUB_CIRCLE_COLORS.length],
    members: members.filter(m => m.sub_circle === name),
  }));
  if (unassigned.length > 0) {
    circleGroups.push({ name: '', color: '#8C8882', members: unassigned });
  }

  // Distribute arcs proportionally
  const totalMembers = Math.max(members.length, 1);
  let currentAngle = -90; // start at top

  const allPlaced = [];

  circleGroups.forEach((group) => {
    const proportion = group.members.length / totalMembers;
    const arcSpan = Math.max(proportion * 360, group.members.length > 0 ? 30 : 0);
    const startAngle = currentAngle;

    // Place members within this arc
    group.members.forEach((m, i) => {
      const memberAngle = startAngle + (arcSpan / (group.members.length + 1)) * (i + 1);
      const ringRadius = m.ring === 0 ? innerR + 50 : m.ring === 1 ? innerR + 110 : innerR + 160;
      const rad = (memberAngle * Math.PI) / 180;
      allPlaced.push({
        ...m,
        x: cx + ringRadius * Math.cos(rad),
        y: cy + ringRadius * Math.sin(rad),
        groupColor: group.color,
        groupName: group.name,
      });
    });

    currentAngle += arcSpan;
  });

  // Arc path helper
  function arcPath(cx, cy, r, startDeg, endDeg) {
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s);
    const y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e);
    const y2 = cy + r * Math.sin(e);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
  }

  // Sub-circle arc rendering
  let arcAngle = -90;
  const arcs = circleGroups.filter(g => g.name && g.members.length > 0).map((group) => {
    const proportion = group.members.length / totalMembers;
    const span = Math.max(proportion * 360, 30);
    const start = arcAngle;
    const end = arcAngle + span;
    arcAngle += span;
    return { ...group, start, end };
  });

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} data-testid="compass-wheel">
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full">
        {/* Outer circle */}
        <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="#EAE5DD" strokeWidth="2" />
        {/* Ring guides */}
        <circle cx={cx} cy={cy} r={innerR + 50} fill="none" stroke="#EAE5DD" strokeWidth="0.5" strokeDasharray="4,6" />
        <circle cx={cx} cy={cy} r={innerR + 110} fill="none" stroke="#EAE5DD" strokeWidth="0.5" strokeDasharray="4,6" />
        <circle cx={cx} cy={cy} r={innerR + 160} fill="none" stroke="#EAE5DD" strokeWidth="0.5" strokeDasharray="4,6" />
        {/* Inner circle */}
        <circle cx={cx} cy={cy} r={innerR} fill="#FAF8F4" stroke="#2D2A26" strokeWidth="2" />

        {/* Sub-circle arcs */}
        {arcs.map((arc, i) => (
          <g key={arc.name}>
            <path d={arcPath(cx, cy, outerR - 1, arc.start, arc.end)} fill="none" stroke={arc.color} strokeWidth="3" opacity="0.6" />
            {/* Arc label */}
            {(() => {
              const midAngle = ((arc.start + arc.end) / 2) * Math.PI / 180;
              const lx = cx + (outerR + 14) * Math.cos(midAngle);
              const ly = cy + (outerR + 14) * Math.sin(midAngle);
              return (
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill={arc.color} fontSize="9" fontFamily="monospace" fontWeight="600">
                  {arc.name}
                </text>
              );
            })()}
          </g>
        ))}
      </svg>

      {/* Center — You */}
      <div className="absolute flex flex-col items-center" style={{ left: cx - 20, top: cy - 20 }}>
        <div className="w-10 h-10 rounded-full border-2 border-[#2D2A26] bg-[#F4EFE7] flex items-center justify-center overflow-hidden">
          {center?.picture ? <img src={center.picture} alt="" className="w-full h-full object-cover" />
            : <span className="text-sm font-bold text-[#2D2A26]">{center?.display_name?.charAt(0) || '?'}</span>}
        </div>
      </div>

      {/* Members */}
      {allPlaced.map(m => {
        const roleInfo = ROLES.find(r => r.value === m.role);
        const borderColor = m.is_ghost ? '#8C8882' : (roleInfo?.color || '#8C8882');
        return (
          <button key={m.member_id} onClick={() => onMemberClick(m)}
            className="absolute flex flex-col items-center group transition-transform hover:scale-110 hover:z-20"
            style={{ left: m.x - 20, top: m.y - 20 }}
            data-testid={`compass-node-${m.member_id}`}>
            <div className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold ${m.is_ghost ? 'border-2 border-dashed' : 'border-2'}`}
              style={{ borderColor, backgroundColor: m.picture ? 'transparent' : '#F4EFE7', color: '#8C8882' }}>
              {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" />
                : <span>{m.display_name?.charAt(0)}</span>}
            </div>
            <span className="text-[7px] font-medium text-[#2D2A26] mt-0.5 max-w-[50px] truncate leading-tight">{m.display_name?.split(' ')[0]}</span>
            {m.is_ghost && <span className="text-[6px] text-[#8C8882] italic">{m.confidence === 'low' ? 'no birth time' : 'unclaimed'}</span>}
            {/* Tooltip */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#2D2A26] text-[#FAF8F4] text-[9px] px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
              <span>{m.display_name}</span>
              {m.match_type && <span className="ml-1 opacity-70">· {m.match_type}</span>}
              {m.is_ghost && <span className="ml-1 opacity-70">· Ghost</span>}
              {m.confidence === 'low' && <span className="ml-1 opacity-70">· Low confidence</span>}
            </div>
          </button>
        );
      })}
    </div>
  );
}
