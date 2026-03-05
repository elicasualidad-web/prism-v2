import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import { Home, Compass, Users, Settings, Bell, Target, Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

// ── Moon phase helpers ────────────────────────────────────────────────────────
function getMoonPhaseInfo(date = new Date()) {
  const knownNewMoon = new Date('2000-01-06T00:00:00Z');
  const lunarCycle = 29.53058867;
  const daysSince = (date - knownNewMoon) / 86400000;
  const phase = ((daysSince % lunarCycle) + lunarCycle) % lunarCycle;
  const illumination = (1 - Math.cos((2 * Math.PI * phase) / lunarCycle)) / 2;
  const waxing = phase < lunarCycle / 2;

  let name;
  if (phase < 1.85)       name = 'New Moon';
  else if (phase < 7.38)  name = 'Waxing Crescent';
  else if (phase < 9.22)  name = 'First Quarter';
  else if (phase < 14.77) name = 'Waxing Gibbous';
  else if (phase < 16.61) name = 'Full Moon';
  else if (phase < 22.15) name = 'Waning Gibbous';
  else if (phase < 23.99) name = 'Last Quarter';
  else                    name = 'Waning Crescent';

  return { phase, illumination, name, waxing, isFull: name === 'Full Moon', isNew: name === 'New Moon' };
}

function MoonPhaseSVG({ phase, illumination, waxing, isFull, isNew, dark, size = 20 }) {
  const r = (size / 2) - 0.5;
  const cx = size / 2;
  const cy = size / 2;
  const lunarCycle = 29.53058867;
  const terminatorRx = Math.abs(Math.cos((2 * Math.PI * phase) / lunarCycle)) * r;

  // Build illuminated arc path (two-arc terminator technique)
  let litPath = null;
  if (!isNew && !isFull) {
    if (waxing) {
      const sweep = illumination > 0.5 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${terminatorRx} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`;
    } else {
      const sweep = illumination > 0.5 ? 1 : 0;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${terminatorRx} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`;
    }
  }

  // Warm cream for dark mode, deep brown for light
  const litColor  = dark ? '#FAF8F4' : '#2D2A26';
  const darkColor = dark ? '#2D2A26' : '#C8C0B4';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Full moon glow */}
      {isFull && (
        <circle cx={cx} cy={cy} r={r + 5} fill={litColor} opacity={dark ? 0.18 : 0.12}
          style={{ filter: 'blur(5px)' }} />
      )}
      {/* Moon disk background (dark side) */}
      <circle cx={cx} cy={cy} r={r} fill={isNew ? 'transparent' : darkColor} opacity={isNew ? 0 : 0.55} />
      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={litColor}
        strokeWidth="0.9" opacity={isNew ? 0.5 : 0.7} />
      {/* Illuminated face */}
      {isFull && <circle cx={cx} cy={cy} r={r} fill={litColor} opacity={0.95} />}
      {litPath  && <path d={litPath} fill={litColor} opacity={0.95} />}
    </svg>
  );
}

function MoonPhaseIndicator({ dark }) {
  const [moon, setMoon] = useState(() => getMoonPhaseInfo());
  const [tooltip, setTooltip] = useState(false);

  // Refresh at midnight
  useEffect(() => {
    const now = new Date();
    const msUntilMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
    const t = setTimeout(() => setMoon(getMoonPhaseInfo()), msUntilMidnight);
    return () => clearTimeout(t);
  }, []);

  const pct = Math.round(moon.illumination * 100);
  const label = `${moon.name} · ${pct}%`;

  return (
    <div className="relative flex items-center" onMouseEnter={() => setTooltip(true)} onMouseLeave={() => setTooltip(false)}>
      <button
        className={`p-2 rounded-lg transition-colors flex items-center justify-center ${
          dark
            ? 'text-[#A8A29C] hover:bg-[#FAF8F4]/08 hover:text-[#FAF8F4]'
            : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'
        }`}
        aria-label={label}
        data-testid="moon-phase"
      >
        <MoonPhaseSVG {...moon} dark={dark} size={18} />
      </button>

      {/* Tooltip */}
      {tooltip && (
        <div className={`absolute right-0 top-10 whitespace-nowrap rounded-lg px-3 py-1.5 text-[10px] font-mono tracking-wide shadow-lg pointer-events-none z-50 ${
          dark
            ? 'bg-[#1C1A16] border border-[#2D2A26] text-[#A8A29C]'
            : 'bg-[#FAF8F4] border border-[#EAE5DD] text-[#5C5852]'
        }`}>
          {label}
        </div>
      )}
    </div>
  );
}

const NAV_ITEMS = [
  { path: '/dashboard', key: 'nav.home', icon: Home },
  { path: '/discover', key: 'nav.discover', icon: Compass },
  { path: '/compass', key: 'nav.compass', icon: Target },
  { path: '/connections', key: 'nav.messages', icon: Users },
  { path: '/settings', key: 'nav.settings', icon: Settings },
];

export default function Navigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const [unread, setUnread] = useState(0);
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const ref = useRef(null);
  const { dark, toggle } = useTheme();

  useEffect(() => {
    api.getNotifications(10).then(d => {
      setUnread(d.unread_count);
      setNotifs(d.notifications);
    }).catch(() => {});
    const interval = setInterval(() => {
      api.getNotifications(10).then(d => {
        setUnread(d.unread_count);
        setNotifs(d.notifications);
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowNotifs(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleNotifClick = async (n) => {
    if (!n.read) {
      await api.markNotificationRead(n.notification_id);
      setUnread(u => Math.max(0, u - 1));
      setNotifs(prev => prev.map(x => x.notification_id === n.notification_id ? { ...x, read: true } : x));
    }
    setShowNotifs(false);
    if (n.data?.connection_id && n.type === 'connection_request') navigate('/connections');
    else if (n.data?.circle_id) navigate(`/circles/${n.data.circle_id}`);
    else if (n.data?.user_id) navigate(`/match/${n.data.user_id}`);
  };

  const markAllRead = async () => {
    await api.markAllNotificationsRead();
    setUnread(0);
    setNotifs(prev => prev.map(x => ({ ...x, read: true })));
  };

  return (
    <nav className={`sticky top-0 z-50 backdrop-blur-md border-b ${dark ? 'bg-[#111009]/90 border-[#2D2A26]' : 'bg-[#F6F3ED]/80 border-[#EAE5DD]'}`} data-testid="main-nav">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <button data-testid="nav-logo" onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
          <span className={`text-sm font-medium tracking-[0.25em] uppercase font-mono ${dark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'}`}>Prism</span>
        </button>

        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(item => {
            const isActive = pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button key={item.path} data-testid={`nav-${t(item.key).toLowerCase()}`} onClick={() => navigate(item.path)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? dark ? 'bg-[#FAF8F4]/15 text-[#FAF8F4]' : 'bg-[#2D2A26] text-[#FAF8F4]'
                    : dark ? 'text-[#A8A29C] hover:bg-[#FAF8F4]/08 hover:text-[#FAF8F4]' : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'
                }`}>
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                {t(item.key)}
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {/* Beta Feedback */}
          <button onClick={() => navigate('/feedback')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-mono transition-all ${
              dark ? 'border-[#2D2A26] text-[#6B6560] hover:border-[#FAF8F4]/20 hover:text-[#A8A29C]' : 'border-[#EAE5DD] text-[#5C5852] hover:border-[#2D2A26]/30 hover:text-[#2D2A26]'
            }`}
            data-testid="nav-feedback">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD400] flex-shrink-0" />
            Beta Feedback
          </button>

          {/* Moon phase */}
          <MoonPhaseIndicator dark={dark} />

          {/* Theme toggle */}
          <button onClick={toggle}
            className={`p-2 rounded-lg transition-colors ${dark ? 'text-[#A8A29C] hover:bg-[#FAF8F4]/08 hover:text-[#FAF8F4]' : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'}`}
            data-testid="theme-toggle">
            {dark ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
          </button>

          {/* Notification bell */}
          <div ref={ref} className="relative">
            <button data-testid="nav-notifications" onClick={() => setShowNotifs(!showNotifs)}
              className={`relative p-2 rounded-lg transition-colors ${dark ? 'text-[#A8A29C] hover:bg-[#FAF8F4]/08 hover:text-[#FAF8F4]' : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'}`}>
              <Bell className="w-5 h-5" strokeWidth={1.5} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#E40303] text-white text-[9px] font-bold rounded-full flex items-center justify-center" data-testid="notif-badge">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className={`absolute right-0 top-12 w-80 border rounded-2xl shadow-lg overflow-hidden z-50 animate-fade-in ${dark ? 'bg-[#1C1A16] border-[#2D2A26]' : 'bg-[#FAF8F4] border-[#EAE5DD]'}`} data-testid="notif-dropdown">
                <div className={`flex items-center justify-between px-4 py-3 border-b ${dark ? 'border-[#2D2A26]' : 'border-[#EAE5DD]'}`}>
                  <span className={`text-sm font-medium ${dark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'}`}>Notifications</span>
                  {unread > 0 && (
                    <button onClick={markAllRead} className={`text-[10px] transition-colors ${dark ? 'text-[#6B6560] hover:text-[#A8A29C]' : 'text-[#8C8882] hover:text-[#2D2A26]'}`}>Mark all read</button>
                  )}
                </div>
                <div className="max-h-72 overflow-auto">
                  {notifs.length === 0 ? (
                    <p className={`px-4 py-6 text-center text-sm ${dark ? 'text-[#6B6560]' : 'text-[#8C8882]'}`}>No notifications yet</p>
                  ) : (
                    notifs.map(n => (
                      <button key={n.notification_id} onClick={() => handleNotifClick(n)} data-testid={`notif-item-${n.notification_id}`}
                        className={`w-full text-left px-4 py-3 border-b transition-colors ${dark
                          ? `border-[#2D2A26] hover:bg-[#FAF8F4]/05 ${!n.read ? 'bg-[#FAF8F4]/03' : ''}`
                          : `border-[#EAE5DD] hover:bg-[#F4EFE7] ${!n.read ? 'bg-[#F6F3ED]' : ''}`}`}>
                        <p className={`text-xs font-medium ${dark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'}`}>{n.title}</p>
                        <p className={`text-[10px] mt-0.5 ${dark ? 'text-[#A8A29C]' : 'text-[#5C5852]'}`}>{n.body}</p>
                        <p className={`text-[9px] mt-1 ${dark ? 'text-[#6B6560]' : 'text-[#8C8882]'}`}>{new Date(n.created_at).toLocaleDateString()}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className={`w-9 h-9 rounded-xl overflow-hidden border ${dark ? 'border-[#2D2A26]' : 'border-[#EAE5DD]'}`}>
            {user?.picture ? (
              <img src={user.picture} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center text-sm ${dark ? 'bg-[#1C1A16] text-[#6B6560]' : 'bg-[#F4EFE7] text-[#8C8882]'}`}>
                {user?.name?.charAt(0) || '?'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className={`md:hidden flex justify-around border-t py-2 px-1 ${dark ? 'border-[#2D2A26] bg-[#111009]' : 'border-[#EAE5DD] bg-[#FAF8F4]'}`}>
        {NAV_ITEMS.slice(0, 5).map(item => {
          const isActive = pathname.startsWith(item.path);
          const Icon = item.icon;
          return (
            <button key={item.path} onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] transition-colors min-w-[56px] ${
                isActive
                  ? dark ? 'text-[#FAF8F4] bg-[#FAF8F4]/10' : 'text-[#2D2A26] bg-[#F4EFE7]'
                  : dark ? 'text-[#6B6560]' : 'text-[#8C8882]'
              }`}>
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="truncate max-w-[50px]">{t(item.key)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
