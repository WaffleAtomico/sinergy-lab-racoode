import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getProjectUpdatesByProject,
  createProjectUpdate,
  deleteProjectUpdate,
} from '../../src/repositories/project-update.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const update = {
  id: 1,
  project_id: 7,
  created_by: 'profile-1',
  title: 'Milestone reached',
  content: 'We finished the MVP',
  update_type: 'progress',
  created_at: '2026-01-01T00:00:00.000Z',
};

describe('project-update.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getProjectUpdatesByProject returns the updates of a project', async () => {
    const query = createQuery({ data: [update], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectUpdatesByProject(7)).resolves.toEqual([update]);
    expect(mockFrom).toHaveBeenCalledWith('project_updates');
    expect(query.eq).toHaveBeenCalledWith('project_id', 7);
  });

  it('getProjectUpdatesByProject returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getProjectUpdatesByProject(7)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('createProjectUpdate inserts the payload and returns the created row', async () => {
    const query = createQuery({ data: update, error: null });
    mockFrom.mockReturnValue(query);
    const { id, created_at, ...payload } = update;

    await expect(createProjectUpdate(payload)).resolves.toEqual(update);
    expect(query.insert).toHaveBeenCalledWith(payload);
  });

  it('createProjectUpdate throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);

    await expect(
      createProjectUpdate({
        project_id: 7,
        created_by: 'profile-1',
        title: 'Milestone reached',
        content: 'We finished the MVP',
        update_type: 'progress',
      })
    ).rejects.toThrow('Failed to create project update');
  });

  it('deleteProjectUpdate returns true when a row was deleted', async () => {
    const query = createQuery({ data: update, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProjectUpdate(1)).resolves.toBe(true);
  });

  it('deleteProjectUpdate returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProjectUpdate(1)).resolves.toBe(false);
  });

  it('deleteProjectUpdate returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteProjectUpdate(1)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
