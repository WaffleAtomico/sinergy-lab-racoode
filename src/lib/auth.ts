import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from './supabase/server';
import { getProfileById, type Profile } from '../repositories/profile.repository';

export type Role = 'student' | 'admin';

export interface AuthContext {
  userId: string;
  email: string;
  role: Role;
  profile: Profile;
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createClient();

  let bearerToken: string | undefined;
  try {
    const headerStore = await headers();
    const authHeader = headerStore.get('authorization');
    bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;
  } catch {
    bearerToken = undefined;
  }

  const { data: userData, error: userError } = bearerToken
    ? await supabase.auth.getUser(bearerToken)
    : await supabase.auth.getUser();

  if (userError || !userData?.user?.id) {
    return null;
  }

  return {
    userId: userData.user.id,
    email: userData.user.email ?? '',
  };
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const authUser = await getAuthenticatedUser();
  if (!authUser) {
    return null;
  }

  const profile = await getProfileById(authUser.userId);
  if (!profile) {
    return null;
  }

  return {
    userId: authUser.userId,
    email: authUser.email,
    role: profile.role,
    profile,
  };
}

export function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
}