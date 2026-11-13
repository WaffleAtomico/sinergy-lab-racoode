import { db } from '../lib/supabase';
export interface Topic {
  id: number;
  name: string;
}

export async function getTopics(): Promise<Topic[]> {
  const { data, error } = await db.from('topics').select('*');
  if (error) {
    console.error('Error fetching topics:', error);
    return [];
  }
  return data as Topic[];
}

export async function getTopicById(id: number): Promise<Topic | undefined> {
  const result = await db
    .from('topics')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    console.error('Error fetching topic:', result.error);
    return undefined;
  }
  return result.data as Topic | undefined;
}

export async function createTopic(name: string): Promise<Topic> {
  const result = await db.from('topics').insert({ name }).select().maybeSingle();
  if (result.error) {
    console.error('Error creating topic:', result.error);
    throw new Error('Error creating topic');
  }
  return result.data as Topic;
}

export async function updateTopic(id: number, name: string): Promise<Topic | undefined> {
  const result = await db
    .from('topics')
    .update({ name })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (result.error) {
    console.error('Error updating topic:', result.error);
    return undefined;
  }
  return result.data as Topic | undefined;
}

export async function deleteTopic(id: number): Promise<boolean> {
  const { data, error } = await db
    .from('topics')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error deleting topic:', error);
    return false;
  }
  return !!data;
}