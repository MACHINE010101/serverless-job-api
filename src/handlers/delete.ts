/**
 * DELETE - DELETE /applications/{id}
 * Deletes a job application
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { deleteApplication } from '../lib/dynamodb';
import { isValidUUID } from '../lib/validation';
import { success, badRequest, notFound, internalError } from '../lib/responses';
import { setLogContext, logInfo, logError } from '../lib/logger';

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

  logInfo('Received delete job application request', { applicationId: id });

  try {
    // Validate ID
    if (!id) {
      return badRequest('Application ID is required');
    }

    if (!isValidUUID(id)) {
      return badRequest('Invalid application ID format');
    }

    // Delete application
    const deleted = await deleteApplication(id);

    if (!deleted) {
      logInfo('Application not found for deletion', { applicationId: id });
      return notFound(`Job application with ID ${id} not found`);
    }

    logInfo('Application deleted successfully', { applicationId: id });

    return success({
      message: 'Job application deleted successfully',
      id,
    });
  } catch (error) {
    logError('Failed to delete job application', error as Error, { applicationId: id });
    return internalError('Failed to delete job application');
  }
}
