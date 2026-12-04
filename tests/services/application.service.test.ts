import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getApplicationsByVacancy: vi.fn(),
  getApplicationsByApplicant: vi.fn(),
  getApplicationById: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}));

vi.mock('../../src/repositories/application.repository', () => ({
  getApplicationsByVacancy: mocks.getApplicationsByVacancy,
  getApplicationsByApplicant: mocks.getApplicationsByApplicant,
  getApplicationById: mocks.getApplicationById,
  createApplication: mocks.createApplication,
  updateApplication: mocks.updateApplication,
  deleteApplication: mocks.deleteApplication,
}));

import { ApplicationService } from '../../src/services/application.service';

describe('ApplicationService', () => {
  let service: ApplicationService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ApplicationService();
  });

  it('getByVacancy filters by the vacancy id', async () => {
    const items = [{ id: 1, vacancy_id: 4, applicant_id: 'u1', status: 'pending' }];
    mocks.getApplicationsByVacancy.mockResolvedValue(items);

    const res = await service.getByVacancy(4);

    expect(mocks.getApplicationsByVacancy).toHaveBeenCalledWith(4);
    expect(res).toEqual(items);
  });

  it('getById returns the matching application', async () => {
    const item = { id: 2, vacancy_id: 4, applicant_id: 'u1', status: 'pending' };
    mocks.getApplicationById.mockResolvedValue(item);

    const res = await service.getById(2);

    expect(mocks.getApplicationById).toHaveBeenCalledWith(2);
    expect(res).toEqual(item);
  });

  it('create maps the DTO to the repository snake_case shape', async () => {
    const created = { id: 3, vacancy_id: 5, applicant_id: 'u2', status: 'pending' };
    mocks.createApplication.mockResolvedValue(created);

    const res = await service.create({
      vacancyId: 5,
      applicantId: 'u2',
      status: 'pending',
      message: 'Me interesa colaborar',
      reviewedBy: 'admin-1',
    });

    expect(mocks.createApplication).toHaveBeenCalledWith({
      vacancy_id: 5,
      applicant_id: 'u2',
      status: 'pending',
      message: 'Me interesa colaborar',
      reviewed_by: 'admin-1',
    });
    expect(res).toEqual(created);
  });

  it('create keeps reviewedBy optional', async () => {
    mocks.createApplication.mockResolvedValue({ id: 4 });

    await service.create({
      vacancyId: 5,
      applicantId: 'u2',
      status: 'pending',
      message: 'Hola',
    });

    expect(mocks.createApplication).toHaveBeenCalledWith({
      vacancy_id: 5,
      applicant_id: 'u2',
      status: 'pending',
      message: 'Hola',
      reviewed_by: undefined,
    });
  });

  it('update forwards the partial application to the repository', async () => {
    mocks.updateApplication.mockResolvedValue({ id: 2, status: 'accepted' });

    const res = await service.update(2, { status: 'accepted' });

    expect(mocks.updateApplication).toHaveBeenCalledWith(2, { status: 'accepted' });
    expect(res).toEqual({ id: 2, status: 'accepted' });
  });

  it('delete returns the repository result', async () => {
    mocks.deleteApplication.mockResolvedValue(true);

    const res = await service.delete(2);

    expect(mocks.deleteApplication).toHaveBeenCalledWith(2);
    expect(res).toBe(true);
  });

  it('propagates repository errors', async () => {
    mocks.getApplicationsByVacancy.mockRejectedValue(new Error('DB failure'));

    await expect(service.getByVacancy(1)).rejects.toThrow('DB failure');
  });

  it('obtiene postulaciones por aplicante', async () => {
    const items = [{ id: 1, vacancy_id: 2, applicant_id: 'user-123', status: 'pending' }];
    mocks.getApplicationsByApplicant.mockResolvedValue(items);

    const res = await service.getByApplicant('user-123');

    expect(mocks.getApplicationsByApplicant).toHaveBeenCalledWith('user-123');
    expect(res).toEqual(items);
  });
});