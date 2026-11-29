import { db } from '../lib/supabase';

export interface ProjectTopic {
  project_id: number;
  topic_id: number;
}

export async function getTopicsByProject(project_id: number): Promise<ProjectTopic[]> {
  const result = await db
    .from('project_topics')
    .select('*')
    .eq('project_id', project_id);
  if (result.error) {
    console.error('Error fetching project topics:', result.error);
    return [];
  }
  return (result.data ?? []) as ProjectTopic[];
}

export async function getProjectTopic(project_id: number, topic_id: number): Promise<ProjectTopic | undefined> {
  const { data, error } = await db
    .from('project_topics')
    .select('*')
    .eq('project_id', project_id)
    .eq('topic_id', topic_id)
    .maybeSingle();
  if (error) {
    console.error('Error fetching project topic:', error);
    return undefined;
  }
  return data as ProjectTopic | undefined;
}

export async function addProjectTopic(project_id: number, topic_id: number): Promise<ProjectTopic | undefined> {
  const { data, error } = await db
    .from('project_topics')
    .insert({ project_id, topic_id })
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error adding project topic:', error);
    return undefined;
  }
  return data as ProjectTopic | undefined;
}

export async function removeProjectTopic(project_id: number, topic_id: number): Promise<boolean> {
  const { error } = await db
    .from('project_topics')
    .delete()
    .eq('project_id', project_id)
    .eq('topic_id', topic_id);
  if (error) {
    console.error('Error removing project topic:', error);
    return false;
  }
  return true;
}
