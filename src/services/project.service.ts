import { projects, Project, NewProject } from '../models/projects';
import { 
  getProjects, 
  getProjectById, 
  createProject, 
  updateProject, 
  deleteProject 
} from '../repositories/project.repository';
import * as logger from '../utils/logger';

export class ProjectService {
  async getAll(limit: number = 10, offset: number = 0): Promise<Project[]> {
    try {
      return await getProjects(limit, offset);
    } catch (error) {
      logger.logError('Service Error: getAll', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Project | undefined> {
    try {
      return await getProjectById(id);
    } catch (error) {
      logger.logError('Service Error: getById', error);
      throw error;
    }
  }

  async getByModerationStatus(status: string): Promise<ProjectService[]> {
    const all = await this.getAll(100, 0);
    return all.filter(p => p.moderationStatus === status);
  }

  async create(data: NewProject): Promise<ProjectService> {
    try {
      return await createProject(data);
    } catch (error) {
      logger.logError('Service Error: create', error);
      throw error;
    }
  }

  async update(id: number, data: Partial<NewProject>): Promise<Project | undefined> {
    try {
      return await updateProject(id, data);
    } catch (error) {
      logger.logError('Service Error: update', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      return await deleteProject(id);
    } catch (error) {
      logger.logError('Service Error: delete', error);
      throw error;
    }
  }
}
