import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getProjectMembersByProject: vi.fn(),
  getProjectMembersByProfile: vi.fn(),
  getProjectMemberByProjectAndProfile: vi.fn(),
  addProjectMember: vi.fn(),
  removeProjectMember: vi.fn(),
}));

vi.mock('../../src/repositories/project-member.repository', () => ({
  getProjectMembersByProject: mocks.getProjectMembersByProject,
  getProjectMembersByProfile: mocks.getProjectMembersByProfile,
  getProjectMemberByProjectAndProfile: mocks.getProjectMemberByProjectAndProfile,
  addProjectMember: mocks.addProjectMember,
  removeProjectMember: mocks.removeProjectMember,
}));

import { ProjectMemberService } from '../../src/services/project-member.service';

describe('ProjectMemberService', () => {
  let service: ProjectMemberService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ProjectMemberService();
  });

  it('getByProject returns the members of a project', async () => {
    const members = [{ project_id: 1, profile_id: 'u1', joined_at: '2026-01-01' }];
    mocks.getProjectMembersByProject.mockResolvedValue(members);

    const res = await service.getByProject(1);

    expect(mocks.getProjectMembersByProject).toHaveBeenCalledWith(1);
    expect(res).toEqual(members);
  });

  it('getByProjectAndProfile looks up a single membership', async () => {
    const member = { project_id: 1, profile_id: 'u1', joined_at: '2026-01-01' };
    mocks.getProjectMemberByProjectAndProfile.mockResolvedValue(member);

    const res = await service.getByProjectAndProfile(1, 'u1');

    expect(mocks.getProjectMemberByProjectAndProfile).toHaveBeenCalledWith(1, 'u1');
    expect(res).toEqual(member);
  });

  it('addMember forwards the project and profile ids', async () => {
    const member = { project_id: 1, profile_id: 'u2', joined_at: '2026-01-02' };
    mocks.addProjectMember.mockResolvedValue(member);

    const res = await service.addMember(1, 'u2');

    expect(mocks.addProjectMember).toHaveBeenCalledWith(1, 'u2');
    expect(res).toEqual(member);
  });

  it('removeMember forwards the project and profile ids', async () => {
    const member = { project_id: 1, profile_id: 'u2', joined_at: '2026-01-02', left_at: '2026-02-01' };
    mocks.removeProjectMember.mockResolvedValue(member);

    const res = await service.removeMember(1, 'u2');

    expect(mocks.removeProjectMember).toHaveBeenCalledWith(1, 'u2');
    expect(res).toEqual(member);
  });

  it('propagates repository errors', async () => {
    mocks.getProjectMembersByProject.mockRejectedValue(new Error('DB failure'));

    await expect(service.getByProject(1)).rejects.toThrow('DB failure');
  });

  it('obtiene membresías por perfil', async () => {
    const members = [{ project_id: 1, profile_id: 'user-123', joined_at: '2026-01-01' }];
    mocks.getProjectMembersByProfile.mockResolvedValue(members);

    const res = await service.getByProfile('user-123');

    expect(mocks.getProjectMembersByProfile).toHaveBeenCalledWith('user-123');
    expect(res).toEqual(members);
  });
});