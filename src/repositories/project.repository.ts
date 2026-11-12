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
  const { data: created, error } = await db.from('projects').insert({
    ...data,
    moderationStatus: 'pending',
  }).select();
  if (error) throw error;
  return created;
}

export async function updateProject(id: number, data: NewProject): Promise<Project | undefined> {
  const { data: updated, error } = await db.from('projects').update({ ...data }).eq('id', id).select();
  if (error) throw error;
  return updated;
}

export async function deleteProject(id: number): Promise<boolean> {
  const { data, error } = await db.from('projects').delete().eq('id', id).returns();
  if (error) throw error;
  return !!data;
}

