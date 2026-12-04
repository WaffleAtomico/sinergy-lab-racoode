import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VacancyService } from '../../src/services/vacancy.service';
import * as vacancyRepository from '../../src/repositories/vacancy.repository';

vi.mock('../../src/repositories/vacancy.repository', () => ({
  getVacanciesByProject: vi.fn(),
  getVacancyById: vi.fn(),
  createVacancy: vi.fn(),
  updateVacancy: vi.fn(),
  deleteVacancy: vi.fn(),
}));

const mocked = vi.mocked(vacancyRepository);

describe('VacancyService', () => {
  const service = new VacancyService();

  const vacancyInput = {
    projectId: 7,
    careerId: 2,
    title: 'Backend developer',
    description: 'Build the API',
    positionsTotal: 2,
    hoursPerWeek: 15,
    collaborationType: 'volunteer' as const,
    isUrgent: true,
    status: 'open' as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getByProject filters by the project id', async () => {
    mocked.getVacanciesByProject.mockResolvedValue([]);

    await expect(service.getByProject(7)).resolves.toEqual([]);
    expect(mocked.getVacanciesByProject).toHaveBeenCalledWith(7);
  });

  it('getById returns the matching vacancy', async () => {
    mocked.getVacancyById.mockResolvedValue(undefined);

    await expect(service.getById(10)).resolves.toBeUndefined();
    expect(mocked.getVacancyById).toHaveBeenCalledWith(10);
  });

  it('create maps the DTO to the repository snake_case shape', async () => {
    mocked.createVacancy.mockResolvedValue({} as never);

    await service.create(vacancyInput);

    expect(mocked.createVacancy).toHaveBeenCalledWith({
      project_id: 7,
      career_id: 2,
      title: 'Backend developer',
      description: 'Build the API',
      positions_total: 2,
      hours_per_week: 15,
      collaboration_type: 'volunteer',
      is_urgent: true,
      status: 'open',
    });
  });

  it('update forwards the partial vacancy to the repository', async () => {
    const partial = { status: 'closed' };
    mocked.updateVacancy.mockResolvedValue({} as never);

    await service.update(10, partial);

    expect(mocked.updateVacancy).toHaveBeenCalledWith(10, partial);
  });

  it('delete returns the repository result', async () => {
    mocked.deleteVacancy.mockResolvedValue(false);

    await expect(service.delete(10)).resolves.toBe(false);
    expect(mocked.deleteVacancy).toHaveBeenCalledWith(10);
  });

  it('delete returns conflict when related records exist', async () => {
    mocked.deleteVacancy.mockResolvedValueOnce('conflict');

    await expect(service.delete(10)).resolves.toBe('conflict');
    expect(mocked.deleteVacancy).toHaveBeenCalledWith(10);
  });

  it('delete propagates unexpected repository errors', async () => {
    mocked.deleteVacancy.mockRejectedValueOnce(new Error('timeout'));

    await expect(service.delete(10)).rejects.toThrow('timeout');
  });

  it('propagates repository errors', async () => {
    mocked.getVacancyById.mockRejectedValue(new Error('timeout'));

    await expect(service.getById(1)).rejects.toThrow('timeout');
  });

  it('cubre create con todos los campos opcionales y valores por defecto', async () => {
    const service = new VacancyService();

    // 1. Con todos los campos opcionales informados
    await service.create({
      projectId: 10,
      careerId: 3,
      title: 'Frontend Dev',
      description: 'React + TS',
      positionsTotal: 2,
      hoursPerWeek: 12,
      collaborationType: 'paid',
      isUrgent: true,
      status: 'closed',
    });

    // 2. Con valores por defecto (sin careerId ni opcionales)
    await service.create({
      projectId: 10,
      title: 'Backend Dev',
      description: 'Node.js',
    });

    // 3. Consulta por proyecto
    await service.getByProject(10);
  });
});
