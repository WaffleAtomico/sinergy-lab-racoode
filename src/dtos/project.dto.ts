export interface ProjectDto {
  title: string;
  description: string;
  objective: string;
  estimated_duration_months: number;
  created_by: string;
  moderation_status?: 'pending' | 'approved' | 'rejected';
  project_status?: 'recruiting' | 'in_progress' | 'completed';
  reviewed_by?: string;
  rejection_reason?: string;
}