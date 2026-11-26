'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from './types';
import { supabase } from './supabase';
import { isUserBanned } from './storage';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole | null;
  isAdmin: boolean;
  loading: boolean;
  unreadCount: number;
  setCurrentUser: (user: User | null) => void;
  login: (email: string, password?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  register: (data: Partial<User>) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  switchUser: (userId: string) => void;
  refreshProfile: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
}

export const RSU_EMAIL_ERROR = 'กรุณาใช้อีเมลของมหาวิทยาลัยรังสิต (@rsu.ac.th) เท่านั้น';

export function isRsuEmail(email: string): boolean {
  return /^[^\s@]+@rsu\.ac\.th$/i.test(email.trim());
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  role: null,
  isAdmin: false,
  loading: true,
  unreadCount: 0,
  setCurrentUser: () => {},
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
  switchUser: () => {},
  refreshProfile: async () => {},
  refreshUnreadCount: async () => {},
});

function buildUserFromProfile(
  authUser: { id: string; email?: string; user_metadata?: Record<string, any>; created_at?: string },
  profile?: { id: string; email?: string; full_name?: string; role?: string } | null
): User {
  const email = profile?.email || authUser.email || '';
  const name =
    profile?.full_name ||
    authUser.user_metadata?.full_name ||
    authUser.user_metadata?.name ||
    email.split('@')[0] ||
    'นักศึกษา ม.รังสิต';
  const normalizedRole = (profile?.role || '').trim().toLowerCase();
  const role: UserRole = normalizedRole === 'admin' ? 'admin' : 'user';

  return {
    id: authUser.id,
    name,
    email,
    studentId: authUser.user_metadata?.student_id || '',
    faculty: authUser.user_metadata?.faculty || 'มหาวิทยาลัยรังสิต',
    campus: 'มหาวิทยาลัยรังสิต',
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
    role,
    roleTitle: role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา ม.รังสิต',
    isVerified: true,
    isActive: true,
    rating: 5.0,
    reviewsCount: 0,
    joinedDate: authUser.created_at
      ? new Date(authUser.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short' })
      : 'วันนี้',
  };
}

async function fetchProfileFromSupabase(userId: string, userEmail?: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', userId)
    .single();

  if (data) {
    return data;
  }

  if (error) {
    console.warn('[BookLoop Auth] profiles query by id:', error.message);
  }

  // Fallback: query by email in case profile row was created with matching email
  if (userEmail) {
    const { data: byEmail, error: emailErr } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .ilike('email', userEmail.trim())
      .maybeSingle();

    if (emailErr) {
      console.warn('[BookLoop Auth] profiles query by email:', emailErr.message);
    }
    if (byEmail) return byEmail;
  }

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // ── Fetch Unread Messages Count for Current User (receiver_id === currentUser.id && is_read === false) ──
  const refreshUnreadCount = useCallback(async () => {
    if (!currentUser?.id) {
      setUnreadCount(0);
      return;
    }
    try {
      const { count, error } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', currentUser.id)
        .eq('is_read', false);

      if (!error && typeof count === 'number') {
        setUnreadCount(count);
      }
    } catch (err) {
      console.warn('[BookLoop Auth] Failed to fetch unread messages count:', err);
    }
  }, [currentUser?.id]);

  // ── Real-time Notification Badge on Messages (Supabase Realtime) ───────────
  useEffect(() => {
    if (!currentUser?.id) {
      setUnreadCount(0);
      return;
    }

    refreshUnreadCount();

    const channel = supabase
      .channel(`user-unread-badge-${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as any;
          if (newMsg && newMsg.receiver_id === currentUser.id && newMsg.is_read === false) {
            setUnreadCount((prev) => prev + 1);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updated = payload.new as any;
          if (updated && updated.receiver_id === currentUser.id) {
            refreshUnreadCount();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, refreshUnreadCount]);

  const loadSessionUser = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        if (isUserBanned(session.user.id) || isUserBanned(session.user.email)) {
          await supabase.auth.signOut();
          setCurrentUser(null);
          return;
        }
        const profile = await fetchProfileFromSupabase(session.user.id, session.user.email);
        setCurrentUser(buildUserFromProfile(session.user, profile));
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      console.error('Auth session check error:', err);
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessionUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Initial session is handled by loadSessionUser() to prevent premature loading=false
      if (event === 'INITIAL_SESSION') return;

      if (event === 'SIGNED_OUT' || !session?.user) {
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      const sessionUser = session.user;
      setLoading(true);
      // Defer Supabase DB query out of onAuthStateChange callback to avoid v2 auth lock contention
      setTimeout(async () => {
        try {
          const profile = await fetchProfileFromSupabase(sessionUser.id, sessionUser.email);
          setCurrentUser(buildUserFromProfile(sessionUser, profile));
        } finally {
          setLoading(false);
        }
      }, 0);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadSessionUser]);

  const login = async (email: string, password?: string) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { success: false, error: 'กรุณากรอกอีเมลและรหัสผ่าน' };
      }

      if (!isRsuEmail(cleanEmail)) {
        return { success: false, error: RSU_EMAIL_ERROR };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        let msg = error?.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
        if (msg.includes('Invalid login credentials')) {
          msg = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง';
        } else if (msg.includes('Email not confirmed')) {
          msg = 'กรุณายืนยันอีเมลในกล่องจดหมายของคุณก่อนเข้าสู่ระบบ';
        }
        return { success: false, error: msg };
      }

      if (isUserBanned(data.user.id) || isUserBanned(cleanEmail)) {
        await supabase.auth.signOut();
        return {
          success: false,
          error: 'บัญชีนี้ถูกระงับการใช้งาน (Banned) โดยผู้ดูแลระบบ กรุณาติดต่อฝ่ายสนับสนุน ม.รังสิต',
        };
      }

      const profile = await fetchProfileFromSupabase(data.user.id, data.user.email);
      const mappedUser = buildUserFromProfile(data.user, profile);
      setCurrentUser(mappedUser);
      setLoading(false);

      return { success: true, user: mappedUser };
    } catch (err: any) {
      return { success: false, error: err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' };
    }
  };

  const register = async (userData: Partial<User>) => {
    try {
      const cleanEmail = (userData.email || '').trim().toLowerCase();
      const password = userData.password || '';
      const fullName = (userData.name || '').trim();

      if (!cleanEmail || !password || !fullName) {
        return { success: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อ, อีเมล, รหัสผ่าน)' };
      }

      if (!isRsuEmail(cleanEmail)) {
        return {
          success: false,
          error: RSU_EMAIL_ERROR,
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName,
            student_id: userData.studentId || '',
            faculty: userData.faculty || 'มหาวิทยาลัยรังสิต',
          },
        },
      });

      if (error || !data.user) {
        let msg = error?.message || 'ไม่สามารถสมัครสมาชิกได้';
        if (msg.includes('User already registered')) {
          msg = 'อีเมลนี้ได้ลงทะเบียนไว้แล้ว กรุณาเข้าสู่ระบบ';
        }
        return { success: false, error: msg };
      }

      // Ensure profile row exists in `profiles` table with role = 'user'
      await supabase.from('profiles').upsert(
        {
          id: data.user.id,
          email: cleanEmail,
          full_name: fullName,
          role: 'user',
        },
        { onConflict: 'id' }
      );

      const profile = await fetchProfileFromSupabase(data.user.id);
      const mappedUser = buildUserFromProfile(data.user, profile || {
        id: data.user.id,
        email: cleanEmail,
        full_name: fullName,
        role: 'user',
      });

      if (data.session) {
        setCurrentUser(mappedUser);
      }

      return { success: true, user: mappedUser };
    } catch (err: any) {
      return { success: false, error: err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  const switchUser = (_userId: string) => {
    // Deprecated: real Supabase authentication is active
  };

  const role: UserRole | null = currentUser?.role || null;
  const isAdmin = role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAdmin,
        loading,
        unreadCount,
        setCurrentUser,
        login,
        register,
        logout,
        switchUser,
        refreshProfile: loadSessionUser,
        refreshUnreadCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
