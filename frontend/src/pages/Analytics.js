import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Globe, Users, Eye, Clock, TrendingUp, Link2, BarChart2, RefreshCw, Wifi, MessageSquare, Trash2, Check, Bug, Lightbulb, Palette, Star } from 'lucide-react';

const API = process.env.REACT_APP_BACKEND_URL;

const LANG_NAMES = { en: 'English', es: 'Español', pt: 'Português', de: 'Deutsch', ar: 'العربية', he: 'עברית', ja: '日本語', zh: '中文' };

function CSSBar({ value, max, color = '#2D2A26', height = 6 }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex-1 bg-[#EAE5DD] rounded-full overflow-hidden" style={{ height }}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color = '#2D2A26' }) {
  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-5 prism-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + '15' }}>
          <Icon className="w-4.5 h-4.5" strokeWidth={1.5} style={{ color }} />
        </div>
        {sub && <span className="text-[9px] font-mono text-[#8C8882] uppercase tracking-wider">{sub}</span>}
      </div>
      <p className="text-2xl font-mono font-medium text-[#2D2A26] mb-0.5">{value}</p>
      <p className="text-xs text-[#8C8882]">{label}</p>
    </div>
  );
}

function TrendChart({ data, color = '#2D2A26', label }) {
  if (!data?.length) return <div className="flex items-center justify-center h-20 text-[10px] text-[#8C8882]">No data yet</div>;
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div>
      {/* Bars */}
      <div className="flex items-end gap-0.5 h-20 mb-1">
        {data.map((d, i) => {
          const h = Math.max((d.count / max) * 80, d.count > 0 ? 3 : 0);
          return (
            <div key={i} className="flex-1 group relative">
              <div className="rounded-sm w-full transition-all duration-300 cursor-default" style={{ height: h, backgroundColor: color, opacity: 0.7 + (i / data.length) * 0.3 }} />
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-[#2D2A26] text-[#FAF8F4] text-[8px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10">
                {d.date?.slice(5)}: {d.count}
              </div>
            </div>
          );
        })}
      </div>
      {/* X-axis labels (first + last) */}
      <div className="flex justify-between text-[8px] text-[#8C8882] font-mono">
        <span>{data[0]?.date?.slice(5)}</span>
        <span className="text-center text-[#8C8882]">{label}</span>
        <span>{data[data.length - 1]?.date?.slice(5)}</span>
      </div>
    </div>
  );
}

function FunnelStep({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-[#2D2A26]">{label}</span>
        <span className="text-xs font-mono text-[#5C5852]">{count} <span className="text-[#8C8882]">({pct}%)</span></span>
      </div>
      <div className="h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [days, setDays] = useState(30);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [feedbackFilter, setFeedbackFilter] = useState('all');

  const key = searchParams.get('key');

  const fetchData = async () => {
    if (!key) { setError('Missing key'); setLoading(false); return; }
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/admin/analytics?key=${key}&days=${days}`);
      if (r.status === 403) { setError('Invalid key'); setLoading(false); return; }
      if (!r.ok) throw new Error('Failed');
      const d = await r.json();
      setData(d);
      setLastRefresh(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [days, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDeleteFeedback = async (feedbackId) => {
    await fetch(`${API}/api/admin/feedback/${feedbackId}?key=${key}`, { method: 'DELETE' });
    setData(prev => prev ? { ...prev, feedback: prev.feedback.filter(f => f.feedback_id !== feedbackId) } : prev);
  };

  const handleMarkRead = async (feedbackId) => {
    await fetch(`${API}/api/admin/feedback/${feedbackId}/read?key=${key}`, { method: 'PATCH' });
    setData(prev => prev ? { ...prev, feedback: prev.feedback.map(f => f.feedback_id === feedbackId ? { ...f, read: true } : f) } : prev);
  };

  if (error) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="text-center">
        <p className="text-2xl font-light text-[#2D2A26] mb-2">Access Denied</p>
        <p className="text-sm text-[#8C8882]">{error}</p>
      </div>
    </div>
  );

  if (loading && !data) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const ov = data?.overview || {};
  const funnel = data?.invite_funnel || {};
  const maxCountry = Math.max(...(data?.countries || []).map(c => c.count), 1);
  const maxPage = Math.max(...(data?.top_pages || []).map(p => p.count), 1);
  const maxLang = Math.max(...(data?.languages || []).map(l => l.count), 1);

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      {/* Header */}
      <div className="bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 bg-[#2D2A26] rounded-md flex items-center justify-center">
                <BarChart2 className="w-3.5 h-3.5 text-[#FAF8F4]" strokeWidth={1.5} />
              </div>
              <span className="text-sm font-medium tracking-[0.15em] uppercase text-[#2D2A26] font-mono">Prism Analytics</span>
            </div>
            <div className="flex items-center gap-1 ml-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#2D9B2D] animate-pulse" />
              <span className="text-[9px] font-mono text-[#8C8882]">{ov.online_now || 0} online now</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-[9px] text-[#8C8882] font-mono">
              Last: {lastRefresh.toLocaleTimeString()}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[#EAE5DD] overflow-hidden">
              {[7, 30, 90].map(d => (
                <button key={d} onClick={() => setDays(d)}
                  className={`px-2.5 py-1 text-[10px] font-mono transition-colors ${days === d ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'text-[#5C5852] hover:bg-[#F4EFE7]'}`}>
                  {d}d
                </button>
              ))}
            </div>
            <button onClick={fetchData} disabled={loading}
              className="p-1.5 text-[#8C8882] hover:text-[#2D2A26] transition-colors">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Real Users" value={ov.total_users || 0} sub="registered" color="#2D2A26" />
          <StatCard icon={Eye} label="Total Page Views" value={(ov.total_pageviews || 0).toLocaleString()} sub="all time" color="#E40303" />
          <StatCard icon={Clock} label="Avg Pages / Session" value={ov.avg_pages_per_session || 0} sub={`${(ov.total_sessions || 0).toLocaleString()} sessions`} color="#FF5A00" />
          <StatCard icon={Wifi} label="Online Right Now" value={ov.online_now || 0} sub="last 5 min" color="#2D9B2D" />
        </div>

        {/* Trend Charts */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Page Views — {days}d</p>
              <span className="text-xs font-mono text-[#2D2A26]">{(data?.daily_pageviews || []).reduce((s, d) => s + d.count, 0)} total</span>
            </div>
            <TrendChart data={data?.daily_pageviews} color="#E40303" label="page views" />
          </div>

          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">New Users — {days}d</p>
              <span className="text-xs font-mono text-[#2D2A26]">{(data?.daily_users || []).reduce((s, d) => s + d.count, 0)} total</span>
            </div>
            <TrendChart data={data?.daily_users} color="#2D2A26" label="new users" />
          </div>
        </div>

        {/* Invite Funnel */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-5">Invite Conversion Funnel</p>
          <div className="max-w-lg">
            <FunnelStep label="Ghost profiles created" count={funnel.ghosts_created || 0} total={funnel.ghosts_created || 1} color="#2D2A26" />
            <FunnelStep label="Invite links sent" count={funnel.invites_sent || 0} total={funnel.ghosts_created || 1} color="#FF5A00" />
            <FunnelStep label="Invite links opened" count={funnel.invites_opened || 0} total={funnel.ghosts_created || 1} color="#FFD400" />
            <FunnelStep label="Profiles claimed (joined)" count={funnel.claimed || 0} total={funnel.ghosts_created || 1} color="#2D9B2D" />
          </div>
          <div className="flex gap-6 mt-4 pt-4 border-t border-[#EAE5DD]">
            <div>
              <p className="text-lg font-mono font-medium text-[#2D2A26]">{funnel.ghosts_created > 0 ? Math.round((funnel.claimed / funnel.ghosts_created) * 100) : 0}%</p>
              <p className="text-[9px] text-[#8C8882]">Ghost → Claimed</p>
            </div>
            <div>
              <p className="text-lg font-mono font-medium text-[#2D2A26]">{funnel.invites_opened > 0 ? Math.round((funnel.claimed / funnel.invites_opened) * 100) : 0}%</p>
              <p className="text-[9px] text-[#8C8882]">Opened → Claimed</p>
            </div>
          </div>
        </div>

        {/* Geography + Cities */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Countries */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Users by Country</p>
            </div>
            {data?.countries?.length ? (
              <div className="space-y-2.5">
                {data.countries.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-[#2D2A26] w-28 truncate">{c.country || 'Unknown'}</span>
                    <CSSBar value={c.count} max={maxCountry} color={`hsl(${(i * 37) % 360}, 60%, 50%)`} />
                    <span className="text-[10px] font-mono text-[#5C5852] w-8 text-right">{c.count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#8C8882] text-center py-4">No geo data yet</p>}
          </div>

          {/* Cities */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Top Cities</p>
            </div>
            {data?.cities?.length ? (
              <div className="space-y-2.5">
                {data.cities.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-28 min-w-0">
                      <p className="text-xs text-[#2D2A26] truncate">{c.city}</p>
                      <p className="text-[8px] text-[#8C8882] truncate">{c.country}</p>
                    </div>
                    <CSSBar value={c.count} max={Math.max(...(data?.cities || []).map(x => x.count), 1)} color="#1E7FCB" />
                    <span className="text-[10px] font-mono text-[#5C5852] w-6 text-right">{c.count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#8C8882] text-center py-4">No city data yet</p>}
          </div>
        </div>

        {/* Top Pages + Language Distribution */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Top Pages */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center gap-2 mb-4">
              <Link2 className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Top Pages ({days}d)</p>
            </div>
            {data?.top_pages?.length ? (
              <div className="space-y-2.5">
                {data.top_pages.map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-[#2D2A26] w-32 truncate font-mono">{p.path}</span>
                    <CSSBar value={p.count} max={maxPage} color="#6A00FF" />
                    <span className="text-[10px] font-mono text-[#5C5852] w-8 text-right">{p.count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#8C8882] text-center py-4">No page data yet</p>}
          </div>

          {/* Language distribution */}
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">User Languages</p>
            </div>
            {data?.languages?.length ? (
              <div className="space-y-2.5">
                {data.languages.map((l, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-[#2D2A26] w-20 truncate">{LANG_NAMES[l.lang] || l.lang}</span>
                    <CSSBar value={l.count} max={maxLang} color={['#E40303','#FF5A00','#FFD400','#2D9B2D','#1E7FCB','#6A00FF','#E10098','#2D2A26'][i % 8]} />
                    <span className="text-[10px] font-mono text-[#5C5852] w-6 text-right">{l.count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#8C8882] text-center py-4">No language data yet</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-4">
          <p className="text-[9px] font-mono text-[#8C8882] uppercase tracking-wider">
            Prism Analytics · {ov.total_celebs || 0} celebrity profiles · Data updated live
          </p>
        </div>

        {/* Beta Feedback Section */}
        {(() => {
          const RATING_EMOJIS = ['', '😞', '😕', '😐', '🙂', '🤩'];
          const CATEGORY_COLORS = { bug: '#E40303', feature: '#FFD400', ux: '#6A00FF', general: '#2D2A26' };
          const CATEGORY_ICONS = { bug: Bug, feature: Lightbulb, ux: Palette, general: MessageSquare };
          const feedbackItems = (data?.feedback || []).filter(f => feedbackFilter === 'all' || f.category === feedbackFilter);
          const unread = (data?.feedback || []).filter(f => !f.read).length;

          return (
            <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-[#8C8882]" strokeWidth={1.5} />
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Beta Feedback</p>
                  {unread > 0 && <span className="bg-[#E40303] text-[#FAF8F4] text-[8px] font-mono px-1.5 py-0.5 rounded-full">{unread} new</span>}
                  <span className="text-[9px] text-[#8C8882] font-mono">({(data?.feedback || []).length} total)</span>
                </div>
                <div className="flex gap-0.5 rounded-lg border border-[#EAE5DD] overflow-hidden">
                  {['all', 'bug', 'feature', 'ux', 'general'].map(f => (
                    <button key={f} onClick={() => setFeedbackFilter(f)}
                      className={`px-2.5 py-1 text-[9px] font-mono capitalize transition-colors ${feedbackFilter === f ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'text-[#5C5852] hover:bg-[#F4EFE7]'}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {feedbackItems.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-[#8C8882]">No feedback yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
                  {feedbackItems.map(f => {
                    const CatIcon = CATEGORY_ICONS[f.category] || MessageSquare;
                    const catColor = CATEGORY_COLORS[f.category] || '#2D2A26';
                    return (
                      <div key={f.feedback_id}
                        className={`border rounded-xl p-4 transition-all ${f.read ? 'border-[#EAE5DD] bg-[#FAFAF8]' : 'border-[#2D2A26]/20 bg-[#FAF8F4] shadow-sm'}`}>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: catColor + '15' }}>
                              <CatIcon className="w-3.5 h-3.5" style={{ color: catColor }} strokeWidth={1.5} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-[#2D2A26] truncate">{f.user_name}</span>
                                {!f.read && <span className="w-1.5 h-1.5 rounded-full bg-[#E40303] flex-shrink-0" />}
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[8px] text-[#8C8882] font-mono capitalize">{f.category}</span>
                                {f.rating && <span className="text-[10px]">{RATING_EMOJIS[f.rating]}</span>}
                                {f.user_email && <span className="text-[8px] text-[#8C8882] font-mono">{f.user_email}</span>}
                                {f.page && <span className="text-[8px] text-[#8C8882] font-mono truncate max-w-[120px]">{f.page}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[8px] text-[#8C8882] font-mono">{f.timestamp?.slice(0, 10)}</span>
                            {!f.read && (
                              <button onClick={() => handleMarkRead(f.feedback_id)}
                                className="p-1 text-[#8C8882] hover:text-[#2D9B2D] transition-colors" title="Mark as read">
                                <Check className="w-3 h-3" strokeWidth={2} />
                              </button>
                            )}
                            <button onClick={() => handleDeleteFeedback(f.feedback_id)}
                              className="p-1 text-[#8C8882] hover:text-[#E40303] transition-colors" title="Delete">
                              <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[#2D2A26] leading-relaxed ml-9 whitespace-pre-wrap">{f.message}</p>
                        {/* Screenshot thumbnails */}
                        {f.screenshots?.length > 0 && (
                          <div className="flex gap-2 mt-3 ml-9 flex-wrap">
                            {f.screenshots.map((src, si) => (
                              <a key={si} href={src} target="_blank" rel="noreferrer" title="View screenshot">
                                <img src={src} alt={`screenshot ${si + 1}`}
                                  className="w-20 h-14 object-cover rounded-lg border border-[#EAE5DD] hover:border-[#2D2A26]/40 transition-colors cursor-pointer" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

      </div>
    </div>
  );
}
