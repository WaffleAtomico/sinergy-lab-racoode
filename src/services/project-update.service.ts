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
    return createProjectUpdate({
      id: data.id,
      project_id: data.projectId,
      created_by: data.createdBy,
      title: data.title,
      content: data.content,
      update_type: data.updateType,
    });
  }

  async delete(id: number): Promise<boolean> {
    return deleteProjectUpdate(id);
  }
}