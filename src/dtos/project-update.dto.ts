export interface ProjectUpdateDto {
  project_id: number;
  created_by: string;
  title: string;
  content: string;
  update_type: 'progress' | 'final_result';
}