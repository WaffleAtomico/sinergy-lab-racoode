import { db } from '../lib/supabase';
export interface Career {
  id: number;
  name: string;
}

export async function getCareers(): Promise<Career[]> {
  const { data, error } = await db.from('careers').select('*');

  if (error) {
    console.error('Error fetching careers:', error);
    return [];
  }

  return data as Career[];
}

export async function getCareerById(id: number): Promise<Career | undefined> {
  const result = await db
    .from('careers')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching career:', result.error);
    return undefined;
  }
  return result.data as Career | undefined;
}

export async function createCareer(name: string): Promise<Career> {
  const result = await db.from('careers').insert({ name }).select().maybeSingle();
  if (result.error) {
    throw new Error('Failed to create career');
  }
  return result.data as Career;
}

export async function updateCareer(id: number, name: string): Promise<Career | undefined> {
  const result = await db
    .from('careers')
    .update({ name })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating career:', result.error);
    return undefined;
  }
  return result.data as Career | undefined;
}

export async function deleteCareer(id: number): Promise<boolean> {
  const { data, error } = await db
    .from('careers')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error deleting career:', error);
    return false;
  }

  return !!data;
}
