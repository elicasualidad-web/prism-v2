import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Messages() {
  const { conversationId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEnd = useRef(null);

  // Auto-start conversation if ?to=userId
  useEffect(() => {
    const toUserId = searchParams.get('to');
    if (toUserId && !conversationId) {
      api.startConversation(toUserId).then(r => {
        navigate(`/messages/${r.conversation_id}`, { replace: true });
      }).catch(() => {});
    }
  }, [searchParams, conversationId, navigate]);

  useEffect(() => {
    api.getConversations().then(setConversations).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (conversationId) {
      api.getMessages(conversationId).then(setMessages);
      const interval = setInterval(() => {
        api.getMessages(conversationId).then(setMessages);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [conversationId]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !conversationId) return;
    setSending(true);
    try {
      await api.sendMessage(conversationId, newMsg.trim());
      setNewMsg('');
      const msgs = await api.getMessages(conversationId);
      setMessages(msgs);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteConversation = async (convId) => {
    if (!window.confirm('Remove this conversation? Messages will be deleted.')) return;
    try {
      await api.deleteConversation(convId);
      if (conversationId === convId) navigate('/messages', { replace: true });
      const updated = await api.getConversations();
      setConversations(updated);
      toast.success('Conversation removed');
    } catch (e) { toast.error('Failed to remove conversation'); }
  };

  const activeConv = conversations.find(c => c.conversation_id === conversationId);

  return (
    <div className="min-h-screen bg-[#F6F3ED] flex flex-col" data-testid="messages-page">
      <Navigation />
      <div className="flex-1 flex max-w-6xl mx-auto w-full">
        {/* Sidebar */}
        <div className="w-80 border-r border-[#EAE5DD] bg-[#FAF8F4] p-4 hidden md:block">
          <h2 className="text-lg font-medium text-[#2D2A26] mb-4">
            Messages
          </h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-5 h-5 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="text-sm text-[#8C8882] text-center py-8">No conversations yet. Connect with someone first.</p>
          ) : (
            <div className="space-y-1">
              {conversations.map(conv => (
                <div
                  key={conv.conversation_id}
                  className={`group flex items-center gap-1 rounded-xl transition-colors ${
                    conversationId === conv.conversation_id
                      ? 'bg-[#F6F3ED] border border-[#EAE5DD]'
                      : 'hover:bg-[#F6F3ED]'
                  }`}
                >
                  <button
                    data-testid={`conv-${conv.conversation_id}`}
                    onClick={() => navigate(`/messages/${conv.conversation_id}`)}
                    className="flex items-center gap-3 p-3 flex-1 min-w-0 text-left"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD] flex-shrink-0">
                      {conv.other_user?.picture ? (
                        <img src={conv.other_user.picture} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">
                          {conv.other_user?.display_name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#2D2A26] truncate">{conv.other_user?.display_name}</p>
                      {conv.last_message && (
                        <p className="text-xs text-[#8C8882] truncate">{conv.last_message.content}</p>
                      )}
                    </div>
                  </button>
                  <button
                    onClick={() => handleDeleteConversation(conv.conversation_id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 mr-1 text-[#8C8882] hover:text-[#E40303] flex-shrink-0"
                    title="Remove conversation"
                    data-testid={`delete-conv-${conv.conversation_id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          {conversationId ? (
            <>
              {/* Chat header */}
              <div className="border-b border-[#EAE5DD] bg-[#FAF8F4] px-6 py-4 flex items-center gap-3">
                <button onClick={() => navigate('/messages')} className="md:hidden mr-2">
                  <ArrowLeft className="w-5 h-5 text-[#2D2A26]" strokeWidth={1.5} />
                </button>
                {activeConv && (
                  <>
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#EAE5DD]">
                      {activeConv.other_user?.picture ? (
                        <img src={activeConv.other_user.picture} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">
                          {activeConv.other_user?.display_name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-[#2D2A26] flex-1">{activeConv.other_user?.display_name}</span>
                    <button
                      onClick={() => handleDeleteConversation(conversationId)}
                      className="p-2 text-[#8C8882] hover:text-[#E40303] transition-colors ml-auto"
                      title="Remove conversation"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map(msg => (
                  <div
                    key={msg.message_id}
                    className={`flex ${msg.sender_id === user?.user_id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm ${
                        msg.sender_id === user?.user_id
                          ? 'bg-[#2D2A26] text-[#FAF8F4] rounded-br-md'
                          : 'bg-[#FAF8F4] border border-[#EAE5DD] text-[#2D2A26] rounded-bl-md'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={messagesEnd} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="border-t border-[#EAE5DD] bg-[#FAF8F4] px-6 py-4 flex gap-3">
                <Input
                  data-testid="message-input"
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-xl"
                />
                <Button
                  data-testid="send-message-btn"
                  type="submit"
                  disabled={sending || !newMsg.trim()}
                  className="bg-[#2D2A26] text-[#FAF8F4] rounded-xl px-4"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#8C8882]">Select a conversation to start messaging.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
