import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getProjectMembersByProject,
  getProjectMemberByProjectAndProfile,
  addProjectMember,
  removeProjectMember,
  getProjectMembersByProfile,
} from '../../src/repositories/project-member.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';
import { db } from '../../src/lib/supabase';
const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const member = {
  project_id: 1,
  profile_id: 'profile-1',
  joined_at: '2026-01-01T00:00:00.000Z',
};

describe('project-member.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getProjectMembersByProject returns the members of a project', async () => {
    const query = createQuery({ data: [member], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectMembersByProject(1)).resolves.toEqual([member]);
    expect(mockFrom).toHaveBeenCalledWith('project_members');
    expect(query.eq).toHaveBeenCalledWith('project_id', 1);
  });

  it('getProjectMembersByProject falls back to an empty array when data is null', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectMembersByProject(1)).resolves.toEqual([]);
  });

  it('getProjectMembersByProject returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getProjectMembersByProject(1)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getProjectMemberByProjectAndProfile returns the matching member', async () => {
    const query = createQuery({ data: member, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProjectMemberByProjectAndProfile(1, 'profile-1')).resolves.toEqual(member);
    expect(query.eq).toHaveBeenNthCalledWith(1, 'project_id', 1);
    expect(query.eq).toHaveBeenNthCalledWith(2, 'profile_id', 'profile-1');
  });

  it('getProjectMemberByProjectAndProfile returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getProjectMemberByProjectAndProfile(1, 'profile-1')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('addProjectMember inserts the member and returns the row', async () => {
    const query = createQuery({ data: member, error: null });
    mockFrom.mockReturnValue(query);

    await expect(addProjectMember(1, 'profile-1')).resolves.toEqual(member);
    expect(query.insert).toHaveBeenCalledWith({ project_id: 1, profile_id: 'profile-1' });
  });

  it('addProjectMember returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(addProjectMember(1, 'profile-1')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('removeProjectMember sets left_at and returns the updated row', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-01T00:00:00.000Z'));
    const query = createQuery({
      data: { ...member, left_at: '2026-02-01T00:00:00.000Z' },
      error: null,
    });
    mockFrom.mockReturnValue(query);

    await expect(removeProjectMember(1, 'profile-1')).resolves.toEqual({
      ...member,
      left_at: '2026-02-01T00:00:00.000Z',
    });
    expect(query.update).toHaveBeenCalledWith({ left_at: '2026-02-01T00:00:00.000Z' });

    vi.useRealTimers();
  });

  it('removeProjectMember returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(removeProjectMember(1, 'profile-1')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('obtiene membresías por perfil correctamente', async () => {
    const mockMembers = [{ project_id: 1, profile_id: 'user-1', joined_at: '2026-01-01' }];
    vi.mocked(db.from).mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: mockMembers, error: null }),
      }),
    } as never);

    const res = await getProjectMembersByProfile('user-1');
    expect(res).toEqual(mockMembers);
  });

  it('retorna arreglo vacío si falla getProjectMembersByProfile o data es null', async () => {
    vi.mocked(db.from).mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: new Error('DB error') }),
      }),
    } as never);
    expect(await getProjectMembersByProfile('user-1')).toEqual([]);

    vi.mocked(db.from).mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    } as never);
    expect(await getProjectMembersByProfile('user-1')).toEqual([]);
  });
});
