import { Profile } from '../repositories/profile.repository';
import { getProfiles, getProfileById, createProfile, updateProfile, deleteProfile } from '../repositories/profile.repository';

export class ProfileService {
  async getAll(): Promise<Profile[]> {
    return getProfiles();
  }

  async getById(id: string): Promise<Profile | undefined> {
    return getProfileById(id);
  }

  async create(data: {
    id: string;
    fullName: string;
    careerId: number;
    semester: number;
    expectedGraduationDate: string;
    role: 'student' | 'admin';
    profilePhotoStoragePath: string;
    cvStoragePath: string;
    showProjectHistory: boolean;
  }): Promise<Profile> {
    return createProfile({
      id: data.id,
      full_name: data.fullName,
      career_id: data.careerId,
      semester: data.semester,
      expected_graduation_date: new Date(data.expectedGraduationDate),
      role: data.role,
      profile_photo_storage_path: data.profilePhotoStoragePath,
      cv_storage_path: data.cvStoragePath,
      show_project_history: data.showProjectHistory,
    });
  }

  async update(id: string, data: Partial<Profile>): Promise<Profile | undefined> {
    return updateProfile(id, data);
  }

  async delete(id: string): Promise<boolean> {
    return deleteProfile(id);
  }
}