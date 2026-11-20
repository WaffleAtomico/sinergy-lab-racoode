import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getCareers,
  getCareerById,
  createCareer,
  updateCareer,
  deleteCareer,
} from '../../src/repositories/career.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const career = { id: 1, name: 'Computer Science' };

describe('career.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getCareers returns every career', async () => {
    const query = createQuery({ data: [career], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getCareers()).resolves.toEqual([career]);
    expect(mockFrom).toHaveBeenCalledWith('careers');
  });

  it('getCareers returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getCareers()).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getCareerById returns the matching career', async () => {
    const query = createQuery({ data: career, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getCareerById(1)).resolves.toEqual(career);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('getCareerById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getCareerById(1)).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createCareer inserts the name and returns the created row', async () => {
    const query = createQuery({ data: career, error: null });
    mockFrom.mockReturnValue(query);

    await expect(createCareer('Computer Science')).resolves.toEqual(career);
    expect(query.insert).toHaveBeenCalledWith({ name: 'Computer Science' });
  });

  it('createCareer throws when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);

    await expect(createCareer('Computer Science')).rejects.toThrow('Failed to create career');
  });

  it('updateCareer updates the name and returns the updated row', async () => {
    const updated = { ...career, name: 'Software Engineering' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateCareer(1, 'Software Engineering')).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ name: 'Software Engineering' });
  });

  it('updateCareer returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateCareer(1, 'Software Engineering')).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteCareer returns true when a row was deleted', async () => {
    const query = createQuery({ data: career, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteCareer(1)).resolves.toBe(true);
  });

  it('deleteCareer returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteCareer(1)).resolves.toBe(false);
  });

  it('deleteCareer returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteCareer(1)).resolves.toBe(false);

    errorSpy.mockRestore();
  });
});
