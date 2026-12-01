import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getTopicsByProject,
  getProjectTopic,
  addProjectTopic,
  removeProjectTopic,
} from '../../src/repositories/project-topic.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const projectTopic = { project_id: 1, topic_id: 3 };

describe('project-topic.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getTopicsByProject returns the topics of a project', async () => {
    const query = createQuery({ data: [projectTopic], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getTopicsByProject(1)).resolves.toEqual([projectTopic]);
    expect(mockFrom).toHaveBeenCalledWith('project_topics');
    expect(query.eq).toHaveBeenCalledWith('project_id', 1);
  });

  it('getTopicsByProject falls back to an empty array on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(getTopicsByProject(1)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getProjectTopic matches both key columns', async () => {
    const query = createQuery({ data: projectTopic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectTopic(1, 3)).resolves.toEqual(projectTopic);
    expect(query.eq).toHaveBeenNthCalledWith(1, 'project_id', 1);
    expect(query.eq).toHaveBeenNthCalledWith(2, 'topic_id', 3);
  });

  it('addProjectTopic inserts the pair and returns the row', async () => {
    const query = createQuery({ data: projectTopic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(addProjectTopic(1, 3)).resolves.toEqual(projectTopic);
    expect(query.insert).toHaveBeenCalledWith(projectTopic);
  });

  it('removeProjectTopic returns true when the row is deleted', async () => {
    const query = createQuery({ data: projectTopic, error: null });
    mockFrom.mockReturnValue(query);

    await expect(removeProjectTopic(1, 3)).resolves.toBe(true);
    expect(query.delete).toHaveBeenCalled();
  });

  it('removeProjectTopic returns false on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(removeProjectTopic(1, 3)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
