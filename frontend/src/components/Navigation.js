import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Compass, Users, MessageCircle, Circle, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Home', icon: Home },
  { path: '/discover', label: 'Discover', icon: Compass },
  { path: '/connections', label: 'Connections', icon: Users },
  { path: '/circles', label: 'Circles', icon: Circle },
  { path: '/messages', label: 'Messages', icon: MessageCircle },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Navigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-[#F6F3ED]/80 backdrop-blur-md border-b border-[#EAE5DD]" data-testid="main-nav">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <button
          data-testid="nav-logo"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <img src="https://customer-assets.emergentagent.com/job_compatibility-engine/artifacts/ezpdn3r7_nossabossa87_logo_design_for_web_app_PRISM_minimalist_prism_sym_c4e9a91f-175e-4791-b458-380601301b0f.png" alt="Prism" className="h-8 w-8 object-contain" />
          <span className="text-sm font-medium tracking-[0.25em] uppercase text-[#2D2A26] font-mono">Prism</span>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(item => {
            const isActive = pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                data-testid={`nav-${item.label.toLowerCase()}`}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#2D2A26] text-[#FAF8F4]'
                    : 'text-[#5C5852] hover:bg-[#F4EFE7] hover:text-[#2D2A26]'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* User avatar */}
        <div className="hidden md:block">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-[#EAE5DD]">
            {user?.picture ? (
              <img src={user.picture} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-sm text-[#8C8882]">
                {user?.name?.charAt(0) || '?'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden flex justify-around border-t border-[#EAE5DD] bg-[#FAF8F4] py-2">
        {NAV_ITEMS.slice(0, 5).map(item => {
          const isActive = pathname.startsWith(item.path);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs transition-colors ${
                isActive ? 'text-[#2D2A26]' : 'text-[#8C8882]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
