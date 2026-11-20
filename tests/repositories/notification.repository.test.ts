import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getNotificationsByRecipient,
  markNotificationAsRead,
  createNotification,
} from '../../src/repositories/notification.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const notification = {
  id: 1,
  recipient_id: 'profile-1',
  notification_type: 'application',
  title: 'New application',
  message: 'Someone applied',
  created_at: '2026-01-01T00:00:00.000Z',
};

describe('notification.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getNotificationsByRecipient returns the notifications of a recipient', async () => {
    const query = createQuery({ data: [notification], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getNotificationsByRecipient('profile-1')).resolves.toEqual([notification]);
    expect(mockFrom).toHaveBeenCalledWith('notifications');
    expect(query.eq).toHaveBeenCalledWith('recipient_id', 'profile-1');
  });

  it('getNotificationsByRecipient returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getNotificationsByRecipient('profile-1')).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('markNotificationAsRead updates read_at and returns the row', async () => {
    const read = { ...notification, read_at: '2026-01-02T00:00:00.000Z' };
    const query = createQuery({ data: read, error: null });
    mockFrom.mockReturnValue(query);

    await expect(markNotificationAsRead(1, '2026-01-02T00:00:00.000Z')).resolves.toEqual(read);
    expect(query.update).toHaveBeenCalledWith({ read_at: '2026-01-02T00:00:00.000Z' });
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('markNotificationAsRead returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(markNotificationAsRead(1, '2026-01-02T00:00:00.000Z')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createNotification maps the DTO and returns the created row', async () => {
    const query = createQuery({ data: notification, error: null });
    mockFrom.mockReturnValue(query);

    await expect(
      createNotification({
        recipientId: 'profile-1',
        notificationType: 'application',
        title: 'New application',
        message: 'Someone applied',
      })
    ).resolves.toEqual(notification);

    expect(query.insert).toHaveBeenCalledWith({
      recipient_id: 'profile-1',
      notification_type: 'application',
      title: 'New application',
      message: 'Someone applied',
    });
  });

  it('createNotification throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);

    await expect(
      createNotification({
        recipientId: 'profile-1',
        notificationType: 'application',
        title: 'New application',
        message: 'Someone applied',
      })
    ).rejects.toThrow('Failed to create notification');
  });
});
