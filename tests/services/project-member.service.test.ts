import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProjectMemberService } from '../../src/services/project-member.service';
import * as projectMemberRepository from '../../src/repositories/project-member.repository';

vi.mock('../../src/repositories/project-member.repository', () => ({
  getProjectMembersByProject: vi.fn(),
  getProjectMemberByProjectAndProfile: vi.fn(),
  addProjectMember: vi.fn(),
  removeProjectMember: vi.fn(),
}));

const mocked = vi.mocked(projectMemberRepository);

describe('ProjectMemberService', () => {
  const service = new ProjectMemberService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getByProject returns the members of a project', async () => {
    mocked.getProjectMembersByProject.mockResolvedValue([]);

    await expect(service.getByProject(1)).resolves.toEqual([]);
    expect(mocked.getProjectMembersByProject).toHaveBeenCalledWith(1);
  });

  it('getByProjectAndProfile looks up a single membership', async () => {
    mocked.getProjectMemberByProjectAndProfile.mockResolvedValue(undefined);

    await expect(service.getByProjectAndProfile(1, 'profile-1')).resolves.toBeUndefined();
    expect(mocked.getProjectMemberByProjectAndProfile).toHaveBeenCalledWith(1, 'profile-1');
  });

  it('addMember forwards the project and profile ids', async () => {
    mocked.addProjectMember.mockResolvedValue({} as never);

    await service.addMember(1, 'profile-1');

    expect(mocked.addProjectMember).toHaveBeenCalledWith(1, 'profile-1');
  });

  it('removeMember forwards the project and profile ids', async () => {
    mocked.removeProjectMember.mockResolvedValue(undefined);

    await expect(service.removeMember(1, 'profile-1')).resolves.toBeUndefined();
    expect(mocked.removeProjectMember).toHaveBeenCalledWith(1, 'profile-1');
  });

  it('propagates repository errors', async () => {
    mocked.addProjectMember.mockRejectedValue(new Error('member already exists'));

    await expect(service.addMember(1, 'profile-1')).rejects.toThrow('member already exists');
  });

  it('obtiene membresías por perfil', async () => {
    const service = new ProjectMemberService();
    await service.getByProfile('user-123');
  });
});
