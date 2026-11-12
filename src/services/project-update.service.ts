import { ProjectUpdate } from '../repositories/project-update.repository';
import { getProjectUpdatesByProject, createProjectUpdate, deleteProjectUpdate } from '../repositories/project-update.repository';

export class ProjectUpdateService {
  async getByProject(projectId: number): Promise<ProjectUpdate[]> {
    return getProjectUpdatesByProject(projectId);
  }

  async create(data: {
    id: number;
    projectId: number;
    createdBy: string;
    title: string;
    content: string;
    updateType: 'progress' | 'final_result';
  }): Promise<ProjectUpdate> {
    return createProjectUpdate(data);
  }

  async delete(id: number): Promise<boolean> {
    return deleteProjectUpdate(id);
  }
}