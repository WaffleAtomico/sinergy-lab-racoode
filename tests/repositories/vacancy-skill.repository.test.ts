import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSkillsByVacancy,
  getVacancySkill,
  addVacancySkill,
  removeVacancySkill,
} from '../../src/repositories/vacancy-skill.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const vacancySkill = { vacancy_id: 4, skill_id: 2 };

describe('vacancy-skill.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getSkillsByVacancy returns the skills of a vacancy', async () => {
    const query = createQuery({ data: [vacancySkill], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getSkillsByVacancy(4)).resolves.toEqual([vacancySkill]);
    expect(mockFrom).toHaveBeenCalledWith('vacancy_skills');
    expect(query.eq).toHaveBeenCalledWith('vacancy_id', 4);
  });

  it('getSkillsByVacancy falls back to an empty array on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(getSkillsByVacancy(4)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getVacancySkill matches both key columns', async () => {
    const query = createQuery({ data: vacancySkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getVacancySkill(4, 2)).resolves.toEqual(vacancySkill);
    expect(query.eq).toHaveBeenNthCalledWith(1, 'vacancy_id', 4);
    expect(query.eq).toHaveBeenNthCalledWith(2, 'skill_id', 2);
  });

  it('addVacancySkill inserts the pair and returns the row', async () => {
    const query = createQuery({ data: vacancySkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(addVacancySkill(4, 2)).resolves.toEqual(vacancySkill);
    expect(query.insert).toHaveBeenCalledWith(vacancySkill);
  });

  it('removeVacancySkill returns true when the row is deleted', async () => {
    const query = createQuery({ data: vacancySkill, error: null });
    mockFrom.mockReturnValue(query);

    await expect(removeVacancySkill(4, 2)).resolves.toBe(true);
    expect(query.delete).toHaveBeenCalled();
  });

  it('removeVacancySkill returns false on error', async () => {
    mockFrom.mockReturnValue(createQuery({ data: null, error: { message: 'boom' } }));
    const errorSpy = silenceConsoleError();

    await expect(removeVacancySkill(4, 2)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
