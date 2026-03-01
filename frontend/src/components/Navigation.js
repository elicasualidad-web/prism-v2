import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { api } from '../lib/api';
import { Home, Compass, Users, Circle, Settings, Bell, Target, Moon, Sun, MessageSquarePlus, CircleHelp } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const NAV_ITEMS = [
  { path: '/dashboard', key: 'nav.home', icon: Home },
  { path: '/discover', key: 'nav.discover', icon: Compass },
  { path: '/compass', key: 'nav.compass', icon: Target },
  { path: '/circles', key: 'nav.circles', icon: Circle },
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
        <div className="flex items-center gap-2">
          <button data-testid="nav-logo" onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="https://customer-assets.emergentagent.com/job_78377fb4-d020-439f-9801-f81b39bfd530/artifacts/k4re7kdu_image.png" alt="Prism" className="h-8 w-8 object-contain rounded-lg" />
            <span className={`text-sm font-medium tracking-[0.25em] uppercase font-mono ${dark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'}`}>Prism</span>
          </button>
          <button
            onClick={() => navigate('/what-is-prism')}
            className={`p-1 rounded-full border transition-all ${dark ? 'border-[#2D2A26] text-[#6B6560] hover:text-[#FAF8F4]' : 'border-[#EAE5DD] text-[#8C8882] hover:text-[#2D2A26]'}`}
            title="What is Prism"
            aria-label="What is Prism"
          >
            <CircleHelp className="w-3.5 h-3.5" strokeWidth={1.7} />
          </button>
        </div>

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
      <div className={`md:hidden flex justify-around border-t py-2 ${dark ? 'border-[#2D2A26] bg-[#111009]' : 'border-[#EAE5DD] bg-[#FAF8F4]'}`}>
        {NAV_ITEMS.slice(0, 5).map(item => {
          const isActive = pathname.startsWith(item.path);
          const Icon = item.icon;
          return (
            <button key={item.path} onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs transition-colors ${
                isActive
                  ? dark ? 'text-[#FAF8F4]' : 'text-[#2D2A26]'
                  : dark ? 'text-[#6B6560]' : 'text-[#8C8882]'
              }`}>
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              {t(item.key)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
