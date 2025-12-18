/**
 * Request validation utilities
 */

import { ApplicationStatus, CreateJobApplicationInput, UpdateJobApplicationInput } from '../types';

const VALID_STATUSES: ApplicationStatus[] = ['applied', 'interviewing', 'offered', 'rejected', 'accepted'];

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates a string field
 */
function validateString(
  value: unknown,
  fieldName: string,
  required: boolean,
  maxLength = 500
): string | null {
  if (value === undefined || value === null) {
    return required ? `${fieldName} is required` : null;
  }
  if (typeof value !== 'string') {
    return `${fieldName} must be a string`;
  }
  if (required && value.trim().length === 0) {
    return `${fieldName} cannot be empty`;
  }
  if (value.length > maxLength) {
    return `${fieldName} cannot exceed ${maxLength} characters`;
  }
  return null;
}

/**
 * Validates the status field
 */
function validateStatus(status: unknown): string | null {
  if (status === undefined || status === null) {
    return null;
  }
  if (typeof status !== 'string' || !VALID_STATUSES.includes(status as ApplicationStatus)) {
    return `status must be one of: ${VALID_STATUSES.join(', ')}`;
  }
  return null;
}

/**
 * Validates input for creating a job application
 */
export function validateCreateInput(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Request body must be a valid JSON object'] };
  }

  const data = input as Record<string, unknown>;

  // Required fields
  const companyError = validateString(data.company, 'company', true, 200);
  if (companyError) errors.push(companyError);

  const positionError = validateString(data.position, 'position', true, 200);
  if (positionError) errors.push(positionError);

  // Optional fields
  const statusError = validateStatus(data.status);
  if (statusError) errors.push(statusError);

  const notesError = validateString(data.notes, 'notes', false, 2000);
  if (notesError) errors.push(notesError);

  const urlError = validateString(data.url, 'url', false, 500);
  if (urlError) errors.push(urlError);

  const salaryError = validateString(data.salary, 'salary', false, 100);
  if (salaryError) errors.push(salaryError);

  const locationError = validateString(data.location, 'location', false, 200);
  if (locationError) errors.push(locationError);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates input for updating a job application
 */
export function validateUpdateInput(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Request body must be a valid JSON object'] };
  }

  const data = input as Record<string, unknown>;

  // Check that at least one field is provided
  const hasFields = ['company', 'position', 'status', 'notes', 'url', 'salary', 'location']
    .some(field => data[field] !== undefined);

  if (!hasFields) {
    return { valid: false, errors: ['At least one field must be provided for update'] };
  }

  // All fields are optional for update, but must be valid if provided
  const companyError = validateString(data.company, 'company', false, 200);
  if (companyError) errors.push(companyError);

  const positionError = validateString(data.position, 'position', false, 200);
  if (positionError) errors.push(positionError);

  const statusError = validateStatus(data.status);
  if (statusError) errors.push(statusError);

  const notesError = validateString(data.notes, 'notes', false, 2000);
  if (notesError) errors.push(notesError);

  const urlError = validateString(data.url, 'url', false, 500);
  if (urlError) errors.push(urlError);

  const salaryError = validateString(data.salary, 'salary', false, 100);
  if (salaryError) errors.push(salaryError);

  const locationError = validateString(data.location, 'location', false, 200);
  if (locationError) errors.push(locationError);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a UUID format
 */
export function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

/**
 * Parses and validates query parameters for listing
 */
export function validateListParams(params: Record<string, string | undefined> | null): {
  status?: ApplicationStatus;
  limit: number;
} {
  const result: { status?: ApplicationStatus; limit: number } = {
    limit: 50, // Default limit
  };

  if (!params) return result;

  if (params.status && VALID_STATUSES.includes(params.status as ApplicationStatus)) {
    result.status = params.status as ApplicationStatus;
  }

  if (params.limit) {
    const limit = parseInt(params.limit, 10);
    if (!isNaN(limit) && limit > 0 && limit <= 100) {
      result.limit = limit;
    }
  }

  return result;
}
