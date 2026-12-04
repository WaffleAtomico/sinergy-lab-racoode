import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApplicationService } from '../../src/services/application.service';
import * as applicationRepository from '../../src/repositories/application.repository';

vi.mock('../../src/repositories/application.repository', () => ({
  getApplicationsByVacancy: vi.fn(),
  getApplicationById: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}));

const mocked = vi.mocked(applicationRepository);

describe('ApplicationService', () => {
  const service = new ApplicationService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getByVacancy filters by the vacancy id', async () => {
    mocked.getApplicationsByVacancy.mockResolvedValue([]);

    await expect(service.getByVacancy(4)).resolves.toEqual([]);
    expect(mocked.getApplicationsByVacancy).toHaveBeenCalledWith(4);
  });

  it('getById returns the matching application', async () => {
    mocked.getApplicationById.mockResolvedValue(undefined);

    await expect(service.getById(9)).resolves.toBeUndefined();
    expect(mocked.getApplicationById).toHaveBeenCalledWith(9);
  });

  it('create maps the DTO to the repository snake_case shape', async () => {
    mocked.createApplication.mockResolvedValue({} as never);

    await service.create({
      vacancyId: 4,
      applicantId: 'profile-1',
      status: 'pending',
      message: 'I am interested',
      reviewedBy: 'admin-1',
    });

    expect(mocked.createApplication).toHaveBeenCalledWith({
      vacancy_id: 4,
      applicant_id: 'profile-1',
      status: 'pending',
      message: 'I am interested',
      reviewed_by: 'admin-1',
    });
  });

  it('create keeps reviewedBy optional', async () => {
    mocked.createApplication.mockResolvedValue({} as never);

    await service.create({
      vacancyId: 4,
      applicantId: 'profile-1',
      status: 'pending',
      message: 'I am interested',
    });

    expect(mocked.createApplication).toHaveBeenCalledWith(
      expect.objectContaining({ reviewed_by: undefined })
    );
  });

  it('update forwards the partial application to the repository', async () => {
    const partial = { status: 'accepted' as const };
    mocked.updateApplication.mockResolvedValue({} as never);

    await service.update(9, partial);

    expect(mocked.updateApplication).toHaveBeenCalledWith(9, partial);
  });

  it('delete returns the repository result', async () => {
    mocked.deleteApplication.mockResolvedValue(true);

    await expect(service.delete(9)).resolves.toBe(true);
    expect(mocked.deleteApplication).toHaveBeenCalledWith(9);
  });

  it('propagates repository errors', async () => {
    mocked.createApplication.mockRejectedValue(new Error('foreign key violation'));

    await expect(
      service.create({
        vacancyId: 4,
        applicantId: 'profile-1',
        status: 'pending',
        message: 'hi',
      })
    ).rejects.toThrow('foreign key violation');
  });

  it('obtiene postulaciones por aplicante', async () => {
    const service = new ApplicationService();
    await service.getByApplicant('user-123');
  });
});
