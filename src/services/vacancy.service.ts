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
  return createVacancy({
    project_id: data.projectId,
    career_id: data.careerId,
    title: data.title,
    description: data.description,
    positions_total: data.positionsTotal,
    hours_per_week: data.hoursPerWeek,
    collaboration_type: data.collaborationType,
    is_urgent: data.isUrgent,
    status: data.status,
  });
}

  async update(id: number, data: Partial<Vacancy>): Promise<Vacancy | undefined> {
    return updateVacancy(id, data);
  }

  async delete(id: number): Promise<boolean | 'conflict'> {
    return deleteVacancy(id);
  }
}