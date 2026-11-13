import { Notification } from '../repositories/notification.repository';
import { getNotificationsByRecipient, markNotificationAsRead, createNotification } from '../repositories/notification.repository';

export class NotificationService {
  async getByRecipient(recipientId: string): Promise<Notification[]> {
    return getNotificationsByRecipient(recipientId);
  }

  async markAsRead(id: number, readAt: string): Promise<Notification | undefined> {
    return markNotificationAsRead(id, readAt);
  }

  async create(data: {
    recipientId: string;
    notificationType: string;
    title: string;
    message: string;
  }): Promise<Notification> {
    return createNotification(data);
  }
}