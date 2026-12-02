import { db } from '../lib/supabase';

export interface VacancySkill {
  vacancy_id: number;
  skill_id: number;
}

export async function getSkillsByVacancy(vacancy_id: number): Promise<VacancySkill[]> {
  const result = await db
    .from('vacancy_skills')
    .select('*')
    .eq('vacancy_id', vacancy_id);
  if (result.error) {
    console.error('Error fetching vacancy skills:', result.error);
    return [];
  }
  return (result.data ?? []) as VacancySkill[];
}

export async function getVacancySkill(vacancy_id: number, skill_id: number): Promise<VacancySkill | undefined> {
  const { data, error } = await db
    .from('vacancy_skills')
    .select('*')
    .eq('vacancy_id', vacancy_id)
    .eq('skill_id', skill_id)
    .maybeSingle();
  if (error) {
    console.error('Error fetching vacancy skill:', error);
    return undefined;
  }
  return data as VacancySkill | undefined;
}

export async function addVacancySkill(vacancy_id: number, skill_id: number): Promise<VacancySkill | undefined> {
  const { data, error } = await db
    .from('vacancy_skills')
    .insert({ vacancy_id, skill_id })
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error adding vacancy skill:', error);
    return undefined;
  }
  return data as VacancySkill | undefined;
}

export async function removeVacancySkill(vacancy_id: number, skill_id: number): Promise<boolean> {
  const { error } = await db
    .from('vacancy_skills')
    .delete()
    .eq('vacancy_id', vacancy_id)
    .eq('skill_id', skill_id);
  if (error) {
    console.error('Error removing vacancy skill:', error);
    return false;
  }
  return true;
}
