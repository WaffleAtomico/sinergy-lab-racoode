import { db } from '../lib/supabase';

export interface Vacancy {
  id: number;
  project_id: number;
  career_id?: number;
  title: string;
  description: string;
  positions_total: number;
  hours_per_week: number;
  collaboration_type: string;
  is_urgent: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export async function getVacanciesByProject(project_id: number): Promise<Vacancy[]> {
  const { data, error } = await db
    .from('vacancies')
    .select('*')
    .eq('project_id', project_id);
  if (error) {
    console.error('Error fetching vacancies:', error);
    return [];
  }
  return data as Vacancy[];
}
export async function getAllVacancies(): Promise<Vacancy[]> {
  const { data, error } = await db
    .from('vacancies')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching all vacancies:', error);
    return [];
  }
  return data as Vacancy[];
}
export async function getVacancyById(id: number): Promise<Vacancy | undefined> {
  const result = await db
    .from('vacancies')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching vacancy:', result.error);
    return undefined;
  }
  return result.data as Vacancy | undefined;
}

export async function createVacancy(
  vacancy: Omit<Vacancy, 'id' | 'created_at' | 'updated_at'>
): Promise<Vacancy> {
  const result = await db.from('vacancies').insert(vacancy).select().maybeSingle();
  if (result.error) {
    throw new Error('Failed to create vacancy');
  }
  return result.data as Vacancy;
}

export async function updateVacancy(id: number, data: Partial<Vacancy>): Promise<Vacancy | undefined> {
  const result = await db
    .from('vacancies')
    .update(data)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating vacancy:', result.error);
    return undefined;
  }
  return result.data as Vacancy | undefined;
}


export async function deleteVacancy(
  id: number
): Promise<boolean | 'conflict'> {
  const { data, error } = await db
    .from('vacancies')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === '23503') {
      return 'conflict';
    }

    throw error;
  }

  return !!data;
}
