import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    name: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting registration with:', form);
      const result = await api.register(form);
      console.log('Registration success:', result);
      navigate('/onboarding');
    } catch (err) {
      console.error('Registration error details:', err);
      // Try to get detailed error message
      let message = 'Something went wrong. Please try again.';
      if (err.message) {
        message = err.message;
      } else if (typeof err === 'string') {
        message = err;
      } else if (err.detail) {
        message = err.detail;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-light text-[#2D2A26] mb-8 text-center">Create Account</h1>
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-[#5C5852] mb-1">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({...form, name: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE5DD] bg-white focus:outline-none focus:ring-2 focus:ring-[#2D2A26]"
              placeholder="Your name"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-[#5C5852] mb-1">Username</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({...form, username: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE5DD] bg-white focus:outline-none focus:ring-2 focus:ring-[#2D2A26]"
              placeholder="Choose a username"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-[#5C5852] mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE5DD] bg-white focus:outline-none focus:ring-2 focus:ring-[#2D2A26]"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-[#5C5852] mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({...form, password: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE5DD] bg-white focus:outline-none focus:ring-2 focus:ring-[#2D2A26]"
              placeholder="Create a password"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#2D2A26] text-[#FAF8F4] rounded-xl font-medium hover:bg-[#2D2A26]/90 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C5852]">
          Already have an account?{' '}
          <a href="/login" className="text-[#2D2A26] font-medium hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
