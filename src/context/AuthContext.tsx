'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createClient } from '../lib/supabase/client';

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
  register: (data: RegisterInput) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (
    updates: Partial<UserProfile>
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserProfile = async (
    userId: string,
    email: string,
    token?: string | null
  ): Promise<UserProfile | null> => {
    try {
      const res = await fetch(`/api/profiles?id=${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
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

    const fallback: UserProfile = {
      id: userId,
      email,
      full_name: email.split('@')[0],
      career_id: 1,
      semester: 1,
      role: 'student',
      show_project_history: true,
    };
    setUser(fallback);
    return fallback;
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        if (session?.user) {
          setAccessToken(session.access_token);
          await loadUserProfile(
            session.user.id,
            session.user.email ?? '',
            session.access_token
          );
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
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setAccessToken(session.access_token);
        await loadUserProfile(
          session.user.id,
          session.user.email ?? '',
          session.access_token
        );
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
  }, [supabase]);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || 'Credenciales incorrectas.',
      };
    }

    const token = data.session?.access_token ?? null;
    setAccessToken(token);
    const profile = await loadUserProfile(
      data.user.id,
      data.user.email ?? email,
      token
    );
    return { ok: true, role: profile?.role ?? 'student' };
  };

  const register = async (input: RegisterInput) => {
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || 'No se pudo crear la cuenta.',
      };
    }

    const token = data.session?.access_token ?? null;
    if (!token) {
      return {
        ok: false,
        error:
          'Cuenta creada, pero Supabase requiere confirmar tu correo (o desactivar "Confirm email" en Supabase Auth) antes de iniciar sesión.',
      };
    }

    setAccessToken(token);

    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: data.user.id,
        fullName: input.full_name.trim(),
        careerId: Number(input.career_id),
        semester: Number(input.semester),
        role: 'student',
        showProjectHistory: true,
      }),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      return {
        ok: false,
        error:
          errBody?.message ||
          'Cuenta creada en Auth, pero falló al guardar el perfil en la base de datos.',
      };
    }

    await loadUserProfile(data.user.id, input.email.trim(), token);
    return { ok: true };
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return { ok: false, error: 'No hay sesión activa.' };

    const dbFields = { ...updates };
    delete dbFields.email;

    const { error } = await supabase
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
    await supabase.auth.signOut();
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