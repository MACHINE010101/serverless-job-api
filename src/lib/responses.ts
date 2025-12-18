/**
 * HTTP response utilities for Lambda handlers
 */

import { APIGatewayProxyResult } from 'aws-lambda';

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

/**
 * Creates a successful response
 */
export function success<T>(data: T, statusCode = 200): APIGatewayProxyResult {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(data),
  };
}

/**
 * Creates a 201 Created response
 */
export function created<T>(data: T): APIGatewayProxyResult {
  return success(data, 201);
}

/**
 * Creates an error response
 */
export function error(
  message: string,
  statusCode: number,
  errorType = 'Error'
): APIGatewayProxyResult {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      error: errorType,
      message,
      statusCode,
    }),
  };
}

/**
 * 400 Bad Request
 */
export function badRequest(message: string): APIGatewayProxyResult {
  return error(message, 400, 'BadRequest');
}

/**
 * 401 Unauthorized
 */
export function unauthorized(message = 'Unauthorized'): APIGatewayProxyResult {
  return error(message, 401, 'Unauthorized');
}

/**
 * 403 Forbidden
 */
export function forbidden(message = 'Forbidden'): APIGatewayProxyResult {
  return error(message, 403, 'Forbidden');
}

/**
 * 404 Not Found
 */
export function notFound(message = 'Resource not found'): APIGatewayProxyResult {
  return error(message, 404, 'NotFound');
}

/**
 * 409 Conflict
 */
export function conflict(message: string): APIGatewayProxyResult {
  return error(message, 409, 'Conflict');
}

/**
 * 500 Internal Server Error
 */
export function internalError(message = 'Internal server error'): APIGatewayProxyResult {
  return error(message, 500, 'InternalServerError');
}
