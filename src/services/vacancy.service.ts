import { Vacancy } from '../repositories/vacancy.repository';
import { getVacanciesByProject, getVacancyById, createVacancy, updateVacancy, deleteVacancy } from '../repositories/vacancy.repository';

export class VacancyService {
  async getByProject(projectId: number): Promise<Vacancy[]> {
    return getVacanciesByProject(projectId);
  }

  async getById(id: number): Promise<Vacancy | undefined> {
    return getVacancyById(id);
  }

  async create(data: {
    projectId: number;
    careerId: number;
    title: string;
    description: string;
    positionsTotal: number;
    hoursPerWeek: number;
    collaborationType: 'volunteer' | 'paid';
    isUrgent: boolean;
    status: 'open' | 'closed';
  }): Promise<Vacancy> {
    return createVacancy(data);
  }

  async update(id: number, data: Partial<Vacancy>): Promise<Vacancy | undefined> {
    return updateVacancy(id, data);
  }

  async delete(id: number): Promise<boolean> {
    return deleteVacancy(id);
  }
}