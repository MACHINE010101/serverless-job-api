/**
 * Unit tests for response utilities
 */

import {
  success,
  created,
  badRequest,
  notFound,
  internalError,
  unauthorized,
  forbidden,
  conflict,
} from '../../src/lib/responses';

describe('Response Utilities', () => {
  describe('success', () => {
    it('should return 200 status with data', () => {
      const data = { id: '123', name: 'test' };
      const response = success(data);

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual(data);
      expect(response.headers!['Content-Type']).toBe('application/json');
    });

    it('should allow custom status code', () => {
      const response = success({ data: 'test' }, 202);
      expect(response.statusCode).toBe(202);
    });

    it('should include CORS headers', () => {
      const response = success({});
      expect(response.headers!['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers!['Access-Control-Allow-Methods']).toContain('GET');
    });
  });

  describe('created', () => {
    it('should return 201 status', () => {
      const data = { id: 'new-123' };
      const response = created(data);

      expect(response.statusCode).toBe(201);
      expect(JSON.parse(response.body)).toEqual(data);
    });
  });

  describe('badRequest', () => {
    it('should return 400 status with error message', () => {
      const response = badRequest('Invalid input');

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('BadRequest');
      expect(body.message).toBe('Invalid input');
      expect(body.statusCode).toBe(400);
    });
  });

  describe('notFound', () => {
    it('should return 404 status', () => {
      const response = notFound('Resource not found');

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('NotFound');
    });

    it('should use default message', () => {
      const response = notFound();

      const body = JSON.parse(response.body);
      expect(body.message).toBe('Resource not found');
    });
  });

  describe('internalError', () => {
    it('should return 500 status', () => {
      const response = internalError('Something went wrong');

      expect(response.statusCode).toBe(500);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('InternalServerError');
    });
  });

  describe('unauthorized', () => {
    it('should return 401 status', () => {
      const response = unauthorized();

      expect(response.statusCode).toBe(401);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Unauthorized');
    });
  });

  describe('forbidden', () => {
    it('should return 403 status', () => {
      const response = forbidden();

      expect(response.statusCode).toBe(403);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Forbidden');
    });
  });

  describe('conflict', () => {
    it('should return 409 status', () => {
      const response = conflict('Resource already exists');

      expect(response.statusCode).toBe(409);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Conflict');
    });
  });
});
