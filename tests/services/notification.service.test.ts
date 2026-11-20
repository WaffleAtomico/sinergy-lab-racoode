import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotificationService } from '../../src/services/notification.service';
import * as notificationRepository from '../../src/repositories/notification.repository';

vi.mock('../../src/repositories/notification.repository', () => ({
  getNotificationsByRecipient: vi.fn(),
  markNotificationAsRead: vi.fn(),
  createNotification: vi.fn(),
}));

const mocked = vi.mocked(notificationRepository);

describe('NotificationService', () => {
  const service = new NotificationService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getByRecipient returns the notifications of a profile', async () => {
    mocked.getNotificationsByRecipient.mockResolvedValue([]);

    await expect(service.getByRecipient('profile-1')).resolves.toEqual([]);
    expect(mocked.getNotificationsByRecipient).toHaveBeenCalledWith('profile-1');
  });

  it('markAsRead forwards the id and timestamp', async () => {
    const readAt = '2026-01-01T00:00:00.000Z';
    mocked.markNotificationAsRead.mockResolvedValue(undefined);

    await expect(service.markAsRead(1, readAt)).resolves.toBeUndefined();
    expect(mocked.markNotificationAsRead).toHaveBeenCalledWith(1, readAt);
  });

  it('create forwards the notification payload unchanged', async () => {
    const payload = {
      recipientId: 'profile-1',
      notificationType: 'application',
      title: 'New application',
      message: 'Someone applied to your project',
    };
    mocked.createNotification.mockResolvedValue({} as never);

    await service.create(payload);

    expect(mocked.createNotification).toHaveBeenCalledWith(payload);
  });

  it('propagates repository errors', async () => {
    mocked.createNotification.mockRejectedValue(new Error('Failed to create notification'));

    await expect(
      service.create({
        recipientId: 'profile-1',
        notificationType: 'system',
        title: 'Hello',
        message: 'World',
      })
    ).rejects.toThrow('Failed to create notification');
  });
});
