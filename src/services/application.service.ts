import { Application } from '../repositories/application.repository';
import { getApplicationsByVacancy, getApplicationById, createApplication, updateApplication, deleteApplication } from '../repositories/application.repository';

export class ApplicationService {
  async getByVacancy(vacancyId: number): Promise<Application[]> {
    return getApplicationsByVacancy(vacancyId);
  }

  async getById(id: number): Promise<Application | undefined> {
    return getApplicationById(id);
  }

  async create(data: {
    vacancyId: number;
    applicantId: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
    message: string;
    reviewedBy?: string;
  }): Promise<Application> {
    return createApplication(data);
  }

  async update(id: number, data: Partial<Application>): Promise<Application | undefined> {
    return updateApplication(id, data);
  }

  async delete(id: number): Promise<boolean> {
    return deleteApplication(id);
  }
}