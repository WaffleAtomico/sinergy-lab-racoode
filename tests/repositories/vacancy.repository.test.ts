import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getVacanciesByProject,
  getVacancyById,
  createVacancy,
  updateVacancy,
  deleteVacancy,
} from '../../src/repositories/vacancy.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';
import { db } from '../../src/lib/supabase';
const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const vacancy = {
  id: 1,
  project_id: 7,
  career_id: 2,
  title: 'Backend developer',
  description: 'Build the API',
  positions_total: 2,
  hours_per_week: 15,
  collaboration_type: 'volunteer',
  is_urgent: true,
  status: 'open',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

describe('vacancy.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getVacanciesByProject returns the vacancies of a project', async () => {
    const query = createQuery({ data: [vacancy], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getVacanciesByProject(7)).resolves.toEqual([vacancy]);
    expect(mockFrom).toHaveBeenCalledWith('vacancies');
    expect(query.eq).toHaveBeenCalledWith('project_id', 7);
  });

  it('getVacanciesByProject returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getVacanciesByProject(7)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getVacancyById returns the matching vacancy', async () => {
    const query = createQuery({ data: vacancy, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getVacancyById(1)).resolves.toEqual(vacancy);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('getVacancyById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getVacancyById(1)).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createVacancy inserts the payload and returns the created row', async () => {
    const query = createQuery({ data: vacancy, error: null });
    mockFrom.mockReturnValue(query);
    const { id, created_at, updated_at, ...payload } = vacancy;

    await expect(createVacancy(payload)).resolves.toEqual(vacancy);
    expect(query.insert).toHaveBeenCalledWith(payload);
  });

  it('createVacancy throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);

    await expect(
      createVacancy({
        project_id: 7,
        career_id: 2,
        title: 'Backend developer',
        description: 'Build the API',
        positions_total: 2,
        hours_per_week: 15,
        collaboration_type: 'volunteer',
        is_urgent: true,
        status: 'open',
      })
    ).rejects.toThrow('Failed to create vacancy');
  });

  it('updateVacancy updates the row and returns it', async () => {
    const updated = { ...vacancy, status: 'closed' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateVacancy(1, { status: 'closed' })).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ status: 'closed' });
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('updateVacancy returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateVacancy(1, { status: 'closed' })).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteVacancy returns true when a row was deleted', async () => {
    const query = createQuery({ data: vacancy, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteVacancy(1)).resolves.toBe(true);
  });

  it('deleteVacancy returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteVacancy(1)).resolves.toBe(false);
  });

  
  it('deleteVacancy returns conflict when related records exist', async () => {
    const query = createQuery({
      data: null,
      error: {
        code: '23503',
        message: 'Foreign key violation',
      },
    });
    mockFrom.mockReturnValue(query);

    await expect(deleteVacancy(1)).resolves.toBe('conflict');
  });

  it('deleteVacancy throws on unexpected errors', async () => {
    const error = { message: 'boom' };
    const query = createQuery({ data: null, error });
    mockFrom.mockReturnValue(query);

    await expect(deleteVacancy(1)).rejects.toEqual(error);
  });

  it('elimina una vacante, detecta conflicto FK (23503) y propaga otros errores', async () => {
    // 1. Eliminación exitosa -> true
    vi.mocked(db.from).mockReturnValueOnce({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: { id: 1 }, error: null }),
          }),
        }),
      }),
    } as never);
    expect(await deleteVacancy(1)).toBe(true);

    // 2. Vacante inexistente -> false
    vi.mocked(db.from).mockReturnValueOnce({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      }),
    } as never);
    expect(await deleteVacancy(999)).toBe(false);

    // 3. Conflicto de llave foránea (código 23503) -> 'conflict'
    vi.mocked(db.from).mockReturnValueOnce({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { code: '23503' } }),
          }),
        }),
      }),
    } as never);
    expect(await deleteVacancy(2)).toBe('conflict');

    // 4. Otro error de BD -> lanza excepción
    const dbError = new Error('Unexpected DB failure');
    vi.mocked(db.from).mockReturnValueOnce({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: dbError }),
          }),
        }),
      }),
    } as never);
    await expect(deleteVacancy(3)).rejects.toThrow('Unexpected DB failure');
  });
});
