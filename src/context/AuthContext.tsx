
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '../lib/supabase/client';

const db = createClient();

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  career_id: number;
  semester: number;
  expected_graduation_date?: string | null;
  role: UserRole;
  profile_photo_storage_path?: string | null;
  cv_storage_path?: string | null;
  show_project_history: boolean;
}

interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
  career_id: number;
  semester: number;
}

interface AuthContextType {
  user: UserProfile | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  register: (data: RegisterInput) => Promise<{
    ok: boolean;
    error?: string;
    needsEmailConfirmation?: boolean;
  }>;
  updateProfile: (
    updates: Partial<UserProfile>
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserProfile = async (
    userId: string,
    email: string
  ): Promise<UserProfile | null> => {
    try {
      const res = await fetch(`/api/profiles?id=${userId}`);
      if (res.ok) {
        const profile = await res.json();
        const merged: UserProfile = {
          ...profile,
          email,
          role: profile.role === 'admin' ? 'admin' : 'student',
        };
        setUser(merged);
        return merged;
      }
    } catch (err) {
      console.error('Error cargando perfil:', err);
    }

    setUser(null);
    return null;
  };

  useEffect(() => {
    let mounted = true;

    db.auth.getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        if (session?.user) {
          setAccessToken(session.access_token);
          await loadUserProfile(session.user.id, session.user.email ?? '');
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error obteniendo sesión:', err);
        if (mounted) {
          setIsLoading(false);
        }
      });

    const {
      data: { subscription },
    } = db.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setAccessToken(session.access_token);
        await loadUserProfile(session.user.id, session.user.email ?? '');
      } else {
        setAccessToken(null);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await db.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || 'Credenciales incorrectas.',
      };
    }

    setAccessToken(data.session?.access_token ?? null);

    const profile = await loadUserProfile(
      data.user.id,
      data.user.email ?? email
    );

    if (!profile) {
      setAccessToken(null);

      return {
        ok: false,
        error: 'No se pudo cargar el perfil del usuario.',
      };
    }

    return { ok: true, role: profile.role };
  };

  const register = async (input: RegisterInput) => {
    const { data, error } = await db.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo:
          typeof window !== 'undefined'
            ? `${window.location.origin}/auth/callback`
            : undefined,
        data: {
          full_name: input.full_name.trim(),
          career_id: Number(input.career_id),
          semester: Number(input.semester),
        },
      },
    });
    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || 'No se pudo crear la cuenta.',
      };
    }

    if (!data.session) {
      return {
        ok: true,
        needsEmailConfirmation: true,
      };
    }

    setAccessToken(data.session.access_token);

    const profile = await loadUserProfile(
      data.user.id,
      input.email.trim()
    );

    if (!profile) {
      setAccessToken(null);

      return {
        ok: false,
        error: 'No se pudo cargar el perfil del usuario.',
      };
    }

    return { ok: true };
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return { ok: false, error: 'No hay sesión activa.' };

    const dbFields = { ...updates };
    delete dbFields.email;

    const { error } = await db
      .from('profiles')
      .update({ ...dbFields, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    if (error) {
      return { ok: false, error: error.message };
    }

    setUser((prev) => (prev ? { ...prev, ...updates } : null));
    return { ok: true };
  };

  const logout = async () => {
    await db.auth.signOut();
    setUser(null);
    setAccessToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return ctx;
}
