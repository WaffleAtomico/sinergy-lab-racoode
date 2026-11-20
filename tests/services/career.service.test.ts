import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CareerService } from '../../src/services/career.service';
import * as careerRepository from '../../src/repositories/career.repository';

vi.mock('../../src/repositories/career.repository', () => ({
  getCareers: vi.fn(),
  getCareerById: vi.fn(),
  createCareer: vi.fn(),
  updateCareer: vi.fn(),
  deleteCareer: vi.fn(),
}));

const mocked = vi.mocked(careerRepository);

describe('CareerService', () => {
  const service = new CareerService();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll returns every career', async () => {
    const careers = [{ id: 1, name: 'Computer Science' }];
    mocked.getCareers.mockResolvedValue(careers);

    await expect(service.getAll()).resolves.toEqual(careers);
  });

  it('getById returns the matching career', async () => {
    mocked.getCareerById.mockResolvedValue({ id: 2, name: 'Design' });

    await expect(service.getById(2)).resolves.toEqual({ id: 2, name: 'Design' });
    expect(mocked.getCareerById).toHaveBeenCalledWith(2);
  });

  it('create forwards only the name to the repository', async () => {
    mocked.createCareer.mockResolvedValue({ id: 3, name: 'Business' });

    await expect(service.create({ name: 'Business' })).resolves.toEqual({
      id: 3,
      name: 'Business',
    });
    expect(mocked.createCareer).toHaveBeenCalledWith('Business');
  });

  it('update forwards the id and name to the repository', async () => {
    mocked.updateCareer.mockResolvedValue({ id: 3, name: 'Marketing' });

    await expect(service.update(3, { name: 'Marketing' })).resolves.toEqual({
      id: 3,
      name: 'Marketing',
    });
    expect(mocked.updateCareer).toHaveBeenCalledWith(3, 'Marketing');
  });

  it('delete returns the repository result', async () => {
    mocked.deleteCareer.mockResolvedValue(true);

    await expect(service.delete(3)).resolves.toBe(true);
    expect(mocked.deleteCareer).toHaveBeenCalledWith(3);
  });

  it('propagates repository errors', async () => {
    mocked.createCareer.mockRejectedValue(new Error('duplicate name'));

    await expect(service.create({ name: 'Business' })).rejects.toThrow('duplicate name');
  });
});
