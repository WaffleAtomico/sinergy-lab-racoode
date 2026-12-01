import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSkillsByProfile,
  getProfileSkill,
  addProfileSkill,
  removeProfileSkill,
} from '../../src/repositories/profile-skill.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const profileSkill = { profile_id: 'profile-1', skill_id: 2 };

describe('profile-skill.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getSkillsByProfile returns the skills of a profile', async () => {
    const query = createQuery({ data: [profileSkill], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getSkillsByProfile('profile-1')).resolves.toEqual([profileSkill]);
    expect(mockFrom).toHaveBeenCalledWith('profile_skills');
    expect(query.eq).toHaveBeenCalledWith('profile_id', 'profile-1');
  });

  it('getSkillsByProfile falls back to an empty array on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(getSkillsByProfile('profile-1')).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getProfileSkill matches both key columns', async () => {
    const query = createQuery({ data: profileSkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getProfileSkill('profile-1', 2)).resolves.toEqual(profileSkill);
    expect(query.eq).toHaveBeenNthCalledWith(1, 'profile_id', 'profile-1');
    expect(query.eq).toHaveBeenNthCalledWith(2, 'skill_id', 2);
  });

  it('addProfileSkill inserts the pair and returns the row', async () => {
    const query = createQuery({ data: profileSkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(addProfileSkill('profile-1', 2)).resolves.toEqual(profileSkill);
    expect(query.insert).toHaveBeenCalledWith(profileSkill);
  });

  it('removeProfileSkill returns true when the row is deleted', async () => {
    const query = createQuery({ data: profileSkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(removeProfileSkill('profile-1', 2)).resolves.toBe(true);
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenNthCalledWith(1, 'profile_id', 'profile-1');
    expect(query.eq).toHaveBeenNthCalledWith(2, 'skill_id', 2);
  });

  it('removeProfileSkill returns false on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(removeProfileSkill('profile-1', 2)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
