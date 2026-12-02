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

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  const claims = data.claims;
  const profile = await getProfileById(claims.sub);

  if (!profile) {
    return null;
  }

  return {
    userId: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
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
