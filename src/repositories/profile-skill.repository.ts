import { db } from '../lib/supabase';

export interface ProfileSkill {
  profile_id: string;
  skill_id: number;
}

export async function getSkillsByProfile(profile_id: string): Promise<ProfileSkill[]> {
  const result = await db
    .from('profile_skills')
    .select('*')
    .eq('profile_id', profile_id);
  if (result.error) {
    console.error('Error fetching profile skills:', result.error);
    return [];
  }
  return (result.data ?? []) as ProfileSkill[];
}

export async function getProfileSkill(profile_id: string, skill_id: number): Promise<ProfileSkill | undefined> {
  const { data, error } = await db
    .from('profile_skills')
    .select('*')
    .eq('profile_id', profile_id)
    .eq('skill_id', skill_id)
    .maybeSingle();
  if (error) {
    console.error('Error fetching profile skill:', error);
    return undefined;
  }
  return data as ProfileSkill | undefined;
}

export async function addProfileSkill(profile_id: string, skill_id: number): Promise<ProfileSkill | undefined> {
  const { data, error } = await db
    .from('profile_skills')
    .insert({ profile_id, skill_id })
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error adding profile skill:', error);
    return undefined;
  }
  return data as ProfileSkill | undefined;
}

export async function removeProfileSkill(profile_id: string, skill_id: number): Promise<boolean> {
  const { error } = await db
    .from('profile_skills')
    .delete()
    .eq('profile_id', profile_id)
    .eq('skill_id', skill_id);
  if (error) {
    console.error('Error removing profile skill:', error);
    return false;
  }
  return true;
}
