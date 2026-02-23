import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { ArrowLeft, Users, MessageSquare } from 'lucide-react';

export default function CircleDetail() {
  const { circleId } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCircle(circleId).then(setData).catch(() => navigate('/circles')).finally(() => setLoading(false));
  }, [circleId, navigate]);

  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data) return null;
  const circle = data.circle;
  const coh = circle.coherence;
  const members = circle.members_info || [];

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="circle-detail-page">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <button onClick={() => navigate('/circles')} className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-6 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back to Circles
        </button>

        {/* Header */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow mb-6 animate-fade-in">
          <h1 className="text-2xl font-medium text-[#2D2A26] mb-2">{circle.name}</h1>
          <p className="text-sm text-[#5C5852] mb-4">{members.length} people · Group dynamics computed</p>
          {/* Member row */}
          <div className="flex flex-wrap gap-3">
            {members.map(m => (
              <div key={m.user_id} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD]">
                  {m.picture ? <img src={m.picture} alt="" className="w-full h-full object-cover" /> : (
                    <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">{m.display_name?.charAt(0)}</div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#2D2A26]">{m.display_name}</p>
                  {m.pillars && (
                    <p className="text-[10px] text-[#8C8882]">
                      Close {Math.round(m.pillars.closeness)} · Friend {Math.round(m.pillars.friendship_pace)} · Build {Math.round(m.pillars.build_together)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {coh ? (
          <>
            {/* Group Scores */}
            <div className="grid md:grid-cols-3 gap-4 mb-6 animate-fade-in-delay-1">
              <ScoreCard label="Coherence" value={Math.round(coh.group_coherence)} desc={coh.group_coherence >= 70 ? 'Strong — this group holds together well' : coh.group_coherence >= 50 ? 'Moderate — works with effort' : 'Low — needs intentional structure'} color="#7ED321" />
              <ScoreCard label="Balance" value={Math.round(coh.power_imbalance)} desc={coh.power_imbalance < 20 ? 'Even — no one dominates' : coh.power_imbalance < 40 ? 'Slight asymmetry — manageable' : 'Uneven — one person likely sets the tone'} color="#6A00FF" inverted />
              <ScoreCard label="Tension Risk" value={Math.round(coh.stability_risk)} desc={coh.stability_risk >= 45 ? 'High — at least one pair runs hot' : coh.stability_risk >= 25 ? 'Moderate — friction exists but manageable' : 'Low — the group stays calm'} color="#FF5A00" inverted />
            </div>

            {/* Group averages */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-6 animate-fade-in-delay-2">
              <h3 className="text-lg font-medium text-[#2D2A26] mb-4">Group Averages</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Attraction', val: coh.mean_attraction, color: '#E40303' },
                  { label: 'Friction', val: coh.mean_friction, color: '#FF8C00' },
                  { label: 'Reconnection', val: coh.mean_repair, color: '#1E7FCB' },
                ].map(m => (
                  <div key={m.label} className="text-center p-3 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
                    <div className="text-xl font-mono font-medium text-[#2D2A26]">{Math.round(m.val)}</div>
                    <div className="h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden mt-2 mb-1">
                      <div className="h-full rounded-full" style={{ width: `${m.val}%`, backgroundColor: m.color }} />
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Relationships */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-6 animate-fade-in-delay-2">
              <h3 className="text-lg font-medium text-[#2D2A26] mb-4">Key Relationships</h3>
              <div className="space-y-4">
                {coh.strongest_bond && (
                  <EdgeCard label="Strongest Bond" desc="These two hold the group together." personA={coh.strongest_bond.person_a} personB={coh.strongest_bond.person_b} metrics={{ stability: coh.strongest_bond.stability, repair: coh.strongest_bond.repair, attraction: coh.strongest_bond.attraction }} color="#7ED321" />
                )}
                {coh.hottest_edge && (
                  <EdgeCard label="Hottest Edge" desc="This pair is most likely to clash." personA={coh.hottest_edge.person_a} personB={coh.hottest_edge.person_b} metrics={{ friction: coh.hottest_edge.friction, stability: coh.hottest_edge.stability, repair: coh.hottest_edge.repair }} color="#FF5A00" />
                )}
                {coh.weakest_repair && (
                  <EdgeCard label="Slowest Recovery" desc="When these two fight, it takes the longest to recover." personA={coh.weakest_repair.person_a} personB={coh.weakest_repair.person_b} metrics={{ repair: coh.weakest_repair.repair, friction: coh.weakest_repair.friction }} color="#E10098" />
                )}
              </div>
            </div>

            {/* Roles */}
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-6">
              <h3 className="text-lg font-medium text-[#2D2A26] mb-4">Who Does What</h3>
              <div className="grid md:grid-cols-2 gap-4 mb-5">
                {coh.stabilizer && (
                  <div className="p-4 rounded-xl bg-[#7ED321]/10 border border-[#7ED321]/30">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">The Anchor</p>
                    <p className="text-sm font-medium text-[#2D2A26]">{coh.stabilizer}</p>
                    <p className="text-xs text-[#5C5852] mt-1">Highest average steadiness with everyone. The person the group unconsciously relies on.</p>
                  </div>
                )}
                {coh.activator && (
                  <div className="p-4 rounded-xl bg-[#FF5A00]/10 border border-[#FF5A00]/30">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-1">The Spark</p>
                    <p className="text-sm font-medium text-[#2D2A26]">{coh.activator}</p>
                    <p className="text-xs text-[#5C5852] mt-1">Highest average tension with everyone. Energizes the group — but also triggers it.</p>
                  </div>
                )}
              </div>

              {/* Per-member stability/friction bars */}
              {coh.member_roles && (
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Each Person's Role</p>
                  <div className="space-y-2">
                    {coh.member_roles.map((mr, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-sm text-[#2D2A26] w-28 truncate font-medium">{mr.name}</span>
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[9px] text-[#8C8882] w-10 text-right">Steady</span>
                          <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#7ED321]" style={{ width: `${mr.avg_stability}%` }} />
                          </div>
                          <span className="text-[9px] font-mono text-[#5C5852] w-5">{Math.round(mr.avg_stability)}</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[9px] text-[#8C8882] w-10 text-right">Tension</span>
                          <div className="flex-1 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#FF5A00]" style={{ width: `${mr.avg_friction}%` }} />
                          </div>
                          <span className="text-[9px] font-mono text-[#5C5852] w-5">{Math.round(mr.avg_friction)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* What to watch */}
            <div className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-2xl p-6 mb-6">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2">How This Group Fails</p>
              <p className="text-sm text-[#2D2A26]">
                {coh.stability_risk >= 45
                  ? `The tension between ${coh.hottest_edge?.person_a || 'two members'} and ${coh.hottest_edge?.person_b || 'another'} is the fault line. If it escalates without the rest of the group mediating, the whole circle splits around it.`
                  : coh.power_imbalance >= 35
                  ? `${coh.activator || 'One person'} sets the emotional temperature for everyone. If they withdraw or dominate, the group loses its center.`
                  : `This group can drift into comfortable autopilot. Without someone initiating real conversations, the connection slowly thins.`
                }
              </p>
            </div>

            {/* Threads */}
            {data.threads && data.threads.length > 0 && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow" data-testid="circle-threads">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
                  <h3 className="text-sm font-medium text-[#2D2A26]">Threads</h3>
                </div>
                <div className="space-y-2">
                  {data.threads.map(t => (
                    <button key={t.thread_id} onClick={() => navigate(`/threads/${t.thread_id}`)} data-testid={`thread-${t.thread_id}`}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED] hover:bg-[#EAE5DD]/50 transition-colors text-left">
                      <div>
                        <p className="text-sm font-medium text-[#2D2A26]">{t.goal}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-mono uppercase text-[#8C8882]">{t.template}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${t.status === 'active' ? 'bg-[#7ED321]/30 text-[#2D9B2D]' : 'bg-[#EAE5DD] text-[#8C8882]'}`}>{t.status}</span>
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-[#8C8882] rotate-180" strokeWidth={1.5} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
            <Users className="w-8 h-8 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-[#5C5852]">Not enough members with profiles to compute group dynamics.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function ScoreCard({ label, value, desc, color, inverted }) {
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow text-center">
      <div className="text-3xl font-mono font-medium text-[#2D2A26] mb-1">{value}</div>
      <div className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">{label}</div>
      <p className="text-xs text-[#5C5852]">{desc}</p>
    </div>
  );
}

function EdgeCard({ label, desc, personA, personB, metrics, color }) {
  return (
    <div className="p-4 rounded-xl border border-[#EAE5DD] bg-[#F6F3ED]">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">{label}</p>
          <p className="text-sm font-medium text-[#2D2A26]">{personA} + {personB}</p>
        </div>
        <div className="flex gap-2">
          {Object.entries(metrics).map(([k, v]) => (
            <div key={k} className="text-center">
              <div className="text-xs font-mono text-[#2D2A26]">{Math.round(v)}</div>
              <div className="text-[8px] text-[#8C8882] capitalize">{k === 'attraction' ? 'Pull' : k === 'friction' ? 'Tension' : k === 'stability' ? 'Steady' : k}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-[#5C5852]">{desc}</p>
    </div>
  );
}
