import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Users, Target, Zap, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const THREAD_TEMPLATES = [
  { value: 'plan', label: 'Plan', icon: '01' },
  { value: 'decide', label: 'Decide', icon: '02' },
  { value: 'build', label: 'Build', icon: '03' },
  { value: 'resolve', label: 'Resolve', icon: '04' },
  { value: 'sync', label: 'Sync', icon: '05' },
  { value: 'share', label: 'Share', icon: '06' },
];

export default function Circles() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [circleName, setCircleName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]); // [{user_id, display_name, picture, city}]
  const [showCreate, setShowCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    api.getCircles().then(setCircles).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (searchQuery.length >= 1) {
      api.searchUsers(searchQuery).then(setSearchResults).catch(() => {});
    } else {
      api.searchUsers('').then(setSearchResults).catch(() => {});
    }
  }, [searchQuery]);

  const handleCreateCircle = async () => {
    if (!circleName.trim() || selectedMembers.length === 0) {
      toast.error('Name and at least one member required');
      return;
    }
    try {
      await api.createCircle(circleName, selectedMembers.map(m => m.user_id));
      toast.success('Circle created');
      setShowCreate(false);
      setCircleName('');
      setSelectedMembers([]);
      const c = await api.getCircles();
      setCircles(c);
    } catch (e) { toast.error(e.message); }
  };

  const toggleMember = (person) => {
    setSelectedMembers(prev =>
      prev.find(m => m.user_id === person.user_id)
        ? prev.filter(m => m.user_id !== person.user_id)
        : prev.length < 6 ? [...prev, person] : prev
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="circles-page">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight">
              Circles
            </h1>
            <p className="text-[#5C5852] mt-1">See how any group of 2–7 people actually moves together.</p>
          </div>
          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button data-testid="create-circle-btn" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg gap-2">
                <Plus className="w-4 h-4" strokeWidth={1.5} /> New Circle
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#FAF8F4] border-[#EAE5DD] rounded-2xl max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-normal">Create Circle</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Circle Name</Label>
                  <Input
                    data-testid="circle-name-input"
                    value={circleName}
                    onChange={e => setCircleName(e.target.value)}
                    placeholder="e.g., Core Friend Group"
                    className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"
                  />
                </div>

                {/* Selected members */}
                {selectedMembers.length > 0 && (
                  <div>
                    <Label className="text-xs text-[#8C8882] mb-2 block">Selected ({selectedMembers.length + 1} including you)</Label>
                    <div className="flex flex-wrap gap-2">
                      {selectedMembers.map(m => (
                        <button key={m.user_id} onClick={() => toggleMember(m)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2D2A26] text-[#FAF8F4] text-xs hover:bg-[#2D2A26]/80 transition-colors">
                          {m.display_name}
                          <span className="text-[#8C8882]">x</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium text-[#2D2A26] mb-2 block">Add anyone</Label>
                  <Input
                    data-testid="circle-search-input"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by name..."
                    className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg mb-2"
                    autoComplete="off"
                  />
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {searchResults.filter(r => !selectedMembers.find(m => m.user_id === r.user_id)).map(person => (
                      <button
                        key={person.user_id}
                        onClick={() => toggleMember(person)}
                        className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-[#EAE5DD] hover:border-[#2D2A26]/30 transition-colors text-left"
                      >
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] flex-shrink-0">
                          {person.picture ? (
                            <img src={person.picture} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                              {person.display_name?.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-[#2D2A26] truncate">{person.display_name}</p>
                          {person.city && <p className="text-[10px] text-[#8C8882]">{person.city}</p>}
                        </div>
                      </button>
                    ))}
                    {searchResults.length === 0 && searchQuery && (
                      <p className="text-xs text-[#8C8882] py-3 text-center">No one found</p>
                    )}
                  </div>
                </div>
                <Button
                  data-testid="confirm-create-circle"
                  onClick={handleCreateCircle}
                  className="w-full bg-[#2D2A26] text-[#FAF8F4] rounded-lg"
                  disabled={selectedMembers.length === 0}
                >
                  Create Circle ({selectedMembers.length + 1} members)
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : circles.length === 0 ? (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-10 prism-shadow">
            <div className="max-w-md mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-5">
                <Users className="w-7 h-7 text-[#8C8882]" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-medium text-[#2D2A26] mb-3">Group Dynamics Engine</h3>
              <p className="text-sm text-[#5C5852] mb-4 leading-relaxed">
                Circles compute group coherence and fault lines.
                Create a circle to see who stabilizes the group,
                who polarizes it, and where conflict will surface.
              </p>
              <div className="bg-[#F4EFE7] rounded-xl p-4 text-left space-y-2 mb-5">
                <p className="text-xs font-mono uppercase tracking-wider text-[#8C8882]">What you get</p>
                <p className="text-sm text-[#5C5852]">Group coherence score (stability + structural similarity)</p>
                <p className="text-sm text-[#5C5852]">Power imbalance index (force magnitude asymmetry)</p>
                <p className="text-sm text-[#5C5852]">Stability risk (max friction dyad + mean friction)</p>
              </div>
            </div>
          </div>
        ) : (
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
                <div
                  key={circle.circle_id}
                  className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow hover:-translate-y-1 hover:prism-shadow-md transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/circles/${circle.circle_id}`)}
                  data-testid={`circle-${circle.circle_id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-medium text-[#2D2A26]">{circle.name}</h3>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-[#EAE5DD] text-[#8C8882]">{circle.members?.length || 0} members</span>
                  </div>

                  {/* Member avatars */}
                  <div className="flex -space-x-2 mb-4">
                    {circle.members_info?.slice(0, 6).map((m) => (
                      <div key={m.user_id} className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#FAF8F4]">
                        {m.picture ? (
                          <img src={m.picture} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">{m.display_name?.charAt(0)}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Metrics with labels + numbers */}
                  {coh && (
                    <>
                      <div className="grid grid-cols-3 gap-3 text-center mb-4">
                        <div className="p-2.5 rounded-lg bg-[#F6F3ED] border border-[#EAE5DD]">
                          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(coh.group_coherence)}</div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">Coherence</div>
                          <div className="text-[10px] text-[#5C5852] mt-0.5">{coherenceLabel}</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#F6F3ED] border border-[#EAE5DD]">
                          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(coh.power_imbalance)}</div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">Imbalance</div>
                          <div className="text-[10px] text-[#5C5852] mt-0.5">{coh.power_imbalance < 20 ? 'Balanced' : coh.power_imbalance < 50 ? 'Some asymmetry' : 'Significant'}</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#F6F3ED] border border-[#EAE5DD]">
                          <div className="text-lg font-mono font-medium text-[#2D2A26]">{Math.round(coh.stability_risk)}</div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#8C8882]">Risk</div>
                          <div className="text-[10px] text-[#5C5852] mt-0.5">{riskLabel}</div>
                        </div>
                      </div>

                      {/* Fail condition */}
                      <div className="bg-[#F4EFE7] rounded-lg p-3 text-xs text-[#5C5852]">
                        <span className="font-mono uppercase tracking-wider text-[9px] text-[#8C8882]">Risk signal: </span>
                        {failsWhen}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
