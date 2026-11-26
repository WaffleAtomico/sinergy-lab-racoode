import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SkillService } from '../../src/services/skill.service';
import * as skillRepository from '../../src/repositories/skill.repository';

vi.mock('../../src/repositories/skill.repository', () => ({
  getSkills: vi.fn(),
  getSkillById: vi.fn(),
  createSkill: vi.fn(),
  updateSkill: vi.fn(),
  deleteSkill: vi.fn(),
}));

const mocked = vi.mocked(skillRepository);

describe('SkillService', () => {
  const service = new SkillService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll returns every skill from the repository', async () => {
    const skills = [{ id: 1, name: 'TypeScript' }];
    mocked.getSkills.mockResolvedValue(skills);

    await expect(service.getAll()).resolves.toEqual(skills);
  });

  it('getById returns the matching skill', async () => {
    mocked.getSkillById.mockResolvedValue({ id: 2, name: 'React' });

    await expect(service.getById(2)).resolves.toEqual({ id: 2, name: 'React' });
    expect(mocked.getSkillById).toHaveBeenCalledWith(2);
  });

  it('getById returns undefined when the skill does not exist', async () => {
    mocked.getSkillById.mockResolvedValue(undefined);

    await expect(service.getById(99)).resolves.toBeUndefined();
  });

  it('create forwards only the name to the repository', async () => {
    mocked.createSkill.mockResolvedValue({ id: 3, name: 'Testing' });

    await expect(service.create({ name: 'Testing' })).resolves.toEqual({
      id: 3,
      name: 'Testing',
    });
    expect(mocked.createSkill).toHaveBeenCalledWith('Testing');
  });

  it('update forwards the id and name to the repository', async () => {
    mocked.updateSkill.mockResolvedValue({ id: 3, name: 'Vitest' });

    await expect(service.update(3, { name: 'Vitest' })).resolves.toEqual({
      id: 3,
      name: 'Vitest',
    });
    expect(mocked.updateSkill).toHaveBeenCalledWith(3, 'Vitest');
  });

  it('delete returns the repository result', async () => {
    mocked.deleteSkill.mockResolvedValue(true);

    await expect(service.delete(3)).resolves.toBe(true);
    expect(mocked.deleteSkill).toHaveBeenCalledWith(3);
  });

  it('propagates repository errors', async () => {
    mocked.getSkills.mockRejectedValue(new Error('database down'));

    await expect(service.getAll()).rejects.toThrow('database down');
  });
});
