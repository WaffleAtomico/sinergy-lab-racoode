import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
} from '../../src/repositories/topic.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const topic = { id: 1, name: 'Sustainability' };

describe('topic.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getTopics returns every topic', async () => {
    const query = createQuery({ data: [topic], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getTopics()).resolves.toEqual([topic]);
    expect(mockFrom).toHaveBeenCalledWith('topics');
  });

  it('getTopics returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getTopics()).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getTopicById returns the matching topic', async () => {
    const query = createQuery({ data: topic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getTopicById(1)).resolves.toEqual(topic);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('getTopicById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getTopicById(1)).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createTopic inserts the name and returns the created row', async () => {
    const query = createQuery({ data: topic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(createTopic('Sustainability')).resolves.toEqual(topic);
    expect(query.insert).toHaveBeenCalledWith({ name: 'Sustainability' });
  });

  it('createTopic throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(createTopic('Sustainability')).rejects.toThrow('Error creating topic');

    errorSpy.mockRestore();
  });

  it('updateTopic updates the name and returns the updated row', async () => {
    const updated = { ...topic, name: 'Climate' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateTopic(1, 'Climate')).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ name: 'Climate' });
  });

  it('updateTopic returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateTopic(1, 'Climate')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteTopic returns true when a row was deleted', async () => {
    const query = createQuery({ data: topic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteTopic(1)).resolves.toBe(true);
  });

  it('deleteTopic returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteTopic(1)).resolves.toBe(false);
  });

  it('deleteTopic returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteTopic(1)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
