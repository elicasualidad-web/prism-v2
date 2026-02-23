import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', native: 'English', flag: '🇬🇧' },
  { code: 'es', native: 'Español', flag: '🇪🇸' },
  { code: 'pt', native: 'Português', flag: '🇧🇷' },
  { code: 'de', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', native: 'العربية', flag: '🇸🇦' },
  { code: 'he', native: 'עברית', flag: '🇮🇱' },
  { code: 'ja', native: '日本語', flag: '🇯🇵' },
  { code: 'zh', native: '中文', flag: '🇨🇳' },
];

export default function LanguagePicker({ className = '' }) {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAE5DD] bg-[#FAF8F4] text-xs text-[#5C5852] hover:border-[#2D2A26]/30 hover:text-[#2D2A26] transition-all"
        data-testid="language-picker-btn"
      >
        <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span className="font-mono">{current.native}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl shadow-lg z-50 py-1 animate-fade-in">
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                lang === l.code
                  ? 'bg-[#2D2A26] text-[#FAF8F4]'
                  : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'
              }`}
              data-testid={`lang-option-${l.code}`}
            >
              <span>{l.flag}</span>
              <span>{l.native}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
