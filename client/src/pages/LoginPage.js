import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, User, ArrowRight, Sparkles, WifiOff } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { guestLogin, login, isAuthenticated } = useAuth();
  const [mode, setMode] = useState('guest');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [offlineNotice, setOfflineNotice] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/roles', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOfflineNotice(false);
    try {
      if (mode === 'guest') {
        const result = await guestLogin(name || 'Guest');
        if (result?.offline) setOfflineNotice(true);
      } else {
        if (!email) { setError('Email is required'); setLoading(false); return; }
        const result = await login(email, name);
        if (result?.offline) setOfflineNotice(true);
      }
      navigate('/roles');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
            <Brain className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to CareerAI</h1>
          <p className="text-gray-600">Sign in to track your progress and get personalized recommendations</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {/* Mode Toggle */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setMode('guest')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'guest' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Quick Start
            </button>
            <button
              onClick={() => setMode('email')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'email' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Email Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {mode === 'guest' ? 'Display Name (optional)' : 'Your Name'}
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={mode === 'guest' ? 'Guest' : 'Enter your name'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {mode === 'email' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-2.5 rounded-lg">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing in...' : (
                <>
                  {mode === 'guest' ? 'Continue as Guest' : 'Sign In'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {offlineNotice && (
            <div className="mt-4 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 rounded-lg p-3">
              <WifiOff className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <span>You're in offline mode. Some features (quizzes, roadmaps) require the backend server. Your session is saved locally for 7 days.</span>
            </div>
          )}

          {mode === 'guest' && !offlineNotice && (
            <div className="mt-4 flex items-start gap-2 text-xs text-gray-500 bg-blue-50 rounded-lg p-3">
              <Sparkles className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <span>Guest accounts let you explore roles, take quizzes, and build roadmaps. Your progress is saved for 7 days.</span>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          By continuing, you agree to our <a href="/terms" className="underline hover:text-gray-600">Terms of Service</a> and <a href="/privacy" className="underline hover:text-gray-600">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
