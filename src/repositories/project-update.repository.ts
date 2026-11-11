import { db } from '../lib/supabase';

export interface ProjectUpdate {
  id: number;
  project_id: number;
  created_by: string;
  title: string;
  content: string;
  update_type: string;
  created_at: string;
}

export async function getProjectUpdatesByProject(projectId: number): Promise<ProjectUpdate[]> {
  const result = await db
    .from('project_updates')
    .select('*')
    .eq('project_id', projectId);
  return result as unknown as ProjectUpdate[];
}

export async function createProjectUpdate(data: Omit<ProjectUpdate, 'createdAt'>): Promise<ProjectUpdate> {
  const result = await db.from('project_updates').insert(data).select().maybeSingle();
  
  if (result.error) {
    throw new Error('Failed to create project update');
  }
  return result.data as ProjectUpdate;
}

export async function deleteProjectUpdate(id: number): Promise<boolean> {
  const result = await db.from('project_updates').delete().eq('id', id);
  return !!result.count;
}
