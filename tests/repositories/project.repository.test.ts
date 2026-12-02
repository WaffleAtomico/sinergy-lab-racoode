import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../../src/repositories/project.repository';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

interface QueryResult {
  data: unknown;
  error: unknown;
}

function createQuery(result: QueryResult) {
  const query: Record<string, unknown> = {};

  const chain = () => query;

  query.select = vi.fn(chain);
  query.insert = vi.fn(chain);
  query.update = vi.fn(chain);
  query.delete = vi.fn(chain);
  query.eq = vi.fn(chain);
  query.range = vi.fn(chain);
  query.maybeSingle = vi.fn(() => Promise.resolve(result));
  query.single = vi.fn(() => Promise.resolve(result));
  query.then = (
    resolve: (value: QueryResult) => unknown,
    reject?: (reason: unknown) => unknown
  ) => Promise.resolve(result).then(resolve, reject);

  return query as Record<string, ReturnType<typeof vi.fn>> & {
    then: (resolve: (value: QueryResult) => unknown, reject?: (reason: unknown) => unknown) => Promise<unknown>;
  };
}

const project = {
  id: 1,
  title: 'Test Project',
  description: 'Test description',
  objective: 'Test objective',
  estimated_duration_months: 6,
  created_by: 'user1',
  moderation_status: 'pending',
  project_status: null,
  reviewed_by: null,
  reviewed_at: null,
  rejection_reason: null,
  created_at: new Date(),
  updated_at: new Date(),
};

const newProject = {
  title: 'New Project',
  description: 'Desc',
  objective: 'Obj',
  estimated_duration_months: 6,
  created_by: 'user1',
};

describe('project.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getProjects applies pagination and returns the rows', async () => {
    const query = createQuery({ data: [project], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjects(10, 20)).resolves.toEqual([project]);
    expect(mockFrom).toHaveBeenCalledWith('projects');
    expect(query.range).toHaveBeenCalledWith(20, 29);
  });

  it('getProjects returns an empty array when data is null', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjects()).resolves.toEqual([]);
  });

  it('getProjects throws on database errors', async () => {
    const query = createQuery({ data: null, error: new Error('connection lost') });
    mockFrom.mockReturnValue(query);

    await expect(getProjects()).rejects.toThrow('connection lost');
  });

  it('getProjectById returns the matching project', async () => {
    const query = createQuery({ data: project, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectById(1)).resolves.toEqual(project);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('getProjectById returns undefined when no row matches', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectById(1)).resolves.toBeUndefined();
  });

  it('getProjectById throws on unexpected errors', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);

    await expect(getProjectById(1)).rejects.toEqual({ message: 'boom' });
  });

  it('createProject maps fields to database column names and forces pending moderation', async () => {
    const query = createQuery({ data: { ...project, ...newProject }, error: null });
    mockFrom.mockReturnValue(query);

    await createProject(newProject);

    expect(query.insert).toHaveBeenCalledWith({
      title: 'New Project',
      description: 'Desc',
      objective: 'Obj',
      estimated_duration_months: 6,
      created_by: 'user1',
      moderation_status: 'pending',
      project_status: undefined,
      reviewed_by: undefined,
      reviewed_at: undefined,
      rejection_reason: undefined,
    });
  });

  it('createProject throws on database errors', async () => {
    const query = createQuery({ data: null, error: new Error('insert failed') });
    mockFrom.mockReturnValue(query);

    await expect(createProject(newProject)).rejects.toThrow('insert failed');
  });

  it('updateProject maps fields and returns the updated row', async () => {
    const updated = { ...project, title: 'Renamed' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateProject(1, { title: 'Renamed' })).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Renamed' })
    );
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('updateProject returns undefined when nothing was updated', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateProject(99, { title: 'Renamed' })).resolves.toBeUndefined();
  });

  it('updateProject throws on database errors', async () => {
    const query = createQuery({ data: null, error: new Error('update failed') });
    mockFrom.mockReturnValue(query);

    await expect(updateProject(1, { title: 'Renamed' })).rejects.toThrow('update failed');
  });

  it('deleteProject returns true when a row was deleted', async () => {
    const query = createQuery({ data: { id: 1 }, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProject(1)).resolves.toBe(true);
  });

  it('deleteProject returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteProject(1)).resolves.toBe(false);
  });

  it('deleteProject throws on database errors', async () => {
    const query = createQuery({ data: null, error: new Error('delete failed') });
    mockFrom.mockReturnValue(query);

    await expect(deleteProject(1)).rejects.toThrow('delete failed');
  });
});
