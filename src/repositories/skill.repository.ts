import { db } from '../lib/supabase';

export interface Skill {
  id: number;
  name: string;
}

export async function getSkills(): Promise<Skill[]> {
  const { data, error } = await db.from('skills').select('*');
  if (error) {
    console.error('Error fetching skills:', error);
    return [];
  }
  return data as Skill[];
}

export async function getSkillById(id: number): Promise<Skill | undefined> {
  const result = await db
    .from('skills')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching skill:', result.error);
    return undefined;
  }
  return result.data as Skill | undefined;
}

export async function createSkill(name: string): Promise<Skill> {
  const result = await db.from('skills').insert({ name }).select().maybeSingle();
  if (result.error) {
    console.error('Error creating skill:', result.error);
    throw new Error('Error creating skill');
  }
  return result.data as Skill;
}

export async function updateSkill(id: number, name: string): Promise<Skill | undefined> {
  const result = await db
    .from('skills')
    .update({ name })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating skill:', result.error);
    return undefined;
  }
  return result.data as Skill | undefined;
}
export async function deleteSkill(id: number): Promise<boolean> {
  const { data, error } = await db
    .from('skills')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error deleting skill:', error);
    return false;
  }
  return !!data;
}
