export interface ProfileDto {
  full_name: string;
  career_id: number;
  semester: number;
  expected_graduation_date?: string;
  role?: 'student' | 'admin';
  profile_photo_storage_path?: string;
  cv_storage_path?: string;
  show_project_history?: boolean;
}