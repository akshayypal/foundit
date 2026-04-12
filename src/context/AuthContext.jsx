import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'foundit_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = (method, data = {}) => {
    const anonId = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newUser = {
      uid: `user_${Date.now()}`,
      displayName: data.name || `User-${anonId}`,
      email: data.email || null,
      phone: data.phone || null,
      photoUrl: null,
      method,
      feedRadius: 5000,
      alertRadius: 5000,
      alertsEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      createdAt: new Date().toISOString()
    };
    setUser(newUser);
    return newUser;
  };

  const updateProfile = (updates) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
