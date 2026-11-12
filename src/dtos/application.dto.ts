export interface ApplicationDto {
  vacancy_id: number;
  applicant_id: string;
  status?: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  message?: string;
  reviewed_by?: string;
}