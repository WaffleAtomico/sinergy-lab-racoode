import { Vacancy } from '../repositories/vacancy.repository';
import {
  getAllVacancies,
  getVacanciesByProject,
  getVacancyById,
  createVacancy,
  updateVacancy,
  deleteVacancy,
} from '../repositories/vacancy.repository';

export class VacancyService {
  async getAll(): Promise<Vacancy[]> {
    return getAllVacancies();
  }

  async getByProject(projectId: number): Promise<Vacancy[]> {
    return getVacanciesByProject(projectId);
  }

  async getById(id: number): Promise<Vacancy | undefined> {
    return getVacancyById(id);
  }

  async create(data: {
    projectId: number;
    careerId?: number | null;
    title: string;
    description: string;
    positionsTotal?: number;
    hoursPerWeek?: number;
    collaborationType?: 'volunteer' | 'paid';
    isUrgent?: boolean;
    status?: 'open' | 'closed';
  }): Promise<Vacancy> {
    return createVacancy({
      project_id: Number(data.projectId),
      ...(data.careerId ? { career_id: Number(data.careerId) } : {}),
      title: data.title,
      description: data.description,
      positions_total: Number(data.positionsTotal) || 1,
      hours_per_week: Number(data.hoursPerWeek) || 6,
      collaboration_type: data.collaborationType || 'volunteer',
      is_urgent: Boolean(data.isUrgent),
      status: data.status || 'open',
    });
  }

  async update(id: number, data: Partial<Vacancy>): Promise<Vacancy | undefined> {
    return updateVacancy(id, data);
  }

  async delete(id: number): Promise<boolean | 'conflict'> {
    return deleteVacancy(id);
  }
}