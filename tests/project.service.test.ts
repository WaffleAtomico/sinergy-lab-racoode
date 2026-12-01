import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProjectService } from '../src/services/project.service';
import * as projectRepository from '../src/repositories/project.repository';
import * as logger from '../src/utils/logger';

vi.mock('../src/repositories/project.repository', () => ({
  getProjects: vi.fn(),
  getProjectById: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

vi.mock('../src/utils/logger', () => ({
  logError: vi.fn(),
}));

const mocked = vi.mocked(projectRepository);
const mockedLogger = vi.mocked(logger);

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

describe('ProjectService', () => {
  const service = new ProjectService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('returns all projects with the default pagination', async () => {
      mocked.getProjects.mockResolvedValue([project]);

      await expect(service.getAll()).resolves.toEqual([project]);
      expect(mocked.getProjects).toHaveBeenCalledWith(10, 0);
    });

    it('forwards custom pagination parameters', async () => {
      mocked.getProjects.mockResolvedValue([]);

      await service.getAll(25, 50);

      expect(mocked.getProjects).toHaveBeenCalledWith(25, 50);
    });

    it('logs and rethrows repository errors', async () => {
      const error = new Error('database down');
      mocked.getProjects.mockRejectedValue(error);

      await expect(service.getAll()).rejects.toThrow('database down');
      expect(mockedLogger.logError).toHaveBeenCalledWith('Service Error: getAll', error);
    });
  });

  describe('getById', () => {
    it('returns the matching project', async () => {
      mocked.getProjectById.mockResolvedValue(project);

      await expect(service.getById(1)).resolves.toEqual(project);
      expect(mocked.getProjectById).toHaveBeenCalledWith(1);
    });

    it('returns undefined when the project does not exist', async () => {
      mocked.getProjectById.mockResolvedValue(undefined);

      await expect(service.getById(99)).resolves.toBeUndefined();
    });

    it('logs and rethrows repository errors', async () => {
      const error = new Error('query failed');
      mocked.getProjectById.mockRejectedValue(error);

      await expect(service.getById(1)).rejects.toThrow('query failed');
      expect(mockedLogger.logError).toHaveBeenCalledWith('Service Error: getById', error);
    });
  });

  describe('getByModerationStatus', () => {
    it('filters projects by moderation status using a large page', async () => {
      const approved = { ...project, id: 2, moderation_status: 'approved' };
      const rejected = { ...project, id: 3, moderation_status: 'rejected' };
      mocked.getProjects.mockResolvedValue([project, approved, rejected]);

      await expect(service.getByModerationStatus('approved')).resolves.toEqual([approved]);
      expect(mocked.getProjects).toHaveBeenCalledWith(100, 0);
    });

    it('returns an empty array when nothing matches', async () => {
      mocked.getProjects.mockResolvedValue([project]);

      await expect(service.getByModerationStatus('approved')).resolves.toEqual([]);
    });
  });

  describe('create', () => {
    it('creates and returns the project', async () => {
      const created = { ...project, id: 2, ...newProject };
      mocked.createProject.mockResolvedValue(created);

      await expect(service.create(newProject)).resolves.toEqual(created);
      expect(mocked.createProject).toHaveBeenCalledWith(newProject);
    });

    it('logs and rethrows repository errors', async () => {
      const error = new Error('insert failed');
      mocked.createProject.mockRejectedValue(error);

      await expect(service.create(newProject)).rejects.toThrow('insert failed');
      expect(mockedLogger.logError).toHaveBeenCalledWith('Service Error: create', error);
    });
  });

  describe('update', () => {
    it('forwards the id and partial data to the repository', async () => {
      const partial = { title: 'Renamed' };
      const updated = { ...project, title: 'Renamed' };
      mocked.updateProject.mockResolvedValue(updated);

      await expect(service.update(1, partial)).resolves.toEqual(updated);
      expect(mocked.updateProject).toHaveBeenCalledWith(1, partial);
    });

    it('returns undefined when the project does not exist', async () => {
      mocked.updateProject.mockResolvedValue(undefined);

      await expect(service.update(99, { title: 'Renamed' })).resolves.toBeUndefined();
    });

    it('logs and rethrows repository errors', async () => {
      const error = new Error('update failed');
      mocked.updateProject.mockRejectedValue(error);

      await expect(service.update(1, { title: 'Renamed' })).rejects.toThrow('update failed');
      expect(mockedLogger.logError).toHaveBeenCalledWith('Service Error: update', error);
    });
  });

  describe('delete', () => {
    it('returns true when the project is deleted', async () => {
      mocked.deleteProject.mockResolvedValue(true);

      await expect(service.delete(1)).resolves.toBe(true);
      expect(mocked.deleteProject).toHaveBeenCalledWith(1);
    });

    it('returns false when the project does not exist', async () => {
      mocked.deleteProject.mockResolvedValue(false);

      await expect(service.delete(99)).resolves.toBe(false);
    });

    it('logs and rethrows repository errors', async () => {
      const error = new Error('delete failed');
      mocked.deleteProject.mockRejectedValue(error);

      await expect(service.delete(1)).rejects.toThrow('delete failed');
      expect(mockedLogger.logError).toHaveBeenCalledWith('Service Error: delete', error);
    });
  });
});
