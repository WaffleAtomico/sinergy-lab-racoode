import { db } from '../lib/supabase';

export interface UpdateMedia {
  id: number;
  project_update_id: number;
  storage_path: string;
  media_type: 'image' | 'video';
  caption?: string;
  alt_text?: string;
  created_at: string;
}

export async function getMediaByProjectUpdate(project_update_id: number): Promise<UpdateMedia[]> {
  const result = await db
    .from('update_media')
    .select('*')
    .eq('project_update_id', project_update_id);
  if (result.error) {
    console.error('Error fetching update media:', result.error);
    return [];
  }
  return (result.data ?? []) as UpdateMedia[];
}

export async function getMediaById(id: number): Promise<UpdateMedia | undefined> {
  const { data, error } = await db
    .from('update_media')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) {
    console.error('Error fetching update media:', error);
    return undefined;
  }
  return data as UpdateMedia | undefined;
}

export async function createMedia(
  data: Omit<UpdateMedia, 'id' | 'created_at'>
): Promise<UpdateMedia | undefined> {
  const { data: created, error } = await db
    .from('update_media')
    .insert(data)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error creating update media:', error);
    return undefined;
  }
  return created as UpdateMedia | undefined;
}

export async function updateMedia(
  id: number,
  data: Partial<Omit<UpdateMedia, 'id' | 'created_at'>>
): Promise<UpdateMedia | undefined> {
  const { data: updated, error } = await db
    .from('update_media')
    .update(data)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error updating update media:', error);
    return undefined;
  }
  return updated as UpdateMedia | undefined;
}

export async function deleteMedia(id: number): Promise<boolean> {
  const { data, error } = await db
    .from('update_media')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) {
    console.error('Error deleting update media:', error);
    return false;
  }
  return !!data;
}
