import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Check, X, UserPlus, MessageCircle, Send, Sparkles, ShieldCheck, Heart, ChevronRight, Activity, Trash2 } from 'lucide-react';
import ArchetypeSymbol from '../components/ArchetypeSymbol';
import { toast } from 'sonner';

export default function Connections() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [accepted, setAccepted] = useState([]);
  const [pending, setPending] = useState([]); // incoming
  const [outgoing, setOutgoing] = useState([]); // outgoing (cancelable)
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [context, setContext] = useState(null);
  const [newMsg, setNewMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [defaultTab, setDefaultTab] = useState('messages');
  const [repairMode, setRepairMode] = useState(false);
  const [showReflect, setShowReflect] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const messagesEnd = useRef(null);

  const load = async () => {
    try {
      const [acc, pend, out, convs] = await Promise.all([
        api.getConnections('accepted'),
        api.getPendingConnections(),
        api.getConnections('pending').then(r => r.filter(c => c.from_user === user?.user_id)).catch(() => []),
        api.getConversations(),
      ]);
      setAccepted(acc);
      setPending(pend);
      setOutgoing(out);
      setConversations(convs);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // Auto-start conversation from ?to=userId
  useEffect(() => {
    const toUserId = searchParams.get('to');
    if (toUserId) {
      api.startConversation(toUserId).then(r => {
        setActiveConv(r.conversation_id);
        setDefaultTab('messages');
        load();
      }).catch(() => {});
    }
    if (searchParams.get('tab') === 'pending') setDefaultTab('pending');
  }, [searchParams]);

  useEffect(() => {
    if (activeConv) {
      api.getMessages(activeConv).then(setMessages);
      api.getConversationContext(activeConv).then(d => setContext(d.context)).catch(() => {});
      setRepairMode(false); setShowReflect(false);
      const interval = setInterval(() => api.getMessages(activeConv).then(setMessages), 5000);
      return () => clearInterval(interval);
    }
  }, [activeConv]);

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !activeConv) return;
    setSending(true);
    try {
      await api.sendMessage(activeConv, newMsg);
      setNewMsg('');
      const msgs = await api.getMessages(activeConv);
      setMessages(msgs);
    } catch (e) { toast.error(e.message); }
    finally { setSending(false); }
  };

  const handleAccept = async (connId) => { await api.acceptConnection(connId); toast.success('Accepted'); load(); };
  const handleDecline = async (connId) => { await api.declineConnection(connId); toast.success('Declined'); load(); };
  const handleCancel = async (connId) => { await api.cancelConnection(connId); toast.success('Request cancelled'); load(); };
  const handleDeleteConversation = async (convId) => {
    if (!window.confirm('Remove this conversation? Messages will be deleted.')) return;
    await api.deleteConversation(convId);
    if (activeConv === convId) setActiveConv(null);
    toast.success('Conversation removed');
    load();
  };

  const activeConvData = conversations.find(c => c.conversation_id === activeConv);

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="connections-page">
      <Navigation />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight mb-6 animate-fade-in">{t("connections_page.title")}</h1>

        <Tabs defaultValue={defaultTab}>
          <TabsList className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-lg p-1 mb-6">
            <TabsTrigger value="messages" className="rounded-md data-[state=active]:bg-[#FAF8F4] data-[state=active]:shadow-sm">
              Messages ({conversations.length})
            </TabsTrigger>
            <TabsTrigger value="connections" className="rounded-md data-[state=active]:bg-[#FAF8F4] data-[state=active]:shadow-sm">
              Connections ({accepted.length})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending" className="rounded-md data-[state=active]:bg-[#FAF8F4] data-[state=active]:shadow-sm">
              Pending ({pending.length + outgoing.length})
            </TabsTrigger>
          </TabsList>

          {/* Messages tab */}
          <TabsContent value="messages">
            <div className="grid grid-cols-[280px_1fr] gap-4 h-[600px]">
              {/* Conversation list */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl overflow-hidden">
                <div className="p-3 border-b border-[#EAE5DD]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Conversations</p>
                </div>
                <div className="overflow-auto h-[calc(100%-44px)]">
                  {conversations.length === 0 ? (
                    <p className="text-sm text-[#8C8882] p-4 text-center">{t('connections_page.no_conversations')}</p>
                  ) : conversations.map(c => (
                    <div key={c.conversation_id}
                      className={`flex items-center group border-b border-[#EAE5DD] transition-colors ${activeConv === c.conversation_id ? 'bg-[#F4EFE7]' : 'hover:bg-[#F4EFE7]/50'}`}>
                      <button onClick={() => setActiveConv(c.conversation_id)}
                        className="flex items-center gap-3 px-3 py-3 text-left flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882] flex-shrink-0">
                          {c.other_user?.picture ? <img src={c.other_user.picture} alt="" className="w-full h-full object-cover" /> : c.other_user?.display_name?.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#2D2A26] truncate">{c.other_user?.display_name}</p>
                          {c.last_message && <p className="text-[10px] text-[#8C8882] truncate">{c.last_message.content}</p>}
                        </div>
                      </button>
                      <button
                        onClick={() => handleDeleteConversation(c.conversation_id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 mr-1 text-[#8C8882] hover:text-[#E40303] flex-shrink-0"
                        title="Remove conversation"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat area */}
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl overflow-hidden flex flex-col">
                {activeConv && activeConvData ? (
                  <>
                    {/* ═══ HEADER: Wave Bar + Vibe Dot ═══ */}
                    <div className="px-4 py-2 border-b border-[#EAE5DD]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#EAE5DD] bg-[#F4EFE7] flex items-center justify-center text-xs text-[#8C8882]">
                            {activeConvData.other_user?.picture ? <img src={activeConvData.other_user.picture} alt="" className="w-full h-full object-cover" /> : activeConvData.other_user?.display_name?.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#2D2A26] cursor-pointer hover:underline" onClick={() => navigate(`/match/${activeConvData.other_user?.user_id}`)}>
                              {activeConvData.other_user?.display_name}
                            </p>
                            {context && (
                              <div className="flex items-center gap-1.5">
                                <ArchetypeSymbol type={context.match_type} size={10} />
                                <span className="text-[8px] text-[#8C8882]">{context.match_type}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Vibe Dot */}
                          {context?.vibe_label && (
                            <div className="group relative">
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-medium cursor-help" style={{ backgroundColor: context.vibe_color + '15', color: context.vibe_color }}>
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: context.vibe_color }} />
                                {context.vibe_label}
                              </span>
                              <div className="absolute right-0 top-full mt-1 bg-[#2D2A26] text-[#FAF8F4] text-[9px] px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-20 w-44 pointer-events-none">
                                {context.vibe_desc}
                              </div>
                            </div>
                          )}
                          {/* Repair toggle */}
                          {context?.needs_repair && (
                            <button onClick={() => setRepairMode(!repairMode)}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-mono transition-all ${repairMode ? 'bg-[#6B3FA0] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#8C8882]'}`}>
                              <ShieldCheck className="w-3 h-3" strokeWidth={1.5} /> Repair
                            </button>
                          )}
                          {/* Drawer toggle */}
                          {context && (
                            <button onClick={() => setShowDrawer(!showDrawer)} className="text-[#8C8882] hover:text-[#2D2A26] transition-colors">
                              <Activity className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      </div>
                      {/* Wave Bar */}
                      {context && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 flex gap-0.5 h-1 rounded-full overflow-hidden">
                            <div className="rounded-l-full" style={{ width: `${context.attraction}%`, backgroundColor: '#E40303' }} />
                            <div style={{ width: `${context.friction}%`, backgroundColor: '#FF8C00' }} />
                            <div className="rounded-r-full" style={{ width: `${context.stability}%`, backgroundColor: '#2D9B2D' }} />
                          </div>
                          <span className="text-[7px] font-mono px-1.5 py-0.5 rounded" style={{ backgroundColor: context.wave_color + '15', color: context.wave_color }}>
                            {context.wave_label}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* ═══ DYNAMIC DRAWER (slide from right) ═══ */}
                    {showDrawer && context && (
                      <div className="border-b border-[#EAE5DD] bg-[#F6F3ED] p-3 animate-fade-in">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">Dynamic Radar</p>
                          <button onClick={() => setShowDrawer(false)} className="text-[#8C8882]"><X className="w-3 h-3" strokeWidth={1.5} /></button>
                        </div>
                        {/* 3 main signals */}
                        <div className="grid grid-cols-3 gap-2 mb-2">
                          {[{ l: 'Heat', v: context.attraction, c: '#E40303' }, { l: 'Friction', v: context.friction, c: '#FF8C00' }, { l: 'Repair', v: context.repair, c: '#1E7FCB' }].map(s => (
                            <div key={s.l} className="text-center py-1.5 rounded-lg bg-[#FAF8F4]">
                              <div className="text-sm font-mono font-medium" style={{ color: s.c }}>{Math.round(s.v)}</div>
                              <div className="text-[7px] text-[#8C8882]">{s.l}</div>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[8px] mb-2">
                          <span className="text-[#8C8882]">Loop: <span className="text-[#2D2A26] capitalize">{context.loop_type?.replace(/_/g, ' ')}</span></span>
                          <span className={`font-mono ${context.loop_risk === 'High' ? 'text-[#E40303]' : context.loop_risk === 'Medium' ? 'text-[#FF8C00]' : 'text-[#2D9B2D]'}`}>Risk: {context.loop_risk}</span>
                        </div>
                        {/* Best move */}
                        <div className="p-2 rounded-lg bg-[#FAF8F4] border border-[#EAE5DD]">
                          <p className="text-[7px] font-mono uppercase text-[#8C8882] mb-0.5">Best move</p>
                          <p className="text-[10px] text-[#2D2A26]">{context.best_move}</p>
                        </div>
                      </div>
                    )}

                    {/* Repair mode banner */}
                    {repairMode && context?.repair_prompts?.length > 0 && (
                      <div className="px-4 py-2 bg-[#6B3FA0]/5 border-b border-[#6B3FA0]/10">
                        <p className="text-[8px] font-mono uppercase text-[#6B3FA0] mb-1">Repair guidance</p>
                        {context.repair_prompts.map((rp, i) => (
                          <p key={i} className="text-[10px] text-[#5C5852] mb-0.5">· {rp}</p>
                        ))}
                      </div>
                    )}

                    {/* Messages */}
                    <div className="flex-1 overflow-auto p-4 space-y-2">
                      {messages.length === 0 && context?.prompts?.length > 0 && (
                        <div className="text-center py-6">
                          <Sparkles className="w-5 h-5 text-[#8C8882] mx-auto mb-2" strokeWidth={1.5} />
                          <p className="text-[10px] text-[#8C8882] mb-3">Start with a prompt from your dynamic:</p>
                          <div className="space-y-1.5">
                            {context.prompts.map((p, i) => (
                              <button key={i} onClick={() => setNewMsg(p)}
                                className="block mx-auto px-3 py-1.5 rounded-lg bg-[#F4EFE7] text-[10px] text-[#5C5852] hover:bg-[#EAE5DD] transition-colors italic">
                                "{p}"
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {messages.length === 0 && !context && <p className="text-sm text-[#8C8882] text-center py-8">Start the conversation.</p>}
                      {messages.map(msg => {
                        const isMe = msg.sender_id === user?.user_id;
                        return (
                          <div key={msg.message_id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] rounded-xl px-3 py-2 ${isMe ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#2D2A26]'}`}>
                              <p className="text-sm">{msg.content}</p>
                              <p className={`text-[8px] mt-0.5 ${isMe ? 'text-[#FAF8F4]/40' : 'text-[#8C8882]'}`}>
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEnd} />
                    </div>

                    {/* Reflection prompt (after 5+ messages) */}
                    {messages.length >= 5 && !showReflect && (
                      <div className="px-4 py-2 border-t border-[#EAE5DD] bg-[#F4EFE7]/50">
                        <button onClick={() => setShowReflect(true)} className="text-[9px] text-[#8C8882] hover:text-[#2D2A26] transition-colors">
                          How did this conversation feel? →
                        </button>
                      </div>
                    )}
                    {showReflect && (
                      <div className="px-4 py-3 border-t border-[#EAE5DD] bg-[#F4EFE7]/50">
                        <p className="text-[9px] text-[#8C8882] mb-2">How did that feel?</p>
                        <div className="flex gap-2">
                          {[
                            { key: 'closer', label: 'Closer', color: '#2D9B2D' },
                            { key: 'energizing', label: 'Energizing', color: '#6B3FA0' },
                            { key: 'tense', label: 'Tense', color: '#FF8C00' },
                            { key: 'flat', label: 'Flat', color: '#8C8882' },
                          ].map(f => (
                            <button key={f.key} onClick={async () => {
                              await api.reflectConversation(activeConv, f.key);
                              setShowReflect(false);
                              toast.success('Reflection saved');
                            }}
                              className="px-2.5 py-1 rounded-full text-[10px] font-medium border transition-all hover:scale-105"
                              style={{ borderColor: f.color + '40', color: f.color, backgroundColor: f.color + '08' }}>
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Input + Check-in */}
                    <form onSubmit={handleSend} className="flex gap-2 p-3 border-t border-[#EAE5DD]">
                      {/* Check-in button */}
                      <button type="button" onClick={() => setNewMsg("Quick pulse: how are we right now? (1-5)")}
                        className="text-[#8C8882] hover:text-[#6B3FA0] transition-colors p-1.5" title="Send check-in">
                        <Heart className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <Input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder={t("connections_page.type_message")}
                        className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" />
                      <Button type="submit" disabled={sending || !newMsg.trim()} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">
                        <Send className="w-4 h-4" strokeWidth={1.5} />
                      </Button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-sm text-[#8C8882]">{t('connections_page.select_conversation')}</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Connections tab */}
          <TabsContent value="connections">
            {accepted.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
                <UserPlus className="w-8 h-8 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />
                <p className="text-[#5C5852]">{t('connections_page.no_connections')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {accepted.map(conn => (
                  <div key={conn.connection_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow flex items-center justify-between">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/match/${conn.other_user?.user_id}`)}>
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#EAE5DD]">
                        {conn.other_user?.picture ? <img src={conn.other_user.picture} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882]">{conn.other_user?.display_name?.charAt(0)}</div>}
                      </div>
                      <div>
                        <p className="font-medium text-[#2D2A26]">{conn.other_user?.display_name}</p>
                        <p className="text-sm text-[#5C5852]">{conn.other_user?.city || ''}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => { api.startConversation(conn.other_user?.user_id).then(r => { setActiveConv(r.conversation_id); setDefaultTab('messages'); }); }}
                      className="border-[#EAE5DD] rounded-lg gap-1">
                      <MessageCircle className="w-4 h-4" strokeWidth={1.5} /> Message
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Pending tab */}
          <TabsContent value="pending">
            {pending.length === 0 && outgoing.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
                <p className="text-[#5C5852]">{t('connections_page.no_pending')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Incoming requests */}
                {pending.length > 0 && (
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2 px-1">Incoming ({pending.length})</p>
                    <div className="space-y-3">
                      {pending.map(conn => (
                        <div key={conn.connection_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#EAE5DD]">
                              {conn.other_user?.picture ? <img src={conn.other_user.picture} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882]">{conn.other_user?.display_name?.charAt(0)}</div>}
                            </div>
                            <div>
                              <p className="font-medium text-[#2D2A26]">{conn.other_user?.display_name}</p>
                              {conn.message && <p className="text-sm text-[#5C5852] italic">"{conn.message}"</p>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleAccept(conn.connection_id)} className="bg-[#7ED321] text-[#2D2A26] hover:bg-[#7ED321]/80 rounded-lg gap-1">
                              <Check className="w-4 h-4" strokeWidth={1.5} /> Accept
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDecline(conn.connection_id)} className="border-[#EAE5DD] rounded-lg gap-1">
                              <X className="w-4 h-4" strokeWidth={1.5} />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Outgoing requests (cancelable) */}
                {outgoing.length > 0 && (
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-2 px-1">Sent by you ({outgoing.length})</p>
                    <div className="space-y-3">
                      {outgoing.map(conn => (
                        <div key={conn.connection_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 prism-shadow flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
                              {conn.other_user?.picture ? <img src={conn.other_user.picture} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882] text-sm">{conn.other_user?.display_name?.charAt(0)}</div>}
                            </div>
                            <div>
                              <p className="font-medium text-[#2D2A26] text-sm">{conn.other_user?.display_name}</p>
                              <p className="text-[10px] text-[#FF5A00]">Waiting for response…</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => handleCancel(conn.connection_id)}
                            className="border-[#EAE5DD] text-[#E40303] hover:border-[#E40303] rounded-lg text-xs gap-1">
                            <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Cancel
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
