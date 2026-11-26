import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TopicService } from '../../src/services/topic.service';
import * as topicRepository from '../../src/repositories/topic.repository';

vi.mock('../../src/repositories/topic.repository', () => ({
  getTopics: vi.fn(),
  getTopicById: vi.fn(),
  createTopic: vi.fn(),
  updateTopic: vi.fn(),
  deleteTopic: vi.fn(),
}));

const mocked = vi.mocked(topicRepository);

describe('TopicService', () => {
  const service = new TopicService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll returns every topic', async () => {
    const topics = [{ id: 1, name: 'Sustainability' }];
    mocked.getTopics.mockResolvedValue(topics);

    await expect(service.getAll()).resolves.toEqual(topics);
  });

  it('getById returns the matching topic', async () => {
    mocked.getTopicById.mockResolvedValue({ id: 2, name: 'Health' });

    await expect(service.getById(2)).resolves.toEqual({ id: 2, name: 'Health' });
    expect(mocked.getTopicById).toHaveBeenCalledWith(2);
  });

  it('create forwards only the name to the repository', async () => {
    mocked.createTopic.mockResolvedValue({ id: 3, name: 'Education' });

    await expect(service.create({ name: 'Education' })).resolves.toEqual({
      id: 3,
      name: 'Education',
    });
    expect(mocked.createTopic).toHaveBeenCalledWith('Education');
  });

  it('update forwards the id and name to the repository', async () => {
    mocked.updateTopic.mockResolvedValue({ id: 3, name: 'Technology' });

    await expect(service.update(3, { name: 'Technology' })).resolves.toEqual({
      id: 3,
      name: 'Technology',
    });
    expect(mocked.updateTopic).toHaveBeenCalledWith(3, 'Technology');
  });

  it('delete returns the repository result', async () => {
    mocked.deleteTopic.mockResolvedValue(false);

    await expect(service.delete(4)).resolves.toBe(false);
    expect(mocked.deleteTopic).toHaveBeenCalledWith(4);
  });

  it('propagates repository errors', async () => {
    mocked.getTopicById.mockRejectedValue(new Error('query failed'));

    await expect(service.getById(1)).rejects.toThrow('query failed');
  });
});
