/**
 * UPDATE - PUT /applications/{id}
 * Updates an existing job application
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { updateApplication } from '../lib/dynamodb';
import { validateUpdateInput, isValidUUID } from '../lib/validation';
import { success, badRequest, notFound, internalError } from '../lib/responses';
import { setLogContext, logInfo, logError } from '../lib/logger';
import { UpdateJobApplicationInput } from '../types';

export async function handler(
  event: APIGatewayProxyEvent,
  context: Context
): Promise<APIGatewayProxyResult> {
  setLogContext({
    requestId: context.awsRequestId,
    functionName: context.functionName,
    path: event.path,
    method: event.httpMethod,
  });

  const id = event.pathParameters?.id;

  logInfo('Received update job application request', { applicationId: id });

  try {
    // Validate ID
    if (!id) {
      return badRequest('Application ID is required');
    }

    if (!isValidUUID(id)) {
      return badRequest('Invalid application ID format');
    }

    // Parse request body
    let body: unknown;
    try {
      body = JSON.parse(event.body || '{}');
    } catch {
      logError('Invalid JSON in request body');
      return badRequest('Invalid JSON in request body');
    }

    // Validate input
    const validation = validateUpdateInput(body);
    if (!validation.valid) {
      logInfo('Validation failed', { errors: validation.errors });
      return badRequest(validation.errors.join(', '));
    }

    const updates = body as UpdateJobApplicationInput;

    // Update application
    const updated = await updateApplication(id, updates);

    if (!updated) {
      logInfo('Application not found for update', { applicationId: id });
      return notFound(`Job application with ID ${id} not found`);
    }

    logInfo('Application updated successfully', { applicationId: id });

    return success({
      message: 'Job application updated successfully',
      application: updated,
    });
  } catch (error) {
    logError('Failed to update job application', error as Error, { applicationId: id });
    return internalError('Failed to update job application');
  }
}
