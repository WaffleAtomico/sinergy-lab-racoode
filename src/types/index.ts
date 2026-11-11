export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface RequestBody<T> {
  body: T;
}

export interface QueryParams {
  params: Record<string, string>;
}

export interface ResponseBody<T> {
  status: number;
  data: T;
}