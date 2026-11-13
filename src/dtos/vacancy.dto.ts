export interface VacancyDto {
  project_id: number;
  career_id?: number;
  title: string;
  description: string;
  positions_total: number;
  hours_per_week: number;
  collaboration_type: 'volunteer' | 'paid';
  is_urgent: boolean;
  status?: 'open' | 'closed';
}