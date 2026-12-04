import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getApplicationsByVacancy,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationsByApplicant,
} from '../../src/repositories/application.repository';
import { createQuery, silenceConsoleError } from '../helpers/supabase-query';
import { db } from '../../src/lib/supabase';
const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));

vi.mock('../../src/lib/supabase', () => ({
  db: { from: mockFrom },
}));

const application = {
  id: 1,
  vacancy_id: 4,
  applicant_id: 'profile-1',
  status: 'pending',
  message: 'I am interested',
  reviewed_by: undefined,
  applied_at: '2026-01-01T00:00:00.000Z',
};

describe('application.repository', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('getApplicationsByVacancy returns the applications of a vacancy', async () => {
    const query = createQuery({ data: [application], error: null });
    mockFrom.mockReturnValue(query);

    await expect(getApplicationsByVacancy(4)).resolves.toEqual([application]);
    expect(mockFrom).toHaveBeenCalledWith('applications');
    expect(query.eq).toHaveBeenCalledWith('vacancy_id', 4);
  });

  it('getApplicationsByVacancy returns an empty array on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getApplicationsByVacancy(4)).resolves.toEqual([]);

    errorSpy.mockRestore();
  });

  it('getApplicationById returns the matching application', async () => {
    const query = createQuery({ data: application, error: null });
    mockFrom.mockReturnValue(query);

    await expect(getApplicationById(1)).resolves.toEqual(application);
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('getApplicationById returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(getApplicationById(1)).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('createApplication inserts the payload and returns the created row', async () => {
    const query = createQuery({ data: application, error: null });
    mockFrom.mockReturnValue(query);
    const { id, applied_at, ...payload } = application;

    await expect(createApplication(payload)).resolves.toEqual(application);
    expect(query.insert).toHaveBeenCalledWith(payload);
  });

  it('createApplication throws a friendly error when the insert fails', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(
      createApplication({
        vacancy_id: 4,
        applicant_id: 'profile-1',
        status: 'pending',
        message: 'hi',
      })
    ).rejects.toThrow('Error creating application');

    errorSpy.mockRestore();
  });

  it('updateApplication updates the row and returns it', async () => {
    const updated = { ...application, status: 'accepted' };
    const query = createQuery({ data: updated, error: null });
    mockFrom.mockReturnValue(query);

    await expect(updateApplication(1, { status: 'accepted' })).resolves.toEqual(updated);
    expect(query.update).toHaveBeenCalledWith({ status: 'accepted' });
    expect(query.eq).toHaveBeenCalledWith('id', 1);
  });

  it('updateApplication returns undefined on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(updateApplication(1, { status: 'accepted' })).resolves.toBeUndefined();

    errorSpy.mockRestore();
  });

  it('deleteApplication returns true when a row was deleted', async () => {
    const query = createQuery({ data: { id: 1 }, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteApplication(1)).resolves.toBe(true);
  });

  it('deleteApplication returns false when no row was deleted', async () => {
    const query = createQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);

    await expect(deleteApplication(1)).resolves.toBe(false);
  });

  it('deleteApplication returns false on error', async () => {
    const query = createQuery({ data: null, error: { message: 'boom' } });
    mockFrom.mockReturnValue(query);
    const errorSpy = silenceConsoleError();

    await expect(deleteApplication(1)).resolves.toBe(false);

    errorSpy.mockRestore();
  });

  it('obtiene postulaciones por aplicante correctamente', async () => {
    const mockApps = [{ id: 1, vacancy_id: 2, applicant_id: 'user-1', status: 'pending' }];
    vi.mocked(db.from).mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: mockApps, error: null }),
      }),
    } as never);

    const res = await getApplicationsByApplicant('user-1');
    expect(res).toEqual(mockApps);
  });

  it('retorna arreglo vacío si falla getApplicationsByApplicant', async () => {
    vi.mocked(db.from).mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: new Error('DB error') }),
      }),
    } as never);

    const res = await getApplicationsByApplicant('user-1');
    expect(res).toEqual([]);
  });
});
