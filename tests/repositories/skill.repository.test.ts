import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../../src/repositories/skill.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

describe('skill.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getSkills returns the rows from the skills table', async () => {
    const skills = [{ id: 1, name: 'TypeScript' }];
    const query = createQuery({ data: skills, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getSkills()).resolves.toEqual(skills);
    expect(mockFrom).toHaveBeenCalledWith('skills');
    expect(query.select).toHaveBeenCalledWith('*');
  });

  it('getSkills returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getSkills()).resolves.toEqual([]);
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it('getSkillById returns the matching row', async () => {
    const skill = { id: 2, name: 'React' };
    const query = createQuery({ data: skill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getSkillById(2)).resolves.toEqual(skill);
    expect(query.eq).toHaveBeenCalledWith('id', 2);
    expect(query.maybeSingle).toHaveBeenCalled();
  });

  it('getSkillById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getSkillById(2)).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createSkill inserts the name and returns the created row', async () => {
    const skill = { id: 3, name: 'Testing' };
    const query = createQuery({ data: skill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(createSkill('Testing')).resolves.toEqual(skill);
    expect(query.insert).toHaveBeenCalledWith({ name: 'Testing' });
  });

  it('createSkill throws a friendly error when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'duplicate' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(createSkill('Testing')).rejects.toThrow('Error creating skill');

    errorSpy.mockRestore();
  });

  it('updateSkill updates the name and returns the updated row', async () => {
    const skill = { id: 3, name: 'Vitest' };
    const query = createQuery({ data: skill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateSkill(3, 'Vitest')).resolves.toEqual(skill);
    expect(query.update).toHaveBeenCalledWith({ name: 'Vitest' });
    expect(query.eq).toHaveBeenCalledWith('id', 3);
  });

  it('updateSkill returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateSkill(3, 'Vitest')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteSkill returns true when a row was deleted', async () => {
    const query = createQuery({ data: { id: 3 }, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteSkill(3)).resolves.toBe(true);
  });

  it('deleteSkill returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteSkill(3)).resolves.toBe(false);
  });

  it('deleteSkill returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteSkill(3)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
