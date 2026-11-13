import { describe, it, expect, vi } from 'vitest';
import { ProjectService } from '../src/services/project.service';
import * as projectRepository from '../src/repositories/project.repository';

vi.mock('../src/repositories/project.repository', () => ({
  getProjects: vi.fn(),
  getProjectById: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

describe('ProjectService', () => {
  const service = new ProjectService();

  it('should return all projects', async () => {
    const mockProjects = [
    {
      id: 1,
      title: 'Test Project',
      description: 'Test description',
      objective: 'Test objective',
      estimatedDurationMonths: 6,
      createdBy: 'user1',
      moderationStatus: 'pending',
      projectStatus: null,
      reviewedBy: null,
      reviewedAt: null,
      rejectionReason: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
    vi.mocked(projectRepository.getProjects).mockResolvedValue(mockProjects);
    
    const result = await service.getAll();
    expect(result).toEqual(mockProjects);
  });

  it('should create a project', async () => {
    const mockData = { title: 'New Project', description: 'Desc', objective: 'Obj', estimatedDurationMonths: 6, createdBy: 'user1' };
    const mockResult = {
    id: 2,
    ...mockData,
    moderationStatus: 'pending',
    projectStatus: null,
    reviewedBy: null,
    reviewedAt: null,
    rejectionReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
    vi.mocked(projectRepository.createProject).mockResolvedValue(mockResult);
    
    const result = await service.create(mockData);
    expect(result).toEqual(mockResult);
  });

  it('should delete a project', async () => {
    vi.mocked(projectRepository.deleteProject).mockResolvedValue(true);
    
    const result = await service.delete(1);
    expect(result).toBe(true);
  });
});
