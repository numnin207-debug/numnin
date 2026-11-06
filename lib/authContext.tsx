'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from './types';
import { INITIAL_USERS } from './mockData';

interface AuthContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  login: (email: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  switchUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  setCurrentUser: () => {},
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: () => {},
  switchUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Try to load from localStorage or fallback to default user (Nithicha Phulek)
    const saved = localStorage.getItem('bookloop_user');
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
        return;
      } catch (e) {}
    }
    // Default demo user
    setCurrentUser(INITIAL_USERS[0]);
    localStorage.setItem('bookloop_user', JSON.stringify(INITIAL_USERS[0]));
  }, []);

  const login = async (email: string) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('bookloop_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'เข้าสู่ระบบไม่สำเร็จ' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const register = async (userData: Partial<User>) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...userData }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('bookloop_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'ลงทะเบียนไม่สำเร็จ' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('bookloop_user');
  };

  const switchUser = (userId: string) => {
    const user = INITIAL_USERS.find((u) => u.id === userId);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('bookloop_user', JSON.stringify(user));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        login,
        register,
        logout,
        switchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

