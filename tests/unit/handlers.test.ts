/**
 * Unit tests for Lambda handlers
 */

import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, QueryCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { handler as createHandler } from '../../src/handlers/create';
import { handler as getHandler } from '../../src/handlers/get';
import { handler as listHandler } from '../../src/handlers/list';
import { handler as updateHandler } from '../../src/handlers/update';
import { handler as deleteHandler } from '../../src/handlers/delete';
import { createMockEvent, createMockContext, sampleApplication, sampleApplicationsList } from '../data/testData';

const ddbMock = mockClient(DynamoDBDocumentClient);

beforeEach(() => {
  ddbMock.reset();
  process.env.TABLE_NAME = 'test-table';
});

describe('Create Handler', () => {
  it('should create a job application successfully', async () => {
    ddbMock.on(PutCommand).resolves({});

    const event = createMockEvent({
      httpMethod: 'POST',
      body: JSON.stringify({
        company: 'Test Corp',
        position: 'Developer',
        status: 'applied',
      }),
    });

    const result = await createHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(201);
    const body = JSON.parse(result.body);
    expect(body.application.company).toBe('Test Corp');
    expect(body.application.position).toBe('Developer');
    expect(body.application.id).toBeDefined();
  });

  it('should return 400 for invalid JSON', async () => {
    const event = createMockEvent({
      httpMethod: 'POST',
      body: 'invalid json',
    });

    const result = await createHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(400);
    const body = JSON.parse(result.body);
    expect(body.message).toContain('Invalid JSON');
  });

  it('should return 400 for missing required fields', async () => {
    const event = createMockEvent({
      httpMethod: 'POST',
      body: JSON.stringify({ company: 'Test' }),
    });

    const result = await createHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(400);
    const body = JSON.parse(result.body);
    expect(body.message).toContain('position is required');
  });
});

describe('Get Handler', () => {
  it('should get a job application by ID', async () => {
    ddbMock.on(GetCommand).resolves({ Item: sampleApplication });

    const event = createMockEvent({
      httpMethod: 'GET',
      pathParameters: { id: sampleApplication.id },
    });

    const result = await getHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.application.id).toBe(sampleApplication.id);
  });

  it('should return 404 for non-existent application', async () => {
    ddbMock.on(GetCommand).resolves({ Item: undefined });

    const event = createMockEvent({
      httpMethod: 'GET',
      pathParameters: { id: '123e4567-e89b-12d3-a456-426614174999' },
    });

    const result = await getHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(404);
  });

  it('should return 400 for invalid UUID', async () => {
    const event = createMockEvent({
      httpMethod: 'GET',
      pathParameters: { id: 'invalid-uuid' },
    });

    const result = await getHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(400);
  });
});

describe('List Handler', () => {
  it('should list all applications', async () => {
    ddbMock.on(ScanCommand).resolves({ 
      Items: sampleApplicationsList,
      Count: sampleApplicationsList.length,
    });

    const event = createMockEvent({
      httpMethod: 'GET',
    });

    const result = await listHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.applications).toHaveLength(3);
  });

  it('should filter by status', async () => {
    const filtered = sampleApplicationsList.filter(a => a.status === 'applied');
    ddbMock.on(QueryCommand).resolves({ 
      Items: filtered,
      Count: filtered.length,
    });

    const event = createMockEvent({
      httpMethod: 'GET',
      queryStringParameters: { status: 'applied' },
    });

    const result = await listHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.applications.every((a: any) => a.status === 'applied')).toBe(true);
  });
});

describe('Update Handler', () => {
  it('should update a job application', async () => {
    const updatedApp = { ...sampleApplication, status: 'interviewing' };
    ddbMock.on(UpdateCommand).resolves({ Attributes: updatedApp });

    const event = createMockEvent({
      httpMethod: 'PUT',
      pathParameters: { id: sampleApplication.id },
      body: JSON.stringify({ status: 'interviewing' }),
    });

    const result = await updateHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.application.status).toBe('interviewing');
  });

  it('should return 404 for non-existent application', async () => {
    const error = new Error('Conditional check failed');
    error.name = 'ConditionalCheckFailedException';
    ddbMock.on(UpdateCommand).rejects(error);

    const event = createMockEvent({
      httpMethod: 'PUT',
      pathParameters: { id: '123e4567-e89b-12d3-a456-426614174999' },
      body: JSON.stringify({ status: 'interviewing' }),
    });

    const result = await updateHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(404);
  });

  it('should return 400 for empty update', async () => {
    const event = createMockEvent({
      httpMethod: 'PUT',
      pathParameters: { id: sampleApplication.id },
      body: JSON.stringify({}),
    });

    const result = await updateHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(400);
  });
});

describe('Delete Handler', () => {
  it('should delete a job application', async () => {
    ddbMock.on(DeleteCommand).resolves({});

    const event = createMockEvent({
      httpMethod: 'DELETE',
      pathParameters: { id: sampleApplication.id },
    });

    const result = await deleteHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.message).toContain('deleted successfully');
  });

  it('should return 404 for non-existent application', async () => {
    const error = new Error('Conditional check failed');
    error.name = 'ConditionalCheckFailedException';
    ddbMock.on(DeleteCommand).rejects(error);

    const event = createMockEvent({
      httpMethod: 'DELETE',
      pathParameters: { id: '123e4567-e89b-12d3-a456-426614174999' },
    });

    const result = await deleteHandler(event as any, createMockContext() as any);

    expect(result.statusCode).toBe(404);
  });
});
