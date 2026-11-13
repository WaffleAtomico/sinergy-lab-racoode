import { ProjectMember } from '../repositories/project-member.repository';
import { getProjectMembersByProject, getProjectMemberByProjectAndProfile, addProjectMember, removeProjectMember } from '../repositories/project-member.repository';

export class ProjectMemberService {
  async getByProject(projectId: number): Promise<ProjectMember[]> {
    return getProjectMembersByProject(projectId);
  }

  async getByProjectAndProfile(projectId: number, profileId: string): Promise<ProjectMember | undefined> {
    return getProjectMemberByProjectAndProfile(projectId, profileId);
  }

  async addMember(projectId: number, profileId: string): Promise<ProjectMember | undefined> {
    return addProjectMember(projectId, profileId);
  }

  async removeMember(projectId: number, profileId: string): Promise<ProjectMember | undefined> {
    return removeProjectMember(projectId, profileId);
  }
}