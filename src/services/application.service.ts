import {
  Application,
  getApplicationsByVacancy,
  getApplicationsByApplicant,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../repositories/application.repository';

export class ApplicationService {
  async getByVacancy(vacancyId: number): Promise<Application[]> {
    return getApplicationsByVacancy(vacancyId);
  }

  async getByApplicant(applicantId: string): Promise<Application[]> {
    return getApplicationsByApplicant(applicantId);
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
    return createApplication({
      vacancy_id: data.vacancyId,
      applicant_id: data.applicantId,
      status: data.status,
      message: data.message,
      reviewed_by: data.reviewedBy,
    });
  }

  async update(id: number, data: Partial<Application>): Promise<Application | undefined> {
    return updateApplication(id, data);
  }

  async delete(id: number): Promise<boolean> {
    return deleteApplication(id);
  }
}