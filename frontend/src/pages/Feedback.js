import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { api } from '../lib/api';
import { useI18n } from '../contexts/I18nContext';
import { toast } from 'sonner';
import { MessageSquare, Bug, Lightbulb, Palette, Star, ArrowLeft, Send, CheckCircle, Image, X, Upload } from 'lucide-react';

const CATEGORIES = [
  { id: 'bug', label: 'Bug Report', icon: Bug, color: '#E40303', desc: 'Something is broken or not working' },
  { id: 'feature', label: 'Feature Request', icon: Lightbulb, color: '#FFD400', desc: 'Something you wish existed' },
  { id: 'ux', label: 'Design / UX', icon: Palette, color: '#6A00FF', desc: 'Visual or experience feedback' },
  { id: 'general', label: 'General', icon: MessageSquare, color: '#2D2A26', desc: 'Anything else on your mind' },
];

const RATINGS = [
  { value: 1, emoji: '😞', label: 'Poor' },
  { value: 2, emoji: '😕', label: 'Fair' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '🤩', label: 'Love it' },
];

// Compress image via canvas before storing
async function compressScreenshot(file) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxW = 1280;
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.75), name: file.name });
      URL.revokeObjectURL(url);
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function Feedback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const fileInputRef = useRef(null);

  const [category, setCategory] = useState('general');
  const [rating, setRating] = useState(null);
  const [message, setMessage] = useState('');
  const [screenshots, setScreenshots] = useState([]); // [{dataUrl, name}]
  const [dragging, setDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const addFiles = async (files) => {
    const remaining = 3 - screenshots.length;
    if (remaining <= 0) { toast.error('Max 3 screenshots'); return; }
    const toProcess = Array.from(files).slice(0, remaining).filter(f => f.type.startsWith('image/'));
    if (!toProcess.length) { toast.error('Only image files supported'); return; }
    setCompressing(true);
    try {
      const compressed = await Promise.all(toProcess.map(compressScreenshot));
      setScreenshots(prev => [...prev, ...compressed]);
    } catch {
      toast.error('Failed to process image');
    } finally {
      setCompressing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) { toast.error('Please write something first'); return; }
    setSubmitting(true);
    try {
      await api.submitFeedback({
        category, rating,
        message: message.trim(),
        page: document.referrer || window.location.pathname,
        screenshots: screenshots.map(s => s.dataUrl),
      });
      setSubmitted(true);
    } catch (err) {
      toast.error('Failed to submit. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = CATEGORIES.find(c => c.id === category);

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <main className="max-w-2xl mx-auto px-6 py-12">

        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] mb-8 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back
        </button>

        {submitted ? (
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-3xl p-12 text-center prism-shadow">
            <div className="w-16 h-16 bg-[#2D9B2D]/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-[#2D9B2D]" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-light text-[#2D2A26] mb-2">Thank you</h2>
            <p className="text-sm text-[#5C5852] mb-6 max-w-sm mx-auto">
              Your feedback has been received. Every message gets read — this helps make Prism better.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setSubmitted(false); setMessage(''); setRating(null); setCategory('general'); setScreenshots([]); }}
                className="px-5 py-2.5 rounded-xl border border-[#EAE5DD] text-sm text-[#5C5852] hover:border-[#2D2A26]/30 transition-colors">
                Send another
              </button>
              <button onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-sm hover:bg-[#2D2A26]/90 transition-colors">
                Back to app
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-10">
              <div className="inline-flex items-center gap-2 bg-[#2D2A26] text-[#FAF8F4] text-[9px] font-mono uppercase tracking-[0.3em] px-3 py-1.5 rounded-full mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7ED321] animate-pulse" />
                Beta Feedback
              </div>
              <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight mb-2">Tell us what you think.</h1>
              <p className="text-sm text-[#5C5852]">Every message is read by the team. Nothing is automated here.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Type of feedback</p>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => {
                    const Icon = cat.icon;
                    const isSelected = category === cat.id;
                    return (
                      <button key={cat.id} type="button" onClick={() => setCategory(cat.id)}
                        className={`text-left p-4 rounded-2xl border transition-all ${isSelected ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]' : 'border-[#EAE5DD] bg-[#FAF8F4] text-[#2D2A26] hover:border-[#2D2A26]/30'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} style={{ color: isSelected ? '#FAF8F4' : cat.color }} />
                          <span className="text-sm font-medium">{cat.label}</span>
                        </div>
                        <p className={`text-[10px] ${isSelected ? 'text-[#FAF8F4]/60' : 'text-[#8C8882]'}`}>{cat.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">How's Prism feeling right now? <span className="normal-case">(optional)</span></p>
                <div className="flex gap-3">
                  {RATINGS.map(r => (
                    <button key={r.value} type="button" onClick={() => setRating(rating === r.value ? null : r.value)}
                      className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border transition-all ${rating === r.value ? 'border-[#2D2A26] bg-[#2D2A26]' : 'border-[#EAE5DD] bg-[#FAF8F4] hover:border-[#2D2A26]/30'}`}>
                      <span className="text-xl">{r.emoji}</span>
                      <span className={`text-[8px] font-mono ${rating === r.value ? 'text-[#FAF8F4]' : 'text-[#8C8882]'}`}>{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Your message</p>
                  <span className={`text-[9px] font-mono ${message.length > 1000 ? 'text-[#E40303]' : 'text-[#8C8882]'}`}>{message.length}/1000</span>
                </div>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value.slice(0, 1000))}
                  placeholder={
                    category === 'bug' ? "Describe what happened and how to reproduce it…" :
                    category === 'feature' ? "What would you like to see? Why would it help?" :
                    category === 'ux' ? "What felt off visually or interaction-wise?" :
                    "What's on your mind?"
                  }
                  rows={5}
                  className="w-full bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 text-sm text-[#2D2A26] placeholder-[#8C8882] focus:outline-none focus:border-[#2D2A26]/40 resize-none"
                />
              </div>

              {/* Screenshot upload */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">
                  Screenshots <span className="normal-case">(optional · max 3)</span>
                </p>

                {/* Drop zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => screenshots.length < 3 && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                    dragging ? 'border-[#2D2A26] bg-[#2D2A26]/5' :
                    screenshots.length >= 3 ? 'border-[#EAE5DD] opacity-50 cursor-not-allowed' :
                    'border-[#EAE5DD] hover:border-[#2D2A26]/40 hover:bg-[#FAF8F4]'
                  }`}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={e => addFiles(e.target.files)}
                  />
                  {compressing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm text-[#5C5852]">Compressing…</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-6 h-6 text-[#8C8882]" strokeWidth={1.5} />
                      <p className="text-sm text-[#5C5852]">
                        {screenshots.length >= 3 ? 'Maximum 3 screenshots reached' : 'Drop screenshots here or click to upload'}
                      </p>
                      <p className="text-[9px] text-[#8C8882] font-mono">PNG · JPG · WEBP · auto-compressed</p>
                    </div>
                  )}
                </div>

                {/* Thumbnail previews */}
                {screenshots.length > 0 && (
                  <div className="flex gap-3 mt-3 flex-wrap">
                    {screenshots.map((s, i) => (
                      <div key={i} className="relative group">
                        <img
                          src={s.dataUrl} alt={s.name}
                          className="w-24 h-16 object-cover rounded-xl border border-[#EAE5DD]"
                        />
                        <button
                          type="button"
                          onClick={() => setScreenshots(prev => prev.filter((_, j) => j !== i))}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#E40303] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                          <X className="w-2.5 h-2.5" strokeWidth={2.5} />
                        </button>
                        <p className="text-[7px] text-[#8C8882] mt-1 max-w-[96px] truncate text-center font-mono">{s.name}</p>
                      </div>
                    ))}
                    {screenshots.length < 3 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-24 h-16 rounded-xl border-2 border-dashed border-[#EAE5DD] flex items-center justify-center text-[#8C8882] hover:border-[#2D2A26]/30 hover:text-[#5C5852] transition-colors"
                      >
                        <Image className="w-5 h-5" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || !message.trim()}
                className="w-full py-3.5 rounded-2xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#2D2A26]/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting
                  ? <div className="w-4 h-4 border-2 border-[#FAF8F4] border-t-transparent rounded-full animate-spin" />
                  : <><Send className="w-4 h-4" strokeWidth={1.5} /> Send feedback{screenshots.length > 0 ? ` + ${screenshots.length} screenshot${screenshots.length > 1 ? 's' : ''}` : ''}</>
                }
              </button>

              <p className="text-center text-[9px] text-[#8C8882]">
                Your name and email are included so we can follow up if needed.
              </p>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

const CATEGORIES = [
  { id: 'bug', label: 'Bug Report', icon: Bug, color: '#E40303', desc: 'Something is broken or not working' },
  { id: 'feature', label: 'Feature Request', icon: Lightbulb, color: '#FFD400', desc: 'Something you wish existed' },
  { id: 'ux', label: 'Design / UX', icon: Palette, color: '#6A00FF', desc: 'Visual or experience feedback' },
  { id: 'general', label: 'General', icon: MessageSquare, color: '#2D2A26', desc: 'Anything else on your mind' },
];

const RATINGS = [
  { value: 1, emoji: '😞', label: 'Poor' },
  { value: 2, emoji: '😕', label: 'Fair' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '🤩', label: 'Love it' },
];

export default function Feedback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();

  const [category, setCategory] = useState('general');
  const [rating, setRating] = useState(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) { toast.error('Please write something first'); return; }
    setSubmitting(true);
    try {
      await api.submitFeedback({
        category,
        rating,
        message: message.trim(),
        page: document.referrer || window.location.pathname,
      });
      setSubmitted(true);
    } catch (err) {
      toast.error('Failed to submit. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = CATEGORIES.find(c => c.id === category);

  return (
    <div className="min-h-screen bg-[#F6F3ED]">
      <Navigation />
      <main className="max-w-2xl mx-auto px-6 py-12">

        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs text-[#8C8882] hover:text-[#2D2A26] mb-8 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back
        </button>

        {submitted ? (
          /* Success state */
          <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-3xl p-12 text-center prism-shadow">
            <div className="w-16 h-16 bg-[#2D9B2D]/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-[#2D9B2D]" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-light text-[#2D2A26] mb-2">Thank you</h2>
            <p className="text-sm text-[#5C5852] mb-6 max-w-sm mx-auto">
              Your feedback has been received. Every message gets read — this helps make Prism better.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setSubmitted(false); setMessage(''); setRating(null); setCategory('general'); }}
                className="px-5 py-2.5 rounded-xl border border-[#EAE5DD] text-sm text-[#5C5852] hover:border-[#2D2A26]/30 transition-colors">
                Send another
              </button>
              <button onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl bg-[#2D2A26] text-[#FAF8F4] text-sm hover:bg-[#2D2A26]/90 transition-colors">
                Back to app
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-10">
              <div className="inline-flex items-center gap-2 bg-[#2D2A26] text-[#FAF8F4] text-[9px] font-mono uppercase tracking-[0.3em] px-3 py-1.5 rounded-full mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7ED321] animate-pulse" />
                Beta Feedback
              </div>
              <h1 className="text-3xl font-light text-[#2D2A26] tracking-tight mb-2">Tell us what you think.</h1>
              <p className="text-sm text-[#5C5852]">Every message is read by the team. Nothing is automated here.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">Type of feedback</p>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => {
                    const Icon = cat.icon;
                    const isSelected = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          isSelected
                            ? 'border-[#2D2A26] bg-[#2D2A26] text-[#FAF8F4]'
                            : 'border-[#EAE5DD] bg-[#FAF8F4] text-[#2D2A26] hover:border-[#2D2A26]/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} style={{ color: isSelected ? '#FAF8F4' : cat.color }} />
                          <span className="text-sm font-medium">{cat.label}</span>
                        </div>
                        <p className={`text-[10px] ${isSelected ? 'text-[#FAF8F4]/60' : 'text-[#8C8882]'}`}>{cat.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882] mb-3">How's Prism feeling right now? <span className="normal-case">(optional)</span></p>
                <div className="flex gap-3">
                  {RATINGS.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRating(rating === r.value ? null : r.value)}
                      className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border transition-all ${
                        rating === r.value
                          ? 'border-[#2D2A26] bg-[#2D2A26]'
                          : 'border-[#EAE5DD] bg-[#FAF8F4] hover:border-[#2D2A26]/30'
                      }`}
                    >
                      <span className="text-xl">{r.emoji}</span>
                      <span className={`text-[8px] font-mono ${rating === r.value ? 'text-[#FAF8F4]' : 'text-[#8C8882]'}`}>{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#8C8882]">Your message</p>
                  <span className={`text-[9px] font-mono ${message.length > 1000 ? 'text-[#E40303]' : 'text-[#8C8882]'}`}>{message.length}/1000</span>
                </div>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value.slice(0, 1000))}
                  placeholder={
                    category === 'bug' ? "Describe what happened and how to reproduce it…" :
                    category === 'feature' ? "What would you like to see? Why would it help?" :
                    category === 'ux' ? "What felt off visually or interaction-wise?" :
                    "What's on your mind?"
                  }
                  rows={5}
                  className="w-full bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-4 text-sm text-[#2D2A26] placeholder-[#8C8882] focus:outline-none focus:border-[#2D2A26]/40 resize-none"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || !message.trim()}
                className="w-full py-3.5 rounded-2xl bg-[#2D2A26] text-[#FAF8F4] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#2D2A26]/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-[#FAF8F4] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" strokeWidth={1.5} /> Send feedback
                  </>
                )}
              </button>

              <p className="text-center text-[9px] text-[#8C8882]">
                Your name and email are included so we can follow up if needed.
              </p>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
