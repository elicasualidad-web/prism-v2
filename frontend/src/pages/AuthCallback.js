import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

export default function AuthCallback() {
  const hasProcessed = useRef(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = window.location.hash;
    const sessionId = new URLSearchParams(hash.substring(1)).get('session_id');

    if (!sessionId) {
      navigate('/', { replace: true });
      return;
    }

    (async () => {
      try {
        const user = await api.exchangeSession(sessionId);
        setUser(user);
        // Navigate based on onboarding status
        if (user.onboarded) {
          navigate('/dashboard', { replace: true, state: { user } });
        } else {
          navigate('/onboarding', { replace: true, state: { user } });
        }
      } catch (e) {
        console.error('Auth exchange failed:', e);
        navigate('/', { replace: true });
      }
    })();
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="w-8 h-8 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#5C5852]">Setting up your session...</p>
      </div>
    </div>
  );
}
