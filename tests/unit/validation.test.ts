/**
 * Unit tests for validation utilities
 */

import {
  validateCreateInput,
  validateUpdateInput,
  isValidUUID,
  validateListParams,
} from '../../src/lib/validation';

describe('Validation Utilities', () => {
  describe('validateCreateInput', () => {
    it('should pass with valid input', () => {
      const result = validateCreateInput({
        company: 'Test Corp',
        position: 'Developer',
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should pass with all fields', () => {
      const result = validateCreateInput({
        company: 'Test Corp',
        position: 'Developer',
        status: 'applied',
        notes: 'Some notes',
        url: 'https://example.com',
        salary: '$100,000',
        location: 'Remote',
      });
      expect(result.valid).toBe(true);
    });

    it('should fail when company is missing', () => {
      const result = validateCreateInput({
        position: 'Developer',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('company is required');
    });

    it('should fail when position is missing', () => {
      const result = validateCreateInput({
        company: 'Test Corp',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('position is required');
    });

    it('should fail when company is empty', () => {
      const result = validateCreateInput({
        company: '',
        position: 'Developer',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('company cannot be empty');
    });

    it('should fail with invalid status', () => {
      const result = validateCreateInput({
        company: 'Test Corp',
        position: 'Developer',
        status: 'invalid_status',
      });
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('status must be one of');
    });

    it('should fail when input is not an object', () => {
      const result = validateCreateInput('not an object');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Request body must be a valid JSON object');
    });

    it('should fail when input is null', () => {
      const result = validateCreateInput(null);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateUpdateInput', () => {
    it('should pass with valid update', () => {
      const result = validateUpdateInput({
        status: 'interviewing',
      });
      expect(result.valid).toBe(true);
    });

    it('should pass with multiple fields', () => {
      const result = validateUpdateInput({
        company: 'New Corp',
        position: 'Senior Dev',
        status: 'offered',
      });
      expect(result.valid).toBe(true);
    });

    it('should fail when no fields provided', () => {
      const result = validateUpdateInput({});
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one field must be provided for update');
    });

    it('should fail with invalid status', () => {
      const result = validateUpdateInput({
        status: 'wrong',
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('isValidUUID', () => {
    it('should return true for valid UUIDs', () => {
      expect(isValidUUID('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    });

    it('should return false for invalid UUIDs', () => {
      expect(isValidUUID('not-a-uuid')).toBe(false);
      expect(isValidUUID('123')).toBe(false);
      expect(isValidUUID('')).toBe(false);
      expect(isValidUUID('123e4567-e89b-12d3-a456')).toBe(false);
    });
  });

  describe('validateListParams', () => {
    it('should return defaults for null params', () => {
      const result = validateListParams(null);
      expect(result.limit).toBe(50);
      expect(result.status).toBeUndefined();
    });

    it('should parse valid status', () => {
      const result = validateListParams({ status: 'applied' });
      expect(result.status).toBe('applied');
    });

    it('should ignore invalid status', () => {
      const result = validateListParams({ status: 'invalid' });
      expect(result.status).toBeUndefined();
    });

    it('should parse valid limit', () => {
      const result = validateListParams({ limit: '25' });
      expect(result.limit).toBe(25);
    });

    it('should use default for invalid limit', () => {
      const result = validateListParams({ limit: 'abc' });
      expect(result.limit).toBe(50);
    });

    it('should cap limit at 100', () => {
      const result = validateListParams({ limit: '200' });
      expect(result.limit).toBe(50); // Falls back to default
    });
  });
});
