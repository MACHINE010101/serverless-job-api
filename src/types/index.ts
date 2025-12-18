/**
 * Job Application type definitions
 */

export type ApplicationStatus = 'applied' | 'interviewing' | 'offered' | 'rejected' | 'accepted';

export interface JobApplication {
  id: string;
  createdAt: string;
  updatedAt: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  notes?: string;
  url?: string;
  salary?: string;
  location?: string;
}

export interface CreateJobApplicationInput {
  company: string;
  position: string;
  status?: ApplicationStatus;
  notes?: string;
  url?: string;
  salary?: string;
  location?: string;
}

export interface UpdateJobApplicationInput {
  company?: string;
  position?: string;
  status?: ApplicationStatus;
  notes?: string;
  url?: string;
  salary?: string;
  location?: string;
}

export interface ApiResponse<T = unknown> {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

export interface ListQueryParams {
  status?: ApplicationStatus;
  limit?: number;
  nextToken?: string;
}
