import { db } from '../lib/supabase';

export interface ProjectMember {
  project_id: number;
  profile_id: string;
  joined_at: string;
  left_at?: string;
}

export async function getProjectMembersByProject(project_id: number): Promise<ProjectMember[]> {
  const result = await db
    .from('project_members')
    .select('*')
    .eq('project_id', project_id);
  if (result.error) {
    console.error('Error fetching project members:', result.error);
    return [];
  }
  return (result.data ?? []) as ProjectMember[];
}

export async function getProjectMembersByProfile(profile_id: string): Promise<ProjectMember[]> {
  const result = await db
    .from('project_members')
    .select('*')
    .eq('profile_id', profile_id);
  if (result.error) {
    console.error('Error fetching project members by profile:', result.error);
    return [];
  }
  return (result.data ?? []) as ProjectMember[];
}

export async function getProjectMemberByProjectAndProfile(project_id: number, profile_id: string): Promise<ProjectMember | undefined> {
  const { data, error } = await db
    .from('project_members')
    .select('*')
    .eq('project_id', project_id)
    .eq('profile_id', profile_id)
    .maybeSingle();
  
  if (error) {
    console.error('Error fetching project member:', error);
    return undefined;
  }
  
  return data as ProjectMember | undefined;
}

export async function addProjectMember(project_id: number, profile_id: string): Promise<ProjectMember | undefined> {
  const { data, error } = await db
    .from('project_members')
    .insert({ project_id, profile_id })
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error adding project member:', error);
    return undefined;
  }
  return data as ProjectMember | undefined;
}

export async function removeProjectMember(project_id: number, profile_id: string): Promise<ProjectMember | undefined> {
  const { data, error } = await db
    .from('project_members')
    .update({ left_at: new Date().toISOString() })
    .eq('project_id', project_id)
    .eq('profile_id', profile_id)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error removing project member:', error);
    return undefined;
  }
  return data as ProjectMember | undefined;
}