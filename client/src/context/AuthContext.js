import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginAsGuest, login as apiLogin } from '../api';

const AuthContext = createContext(null);

function generateOfflineId() {
  return 'offline_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('career-ai-token');
    const userData = localStorage.getItem('career-ai-user');
    if (token && userData) {
      try {
        const parsed = JSON.parse(userData);
        // Check guest expiry (7 days)
        if (parsed.expiresAt && new Date(parsed.expiresAt) < new Date()) {
          localStorage.removeItem('career-ai-token');
          localStorage.removeItem('career-ai-user');
        } else {
          setUser(parsed);
        }
      } catch {
        localStorage.removeItem('career-ai-token');
        localStorage.removeItem('career-ai-user');
      }
    }
    setLoading(false);
  }, []);

  const guestLogin = useCallback(async (name) => {
    const displayName = name || 'Guest';
    try {
      const res = await loginAsGuest(displayName);
      const { token, userId, name: userName } = res.data;
      localStorage.setItem('career-ai-token', token);
      const userData = {
        userId,
        name: userName,
        role: 'guest',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
      localStorage.setItem('career-ai-user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      // Offline fallback – create local guest session when backend is unreachable
      if (!err.response) {
        const offlineToken = 'offline_token_' + generateOfflineId();
        localStorage.setItem('career-ai-token', offlineToken);
        const userData = {
          userId: generateOfflineId(),
          name: displayName,
          role: 'guest',
          offline: true,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        };
        localStorage.setItem('career-ai-user', JSON.stringify(userData));
        setUser(userData);
        return userData;
      }
      throw err;
    }
  }, []);

  const login = useCallback(async (email, name) => {
    try {
      const res = await apiLogin(email, name);
      const { token, userId, name: userName, email: userEmail } = res.data;
      localStorage.setItem('career-ai-token', token);
      const userData = { userId, name: userName, email: userEmail, role: 'user' };
      localStorage.setItem('career-ai-user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      // Offline fallback for email login too
      if (!err.response) {
        const offlineToken = 'offline_token_' + generateOfflineId();
        localStorage.setItem('career-ai-token', offlineToken);
        const userData = {
          userId: generateOfflineId(),
          name: name || email.split('@')[0],
          email,
          role: 'user',
          offline: true,
        };
        localStorage.setItem('career-ai-user', JSON.stringify(userData));
        setUser(userData);
        return userData;
      }
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('career-ai-token');
    localStorage.removeItem('career-ai-user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, guestLogin, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
