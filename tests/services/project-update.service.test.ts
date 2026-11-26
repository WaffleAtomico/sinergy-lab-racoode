import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProjectUpdateService } from '../../src/services/project-update.service';
import * as projectUpdateRepository from '../../src/repositories/project-update.repository';

vi.mock('../../src/repositories/project-update.repository', () => ({
  getProjectUpdatesByProject: vi.fn(),
  createProjectUpdate: vi.fn(),
  deleteProjectUpdate: vi.fn(),
}));

const mocked = vi.mocked(projectUpdateRepository);

describe('ProjectUpdateService', () => {
  const service = new ProjectUpdateService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getByProject returns the updates of a project', async () => {
    mocked.getProjectUpdatesByProject.mockResolvedValue([]);

    await expect(service.getByProject(1)).resolves.toEqual([]);
    expect(mocked.getProjectUpdatesByProject).toHaveBeenCalledWith(1);
  });

  it('create maps the DTO to the repository snake_case shape', async () => {
    mocked.createProjectUpdate.mockResolvedValue({} as never);

    await service.create({
      projectId: 1,
      createdBy: 'profile-1',
      title: 'Milestone reached',
      content: 'We finished the MVP',
      updateType: 'progress',
    });

    expect(mocked.createProjectUpdate).toHaveBeenCalledWith({
      project_id: 1,
      created_by: 'profile-1',
      title: 'Milestone reached',
      content: 'We finished the MVP',
      update_type: 'progress',
    });
  });

  it('delete returns the repository result', async () => {
    mocked.deleteProjectUpdate.mockResolvedValue(false);

    await expect(service.delete(5)).resolves.toBe(false);
    expect(mocked.deleteProjectUpdate).toHaveBeenCalledWith(5);
  });

  it('propagates repository errors', async () => {
    mocked.getProjectUpdatesByProject.mockRejectedValue(new Error('access denied'));

    await expect(service.getByProject(1)).rejects.toThrow('access denied');
  });
});
