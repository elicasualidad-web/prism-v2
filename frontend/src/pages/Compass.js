import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, ChevronRight, Heart, Users, Briefcase, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';

const ROLES = [
  { value: 'lover', label: 'Lover', icon: Heart, color: '#E40303' },
  { value: 'family', label: 'Family', icon: Users, color: '#6B3FA0' },
  { value: 'friend', label: 'Friend', icon: Users, color: '#1E7FCB' },
  { value: 'colleague', label: 'Colleague', icon: Briefcase, color: '#2D9B2D' },
  { value: 'friend_of_friend', label: 'Friend of Friend', icon: UserPlus, color: '#8C8882' },
];

const RING_LABELS = ['Inner Circle', 'Close', 'Outer'];
const RING_COLORS = ['#E40303', '#1E7FCB', '#8C8882'];

export default function Compass() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [deckData, setDeckData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [addRole, setAddRole] = useState('friend');

  const loadDecks = async () => {
    try {
      const d = await api.getDecks();
      setDecks(d);
      if (d.length > 0 && !activeDeck) setActiveDeck(d[0].deck_id);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadDeck = async (deckId) => {
    try {
      const d = await api.getDeck(deckId);
      setDeckData(d);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadDecks(); }, []);
  useEffect(() => { if (activeDeck) loadDeck(activeDeck); }, [activeDeck]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const r = await api.createDeck(newName.trim());
      setNewName('');
      setCreating(false);
      await loadDecks();
      setActiveDeck(r.deck_id);
      toast.success('Deck created');
    } catch (e) { toast.error(e.message); }
  };

  const handleDelete = async (deckId) => {
    try {
      await api.deleteDeck(deckId);
      setActiveDeck(null);
      setDeckData(null);
      loadDecks();
      toast.success('Deck deleted');
    } catch (e) { toast.error(e.message); }
  };

  const handleSearch = async (q) => {
    setSearchQ(q);
    if (q.length < 1) { setSearchResults([]); return; }
    try {
      const r = await api.searchUsers(q);
      setSearchResults(r);
    } catch (e) { console.error(e); }
  };

  const handleAddMember = async (userId) => {
    if (!activeDeck) return;
    try {
      await api.addDeckMember(activeDeck, userId, addRole);
      setSearchQ('');
      setSearchResults([]);
      setAddingMember(false);
      loadDeck(activeDeck);
      toast.success('Added to deck');
    } catch (e) { toast.error(e.message); }
  };

  const handleRemoveMember = async (userId) => {
    if (!activeDeck) return;
    try {
      await api.removeDeckMember(activeDeck, userId);
      loadDeck(activeDeck);
    } catch (e) { toast.error(e.message); }
  };

  const members = deckData?.members || [];

  // Compass layout — concentric rings
  const rings = [[], [], []]; // ring 0 = inner, 1 = close, 2 = outer
  members.forEach(m => {
    const ring = m.ring ?? 2;
    rings[Math.min(ring, 2)].push(m);
  });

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
            <p className="text-[#5C5852] mt-1">Map your relationships. See how your people orbit you.</p>
          </div>
          <Button onClick={() => setCreating(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2" data-testid="create-deck-btn">
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New Deck
          </Button>
        </div>

        {/* Create deck modal */}
        {creating && (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 mb-6 prism-shadow animate-fade-in">
            <div className="flex gap-3">
              <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Deck name (e.g., Inner Circle, Work Crew)"
                className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg" data-testid="deck-name-input"
                onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }} />
              <Button onClick={handleCreate} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg" data-testid="deck-create-submit">Create</Button>
              <Button variant="outline" onClick={() => setCreating(false)} className="border-[#EAE5DD] rounded-lg">Cancel</Button>
            </div>
          </div>
        )}

        {/* Deck tabs */}
        {decks.length > 0 && (
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {decks.map(d => (
              <button key={d.deck_id} onClick={() => setActiveDeck(d.deck_id)} data-testid={`deck-tab-${d.deck_id}`}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all whitespace-nowrap ${
                  activeDeck === d.deck_id
                    ? 'bg-[#2D2A26] text-[#FAF8F4] border-[#2D2A26]'
                    : 'bg-[#FAF8F4] text-[#5C5852] border-[#EAE5DD] hover:border-[#2D2A26]/30'
                }`}>
                {d.name} <span className="text-[10px] opacity-60 ml-1">{d.member_count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Active deck content */}
        {activeDeck && deckData ? (
          <div className="grid md:grid-cols-[1fr_320px] gap-6">
            {/* Left — Compass visualization */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow" data-testid="compass-view">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-[#2D2A26]">{deckData.name}</h2>
                <button onClick={() => handleDelete(activeDeck)} className="text-xs text-[#8C8882] hover:text-[#E40303] transition-colors" data-testid="delete-deck-btn">
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {members.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="w-10 h-10 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-sm text-[#5C5852]">Add people to see your compass.</p>
                </div>
              ) : (
                <CompassRings rings={rings} center={user} onMemberClick={(uid) => navigate(`/match/${uid}`)} />
              )}
            </div>

            {/* Right — Member list + Add */}
            <div className="space-y-4">
              {/* Add member */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 prism-shadow">
                <button onClick={() => setAddingMember(!addingMember)} className="flex items-center gap-2 text-sm font-medium text-[#2D2A26] w-full" data-testid="add-member-toggle">
                  <Plus className="w-4 h-4" strokeWidth={1.5} /> Add Person
                </button>
                {addingMember && (
                  <div className="mt-3 space-y-2 animate-fade-in">
                    <div className="flex gap-2">
                      <Input value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search by name..."
                        className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" data-testid="member-search" />
                      <Select value={addRole} onValueChange={setAddRole}>
                        <SelectTrigger className="w-32 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-xs" data-testid="role-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                          {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    {searchResults.length > 0 && (
                      <div className="max-h-40 overflow-auto space-y-1">
                        {searchResults.map(r => (
                          <button key={r.user_id} onClick={() => handleAddMember(r.user_id)} data-testid={`add-${r.user_id}`}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F4EFE7] transition-colors text-left">
                            <div className="w-6 h-6 rounded-lg bg-[#F4EFE7] flex items-center justify-center text-[10px] text-[#8C8882] overflow-hidden">
                              {r.picture ? <img src={r.picture} alt="" className="w-full h-full object-cover" /> : r.display_name?.charAt(0)}
                            </div>
                            <span className="text-sm text-[#2D2A26]">{r.display_name}</span>
                            {r.city && <span className="text-[10px] text-[#8C8882]">{r.city}</span>}
                          </button>
                        ))}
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
                    return (
                      <div key={m.user_id} className="flex items-center gap-2 py-2 border-b border-[#EAE5DD] last:border-0" data-testid={`member-${m.user_id}`}>
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                          {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : m.display_name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#2D2A26] truncate">{m.display_name}</p>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: roleInfo.color }} />
                            <span className="text-[10px] text-[#8C8882]">{roleInfo.label}</span>
                            {m.match_type && (
                              <>
                                <span className="text-[10px] text-[#EAE5DD]">·</span>
                                <ArchetypeSymbol type={m.match_type} size={10} />
                                <span className="text-[10px] text-[#8C8882]">{m.match_type}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button onClick={() => handleRemoveMember(m.user_id)} className="text-[#8C8882] hover:text-[#E40303] transition-colors p-1">
                          <X className="w-3 h-3" strokeWidth={1.5} />
                        </button>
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
            <p className="text-sm text-[#5C5852] mb-4">Create a deck to map your relationships on the Compass.</p>
            <Button onClick={() => setCreating(true)} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
              <Plus className="w-4 h-4" strokeWidth={1.5} /> Create Your First Deck
            </Button>
          </div>
        ) : null}
      </main>
    </div>
  );
}

const RING_LABELS = ['Inner Circle', 'Close', 'Outer'];
const RING_COLORS = ['#E40303', '#1E7FCB', '#8C8882'];

function CompassRings({ rings, center, onMemberClick }) {
  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const ringRadii = [80, 150, 210];

  const placeOnRing = (members, radius) => {
    return members.map((m, i) => {
      const angle = (i / Math.max(members.length, 1)) * 2 * Math.PI - Math.PI / 2;
      return { ...m, x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    });
  };

  const placed = rings.map((r, i) => placeOnRing(r, ringRadii[i]));

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} data-testid="compass-rings">
      {/* Ring circles */}
      {ringRadii.map((r, i) => (
        <div key={i} className="absolute rounded-full border border-dashed" style={{
          left: cx - r, top: cy - r, width: r * 2, height: r * 2,
          borderColor: RING_COLORS[i] + '25'
        }}>
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[8px] font-mono uppercase tracking-wider px-1.5 bg-[#FAF8F4]"
            style={{ color: RING_COLORS[i] + '80' }}>
            {RING_LABELS[i]}
          </span>
        </div>
      ))}

      {/* Center — You */}
      <div className="absolute flex flex-col items-center" style={{ left: cx - 24, top: cy - 24 }}>
        <div className="w-12 h-12 rounded-full border-2 border-[#2D2A26] bg-[#F4EFE7] flex items-center justify-center overflow-hidden">
          {center?.picture ? <img src={center.picture} alt="" className="w-full h-full object-cover" />
            : <span className="text-sm font-bold text-[#2D2A26]">{center?.display_name?.charAt(0) || center?.name?.charAt(0) || '?'}</span>}
        </div>
        <span className="text-[9px] font-medium text-[#2D2A26] mt-0.5">You</span>
      </div>

      {/* Members on rings */}
      {placed.flat().map(m => {
        const roleInfo = ROLES.find(r => r.value === m.role);
        return (
          <button key={m.user_id} onClick={() => onMemberClick(m.user_id)}
            className="absolute flex flex-col items-center group transition-transform hover:scale-110"
            style={{ left: m.x - 22, top: m.y - 22 }}
            data-testid={`compass-member-${m.user_id}`}>
            <div className="w-11 h-11 rounded-full border-2 overflow-hidden bg-[#F4EFE7] flex items-center justify-center"
              style={{ borderColor: roleInfo?.color || '#8C8882' }}>
              {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" />
                : <span className="text-xs font-bold text-[#8C8882]">{m.display_name?.charAt(0)}</span>}
            </div>
            <span className="text-[8px] font-medium text-[#2D2A26] mt-0.5 max-w-[50px] truncate">{m.display_name?.split(' ')[0]}</span>
            {/* Hover tooltip */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#2D2A26] text-[#FAF8F4] text-[9px] px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
              {m.display_name} · {roleInfo?.label}{m.match_type ? ` · ${m.match_type}` : ''}
            </div>
          </button>
        );
      })}
    </div>
  );
}

const RING_LABELS = ['Inner Circle', 'Close', 'Outer'];
const RING_COLORS = ['#E40303', '#1E7FCB', '#8C8882'];
