import { db } from '../lib/supabase';
import { NewProject, Project } from '../models/projects';

export async function getProjects(limit: number = 10, offset: number = 0): Promise<Project[]> {
  const { data, error } = await db.from('projects').select().range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

export async function getProjectById(id: number): Promise<Project | undefined> {
  const { data, error } = await db.from('projects').select().eq('id', id).single();
  if (error && error.message !== 'Could not find entry') return undefined;
  return data;
}

export async function createProject(data: NewProject): Promise<Project> {
  const { data: created, error } = await db
    .from('projects')
    .insert({
      title: data.title,
      description: data.description,
      objective: data.objective,
      estimated_duration_months: data.estimatedDurationMonths,
      created_by: data.createdBy,
      moderation_status: 'pending',
      project_status: data.projectStatus,
      reviewed_by: data.reviewedBy,
      reviewed_at: data.reviewedAt,
      rejection_reason: data.rejectionReason,
    })
    .select()
    .single();
  if (error) throw error;
  return created;
}

export async function updateProject(
  id: number,
  data: Partial<NewProject>
): Promise<Project | undefined> {
  const { data: updated, error } = await db
    .from('projects')
    .update({
      title: data.title,
      description: data.description,
      objective: data.objective,
      estimated_duration_months: data.estimatedDurationMonths,
      created_by: data.createdBy,
      moderation_status: data.moderationStatus,
      project_status: data.projectStatus,
      reviewed_by: data.reviewedBy,
      reviewed_at: data.reviewedAt,
      rejection_reason: data.rejectionReason,
    })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return updated ?? undefined;
}

export async function deleteProject(id: number): Promise<boolean> {
  const { data, error } = await db
    .from('projects')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return !!data;
}

