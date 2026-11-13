import { db } from '../lib/supabase';

export interface Profile {
  id: string;
  full_name: string;
  career_id: number;
  semester: number;
  expected_graduation_date?: Date;
  role: 'student' | 'admin';
  profile_photo_storage_path?: string;
  cv_storage_path?: string;
  show_project_history: boolean;
  created_at: Date;
  updated_at: Date;
}

export async function getProfiles(): Promise<Profile[]> {
  const { data, error } = await db.from('profiles').select('*');
  if (error) {
    console.error('Error fetching profiles:', error);
    return [];
  }
  return data as Profile[];
}

export async function getProfileById(id: string): Promise<Profile | undefined> {
  const result = await db
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching profile:', result.error);
    return undefined;
  }
  return result.data as Profile | undefined;
}

export async function createProfile(data: Omit<Profile, 'created_at' | 'updated_at'>): Promise<Profile> {
  const result = await db.from('profiles').insert(data).select().maybeSingle();
  if (result.error) {
    console.error('Error creating profile:', result.error);
    throw new Error('Error creating profile');
  }
  return result.data as Profile;
}

export async function updateProfile(id: string, data: Partial<Profile>): Promise<Profile | undefined> {
  const result = await db
    .from('profiles')
    .update(data)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating profile:', result.error);
    return undefined;
  }
  return result.data as Profile | undefined;
}

export async function deleteProfile(id: string): Promise<boolean> {
  const { data, error } = await db
    .from('profiles')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error deleting profile:', error);
    return false;
  }
  return !!data;
}
