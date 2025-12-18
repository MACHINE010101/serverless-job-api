/**
 * LIST - GET /applications
 * Lists all job applications, optionally filtered by status
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { listApplications } from '../lib/dynamodb';
import { validateListParams } from '../lib/validation';
import { success, internalError } from '../lib/responses';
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

  logInfo('Received list job applications request', {
    queryParams: event.queryStringParameters,
  });

  try {
    // Parse and validate query parameters
    const params = validateListParams(event.queryStringParameters);

    logInfo('Listing applications', { status: params.status, limit: params.limit });

    const result = await listApplications(params.status, params.limit);

    logInfo('Applications retrieved successfully', { count: result.count });

    return success({
      applications: result.items,
      count: result.count,
    });
  } catch (error) {
    logError('Failed to list job applications', error as Error);
    return internalError('Failed to list job applications');
  }
}
