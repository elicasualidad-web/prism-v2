import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { I18nProvider, useI18n } from './contexts/I18nContext';
import { Toaster } from './components/ui/sonner';
import Landing from './pages/Landing';
import AuthCallback from './pages/AuthCallback';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Discover from './pages/Discover';
import MatchDetail from './pages/MatchDetail';
import Connections from './pages/Connections';
import Circles from './pages/Circles';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import Snapshot from './pages/Snapshot';
import Report from './pages/Report';
import Methodology from './pages/Methodology';
import Analytics from './pages/Analytics';
import Feedback from './pages/Feedback';
import Reading from './pages/Reading';
import CircleDetail from './pages/CircleDetail';
import Compare from './pages/Compare';
import ClaimProfile from './pages/ClaimProfile';
import ThreadDetail from './pages/ThreadDetail';
import Compass from './pages/Compass';
import SharedView from './pages/SharedView';
import ShareCard from './pages/ShareCard';
import WhatIsPrism from './pages/WhatIsPrism';
import './App.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );
  
  if (!user) return <Navigate to="/" replace />;
  return children;
}

// Syncs DB language preference to I18nContext on login
// Only syncs if: current UI is default English AND user's DB has a non-English preference
function LanguageSyncer() {
  const { user } = useAuth();
  const { lang, setLang } = useI18n();
  useEffect(() => {
    if (user?.language && user.language !== 'en' && lang === 'en') {
      setLang(user.language);
    }
  }, [user?.language]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function PageTracker() {
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const API = process.env.REACT_APP_BACKEND_URL;
    // Get or create session ID
    let sessionId = sessionStorage.getItem('prism_sid');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).slice(2, 14);
      sessionStorage.setItem('prism_sid', sessionId);
    }
    // Fire page view
    fetch(`${API}/api/analytics/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: location.pathname,
        session_id: sessionId,
        user_id: user?.user_id || null,
        referrer: document.referrer || null,
      }),
    }).catch(() => {}); // silent fail — analytics should never break the app
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

function AppRouter() {
  const location = useLocation();
  
  // CRITICAL: Detect session_id in URL fragment synchronously before routing
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <>
      <PageTracker />
      <Routes>
        <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/discover" element={<ProtectedRoute><Discover /></ProtectedRoute>} />
        <Route path="/match/:userId" element={<ProtectedRoute><MatchDetail /></ProtectedRoute>} />
        <Route path="/report/:userId" element={<ProtectedRoute><Report /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
        <Route path="/connections" element={<ProtectedRoute><Connections /></ProtectedRoute>} />
        <Route path="/circles" element={<ProtectedRoute><Circles /></ProtectedRoute>} />
        <Route path="/circles/:circleId" element={<ProtectedRoute><CircleDetail /></ProtectedRoute>} />
        <Route path="/threads/:threadId" element={<ProtectedRoute><ThreadDetail /></ProtectedRoute>} />
        <Route path="/compass" element={<ProtectedRoute><Compass /></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
        <Route path="/messages/:conversationId" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/snapshot/:snapshotId" element={<Snapshot />} />
        <Route path="/shared/:shareId" element={<SharedView />} />
        <Route path="/invite/:shareId" element={<SharedView />} />
        <Route path="/s/:shareId" element={<ShareCard />} />
        <Route path="/claim/:profileId" element={<ClaimProfile />} />
        <Route path="/methodology" element={<Methodology />} />
        <Route path="/what-is-prism" element={<WhatIsPrism />} />
        <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
        <Route path="/reading" element={<ProtectedRoute><Reading /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<Analytics />} />
      </Routes>
    </>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (user?.onboarded) return <Navigate to="/dashboard" replace />;
  if (user && !user.onboarded) return <Navigate to="/onboarding" replace />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
          <LanguageSyncer />
          <AppRouter />
          <Toaster position="bottom-right" richColors />
        </AuthProvider>
      </I18nProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
