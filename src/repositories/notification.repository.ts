import { db } from '../lib/supabase';

export interface Notification {
  id: number;
  recipient_id: string;
  notification_type: string;
  title: string;
  message: string;
  read_at?: string;
  created_at: string;
}

export async function getNotificationsByRecipient(recipientId: string): Promise<Notification[]> {
  const { data, error } = await db
    .from('notifications')
    .select('*')
    .eq('recipient_id', recipientId);

  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }

  return data as Notification[];
}

export async function markNotificationAsRead(id: number, readAt: string): Promise<Notification | undefined> {
  const result = await db
    .from('notifications')
    .update({ read_at: readAt })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (result.error) {
    console.error('Error marking notification as read:', result.error);
    return undefined;
  }
  return result.data as Notification | undefined;
}

export async function createNotification(data: {
  recipientId: string;
  notificationType: string;
  title: string;
  message: string;
}): Promise<Notification> {
  const result = await db
  .from('notifications')
  .insert({
    recipient_id: data.recipientId,
    notification_type: data.notificationType,
    title: data.title,
    message: data.message,
  })
  .select()
  .maybeSingle();
  if (result.error) {
    throw new Error('Failed to create notification');
  }
  return result.data as Notification;
}
