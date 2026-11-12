import { db } from '../lib/supabase';
import { topics } from '../models/topics';

export interface Topic {
  id: number;
  name: string;
}

export async function getTopics(): Promise<Topic[]> {
  const result = await db.from('topics').select('*');
  return result as unknown as Topic[];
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
  const result = await db.from('topics').delete().eq('id', id);
  return !!result.count;
}
