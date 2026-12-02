import { describe, it, expect, vi } from 'vitest';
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

  it('should return all projects', async () => {
    const mockProjects = [project];
    vi.mocked(projectRepository.getProjects).mockResolvedValue(mockProjects);
    
    const result = await service.getAll();
    expect(result).toEqual(mockProjects);
  });

  it('should create a project', async () => {
    const mockResult = {
      id: 2,
      ...newProject,
      moderation_status: 'pending',
      project_status: null,
      reviewed_by: null,
      reviewed_at: null,
      rejection_reason: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    vi.mocked(projectRepository.createProject).mockResolvedValue(mockResult);
    
    const result = await service.create(newProject);
    expect(result).toEqual(mockResult);
  });

  it('should delete a project', async () => {
    vi.mocked(projectRepository.deleteProject).mockResolvedValue(true);
    
    const result = await service.delete(1);
    expect(result).toBe(true);
  });
});
