/**
 * GET - GET /applications/{id}
 * Gets a single job application by ID
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { getApplication } from '../lib/dynamodb';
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

  logInfo('Received get job application request', { applicationId: id });

  try {
    // Validate ID
    if (!id) {
      return badRequest('Application ID is required');
    }

    if (!isValidUUID(id)) {
      return badRequest('Invalid application ID format');
    }

    // Get application
    const application = await getApplication(id);

    if (!application) {
      logInfo('Application not found', { applicationId: id });
      return notFound(`Job application with ID ${id} not found`);
    }

    logInfo('Application retrieved successfully', { applicationId: id });

    return success({ application });
  } catch (error) {
    logError('Failed to get job application', error as Error, { applicationId: id });
    return internalError('Failed to get job application');
  }
}
