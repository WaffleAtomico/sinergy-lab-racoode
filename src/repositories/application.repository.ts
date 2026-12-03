import { db } from '../lib/supabase';

export interface Application {
  id: number;
  vacancy_id: number;
  applicant_id: string;
  status: string;
  message?: string;
  reviewed_by?: string;
  applied_at: string;
  reviewed_at?: string;
}

export async function getApplicationsByVacancy(vacancyId: number): Promise<Application[]> {
  const { data, error } = await db
    .from('applications')
    .select('*')
    .eq('vacancy_id', vacancyId);
  if (error) {
    console.error('Error fetching applications:', error);
    return [];
  }
  return data as Application[];
}

export async function getApplicationsByApplicant(applicantId: string): Promise<Application[]> {
  const { data, error } = await db
    .from('applications')
    .select('*')
    .eq('applicant_id', applicantId);
  if (error) {
    console.error('Error fetching applications by applicant:', error);
    return [];
  }
  return data as Application[];
}

export async function getApplicationById(id: number): Promise<Application | undefined> {
  const result = await db
    .from('applications')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching application:', result.error);
    return undefined;
  }
  return result.data as Application | undefined;
}

export async function createApplication(data: Omit<Application, "id" | "applied_at">): Promise<Application> {
  const { data: result, error } = await db.from('applications').insert(data).select().maybeSingle();
  if (error) {
    console.error('Error creating application:', error);
    throw new Error('Error creating application');
  }
  return result as Application;
}

export async function updateApplication(id: number, data: Partial<Application>): Promise<Application | undefined> {
  const result = await db
    .from('applications')
    .update(data)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating application:', result.error);
    return undefined;
  }
  return result.data as Application | undefined;
}

export async function deleteApplication(id: number): Promise<boolean> {
  const { data, error } = await db.from('applications').delete().eq('id', id).select().maybeSingle();
  if (error) {
    console.error('Error deleting application:', error);
    return false;
  }
  return !!data;
}