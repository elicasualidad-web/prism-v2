import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Home, Compass, Users, Settings, Bell, Target, Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

// Apple-style Navigation
export default function AppleNavigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const ref = useRef(null);
  const { dark, toggle } = useTheme();

  // Close notifs on outside click
  useEffect(() => {
    function onClick(e) { if (ref.current && !ref.current.contains(e.target)) setShowNotifs(false); }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Poll unread count
  useEffect(() => {
    if (!user) return;
    const poll = async () => {
      try {
        const n = await api.getNotifications();
        setNotifs(n.notifications || []);
        setUnread((n.notifications || []).filter(x => !x.read).length);
      } catch {}
    };
    poll();
    const t = setInterval(poll, 30000);
    return () => clearInterval(t);
  }, [user]);

  const markAllRead = async () => {
    await api.markNotificationsRead();
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    setUnread(0);
  };

  const navItems = [
    { path: '/dashboard', label: 'Home', icon: Home },
    { path: '/discover', label: 'Discover', icon: Compass },
    { path: '/compass', label: 'Compass', icon: Target },
    { path: '/connections', label: 'Messages', icon: Users },
  ];

  const isActive = (path) => pathname.startsWith(path);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col fixed left-0 top-0 h-full w-[280px] z-50 ${dark ? 'bg-[#1A1A1A] border-r border-white/5' : 'bg-[#F5F5F7] border-r border-gray-200/50'}`}>
        {/* Logo */}
        <div className="p-8 pb-6">
          <h1 className={`text-2xl font-semibold tracking-tight ${dark ? 'text-[#E8E8E8]' : 'text-[#1D1D1F]'}`}>
            Prism
          </h1>
          <p className={`text-sm mt-1 ${dark ? 'text-[#6B6B6B]' : 'text-[#6E6E73]'}`}>
            Relational Intelligence
          </p>
        </div>

        {/* Main Nav */}
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(item => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
                  active
                    ? dark 
                      ? 'bg-[#2D2D2D] text-[#E8E8E8]' 
                      : 'bg-white text-[#1D1D1F] shadow-sm'
                    : dark
                      ? 'text-[#6B6B6B] hover:text-[#A0A0A0] hover:bg-[#242424]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white/50'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2 : 1.5} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 space-y-2">
          {/* Notifications */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
                dark
                  ? 'text-[#6B6B6B] hover:text-[#A0A0A0] hover:bg-[#242424]'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white/50'
              }`}
            >
              <div className="relative">
                <Bell className="w-5 h-5" strokeWidth={1.5} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF7B7B] text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </div>
              Notifications
            </button>

            {/* Notification Panel */}
            {showNotifs && (
              <div className={`absolute bottom-full left-0 mb-2 w-[320px] rounded-2xl shadow-2xl overflow-hidden ${dark ? 'bg-[#242424] border border-white/5' : 'bg-white border border-gray-100'}`}>
                <div className={`flex items-center justify-between px-4 py-3 border-b ${dark ? 'border-white/5' : 'border-gray-100'}`}>
                  <span className={`text-sm font-semibold ${dark ? 'text-[#E8E8E8]' : 'text-[#1D1D1F]'}`}>Notifications</span>
                  {unread > 0 && (
                    <button onClick={markAllRead} className="text-xs text-[#007AFF] hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {notifs.length === 0 ? (
                    <div className={`px-4 py-8 text-center text-sm ${dark ? 'text-[#6B6B6B]' : 'text-[#A1A1A6]'}`}>
                      No notifications
                    </div>
                  ) : (
                    notifs.slice(0, 20).map(n => (
                      <div key={n.notification_id} className={`px-4 py-3 border-b last:border-0 ${dark ? 'border-white/5 hover:bg-[#2D2D2D]' : 'border-gray-50 hover:bg-gray-50'} ${!n.read ? (dark ? 'bg-[#2D2D2D]' : 'bg-[#007AFF]/5') : ''}`}>
                        <p className={`text-sm ${dark ? 'text-[#A0A0A0]' : 'text-[#1D1D1F]'}`}>{n.message}</p>
                        <p className={`text-xs mt-1 ${dark ? 'text-[#6B6B6B]' : 'text-[#A1A1A6]'}`}>{new Date(n.created_at).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings */}
          <button
            onClick={() => navigate('/settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
              isActive('/settings')
                ? dark 
                  ? 'bg-[#2D2D2D] text-[#E8E8E8]' 
                  : 'bg-white text-[#1D1D1F] shadow-sm'
                : dark
                  ? 'text-[#6B6B6B] hover:text-[#A0A0A0] hover:bg-[#242424]'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white/50'
            }`}
          >
            <Settings className="w-5 h-5" strokeWidth={isActive('/settings') ? 2 : 1.5} />
            Settings
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggle}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
              dark
                ? 'text-[#6B6B6B] hover:text-[#A0A0A0] hover:bg-[#242424]'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white/50'
            }`}
          >
            {dark ? <Sun className="w-5 h-5" strokeWidth={1.5} /> : <Moon className="w-5 h-5" strokeWidth={1.5} />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 px-6 py-4 ${dark ? 'bg-[#1A1A1A]/95 backdrop-blur-xl border-t border-white/5' : 'bg-white/90 backdrop-blur-xl border-t border-gray-200/50'}`}>
        <div className="flex items-center justify-around max-w-md mx-auto">
          {navItems.map(item => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 ${
                  active
                    ? dark ? 'text-white' : 'text-[#007AFF]'
                    : dark ? 'text-gray-500' : 'text-[#A1A1A6]'
                }`}
              >
                <Icon className="w-6 h-6" strokeWidth={active ? 2 : 1.5} />
                <span className={`text-[11px] font-medium ${active ? (dark ? 'text-[#E8E8E8]' : 'text-[#007AFF]') : (dark ? 'text-[#6B6B6B]' : 'text-[#A1A1A6]')}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Spacer for desktop */}
      <div className="hidden lg:block w-[280px] shrink-0" />
    </>
  );
}
