/**
 * CREATE - POST /applications
 * Creates a new job application
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { createApplication } from '../lib/dynamodb';
import { validateCreateInput } from '../lib/validation';
import { created, badRequest, internalError } from '../lib/responses';
import { setLogContext, logInfo, logError } from '../lib/logger';
import { JobApplication, CreateJobApplicationInput } from '../types';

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

  logInfo('Received create job application request');

  try {
    // Parse request body
    let body: unknown;
    try {
      body = JSON.parse(event.body || '{}');
    } catch {
      logError('Invalid JSON in request body');
      return badRequest('Invalid JSON in request body');
    }

    // Validate input
    const validation = validateCreateInput(body);
    if (!validation.valid) {
      logInfo('Validation failed', { errors: validation.errors });
      return badRequest(validation.errors.join(', '));
    }

    const input = body as CreateJobApplicationInput;

    // Create new application
    const now = new Date().toISOString();
    const application: JobApplication = {
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
      company: input.company.trim(),
      position: input.position.trim(),
      status: input.status || 'applied',
      notes: input.notes?.trim(),
      url: input.url?.trim(),
      salary: input.salary?.trim(),
      location: input.location?.trim(),
    };

    await createApplication(application);

    logInfo('Job application created successfully', { applicationId: application.id });

    return created({
      message: 'Job application created successfully',
      application,
    });
  } catch (error) {
    logError('Failed to create job application', error as Error);
    return internalError('Failed to create job application');
  }
}
