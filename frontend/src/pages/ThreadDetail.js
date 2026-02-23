import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, Send, Plus, CheckCircle, Circle, BarChart2, ListTodo } from 'lucide-react';
import { toast } from 'sonner';

const TEMPLATE_LABELS = {
  plan: 'Plan', decide: 'Decide', build: 'Build',
  resolve: 'Resolve', sync: 'Sync', share: 'Share',
};

export default function ThreadDetail() {
  const { threadId } = useParams();
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showPollForm, setShowPollForm] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');

  const load = async () => {
    try {
      const d = await api.getThread(threadId);
      setData(d);
    } catch (e) {
      toast.error('Failed to load thread');
      navigate(-1);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [threadId]);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await api.sendThreadMessage(threadId, message);
      setMessage('');
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSending(false); }
  };

  const createPoll = async () => {
    const opts = pollOptions.filter(o => o.trim());
    if (!pollQuestion.trim() || opts.length < 2) return;
    try {
      await api.createPoll(threadId, { question: pollQuestion, options: opts });
      setPollQuestion('');
      setPollOptions(['', '']);
      setShowPollForm(false);
      load();
      toast.success('Poll created');
    } catch (e) { toast.error(e.message); }
  };

  const votePoll = async (pollId, optIdx) => {
    try {
      await api.votePoll(pollId, optIdx);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const addTask = async () => {
    if (!taskTitle.trim()) return;
    try {
      await api.createTask(threadId, { title: taskTitle });
      setTaskTitle('');
      setShowTaskForm(false);
      load();
      toast.success('Task added');
    } catch (e) { toast.error(e.message); }
  };

  const toggleTask = async (taskId, currentStatus) => {
    const next = currentStatus === 'done' ? 'todo' : 'done';
    try {
      await api.updateTask(taskId, { status: next });
      load();
    } catch (e) { toast.error(e.message); }
  };

  if (loading || !data) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { thread, messages, polls, tasks } = data;
  const tpl = thread.template;

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="thread-detail-page">
      <Navigation />
      <main className="max-w-3xl mx-auto px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-6 transition-colors" data-testid="thread-back-btn">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
        </button>

        {/* Thread header */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 prism-shadow mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#F4EFE7] text-[#8C8882]">{TEMPLATE_LABELS[tpl] || tpl}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${thread.status === 'active' ? 'bg-[#7ED321] text-[#2D2A26]' : 'bg-[#EAE5DD] text-[#8C8882]'}`}>{thread.status}</span>
          </div>
          <h1 className="text-2xl font-normal text-[#2D2A26]" data-testid="thread-goal">{thread.goal}</h1>
        </div>

        {/* Polls section (for 'decide' template) */}
        {(tpl === 'decide' || polls.length > 0) && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26]">Polls</span>
              </div>
              {tpl === 'decide' && (
                <button onClick={() => setShowPollForm(!showPollForm)} className="text-xs text-[#5C5852] hover:text-[#2D2A26] transition-colors" data-testid="add-poll-btn">
                  <Plus className="w-4 h-4 inline" strokeWidth={1.5} /> Add Poll
                </button>
              )}
            </div>
            {showPollForm && (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 mb-3 space-y-2">
                <Input value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} placeholder="Poll question..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" data-testid="poll-question-input" />
                {pollOptions.map((opt, i) => (
                  <Input key={i} value={opt} onChange={e => { const n = [...pollOptions]; n[i] = e.target.value; setPollOptions(n); }}
                    placeholder={`Option ${i + 1}`} className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" data-testid={`poll-option-${i}`} />
                ))}
                <div className="flex gap-2">
                  <button onClick={() => setPollOptions([...pollOptions, ''])} className="text-xs text-[#5C5852] hover:text-[#2D2A26]">+ Add option</button>
                  <Button onClick={createPoll} size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg text-xs ml-auto" data-testid="create-poll-btn">Create Poll</Button>
                </div>
              </div>
            )}
            {polls.map(poll => (
              <div key={poll.poll_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 mb-3" data-testid={`poll-${poll.poll_id}`}>
                <p className="text-sm font-medium text-[#2D2A26] mb-3">{poll.question}</p>
                <div className="space-y-2">
                  {poll.options.map((opt, i) => {
                    const totalVotes = poll.options.reduce((s, o) => s + o.votes.length, 0);
                    const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                    const voted = opt.votes.includes(user?.user_id);
                    return (
                      <button key={i} onClick={() => votePoll(poll.poll_id, i)} data-testid={`vote-option-${i}`}
                        className={`w-full text-left rounded-lg px-3 py-2 text-sm border transition-all relative overflow-hidden ${voted ? 'border-[#2D2A26] bg-[#2D2A26]/5' : 'border-[#EAE5DD] hover:border-[#2D2A26]/30'}`}>
                        <div className="absolute inset-y-0 left-0 bg-[#2D2A26]/10 transition-all" style={{ width: `${pct}%` }} />
                        <div className="relative flex justify-between">
                          <span className="text-[#2D2A26]">{opt.text}</span>
                          <span className="text-[#8C8882] text-xs">{opt.votes.length} ({pct}%)</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tasks section (for 'build' template) */}
        {(tpl === 'build' || tasks.length > 0) && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-[#8C8882]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#2D2A26]">Tasks</span>
                <span className="text-[10px] text-[#8C8882]">{tasks.filter(t => t.status === 'done').length}/{tasks.length} done</span>
              </div>
              {tpl === 'build' && (
                <button onClick={() => setShowTaskForm(!showTaskForm)} className="text-xs text-[#5C5852] hover:text-[#2D2A26] transition-colors" data-testid="add-task-btn">
                  <Plus className="w-4 h-4 inline" strokeWidth={1.5} /> Add Task
                </button>
              )}
            </div>
            {showTaskForm && (
              <div className="flex gap-2 mb-3">
                <Input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="New task..." className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm flex-1" data-testid="task-title-input"
                  onKeyDown={e => { if (e.key === 'Enter') addTask(); }} />
                <Button onClick={addTask} size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg" data-testid="create-task-btn">Add</Button>
              </div>
            )}
            <div className="space-y-1.5">
              {tasks.map(task => (
                <button key={task.task_id} onClick={() => toggleTask(task.task_id, task.status)} data-testid={`task-${task.task_id}`}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] hover:bg-[#F4EFE7] transition-colors text-left">
                  {task.status === 'done'
                    ? <CheckCircle className="w-4 h-4 text-[#2D9B2D] flex-shrink-0" strokeWidth={1.5} />
                    : <Circle className="w-4 h-4 text-[#8C8882] flex-shrink-0" strokeWidth={1.5} />}
                  <span className={`text-sm ${task.status === 'done' ? 'text-[#8C8882] line-through' : 'text-[#2D2A26]'}`}>{task.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages / Discussion */}
        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl overflow-hidden prism-shadow">
          <div className="px-4 py-3 border-b border-[#EAE5DD]">
            <span className="text-sm font-medium text-[#2D2A26]">{t('thread.discussion')}</span>
            <span className="text-[10px] text-[#8C8882] ml-2">{messages.length} message{messages.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="max-h-80 overflow-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-sm text-[#8C8882] text-center py-6">No messages yet. Start the conversation.</p>
            )}
            {messages.map(msg => {
              const isMe = msg.sender_id === user?.user_id;
              return (
                <div key={msg.message_id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`} data-testid={`thread-msg-${msg.message_id}`}>
                  <div className={`max-w-[75%] rounded-xl px-3 py-2 ${isMe ? 'bg-[#2D2A26] text-[#FAF8F4]' : 'bg-[#F4EFE7] text-[#2D2A26]'}`}>
                    {!isMe && msg.sender && (
                      <p className="text-[10px] font-medium mb-0.5 opacity-70">{msg.sender.display_name}</p>
                    )}
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-[9px] mt-1 ${isMe ? 'text-[#FAF8F4]/50' : 'text-[#8C8882]'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <form onSubmit={sendMsg} className="flex gap-2 p-3 border-t border-[#EAE5DD]">
            <Input value={message} onChange={e => setMessage(e.target.value)} placeholder="Type a message..."
              className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" data-testid="thread-message-input" />
            <Button type="submit" disabled={sending || !message.trim()} className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg" data-testid="thread-send-btn">
              <Send className="w-4 h-4" strokeWidth={1.5} />
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
