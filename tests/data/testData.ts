/**
 * Sample test data for unit tests
 */

import { JobApplication, CreateJobApplicationInput, UpdateJobApplicationInput } from '../../src/types';

export const sampleApplication: JobApplication = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  createdAt: '2024-01-15T10:30:00.000Z',
  updatedAt: '2024-01-15T10:30:00.000Z',
  company: 'Tech Corp',
  position: 'Senior Software Engineer',
  status: 'applied',
  notes: 'Applied via company website',
  url: 'https://techcorp.com/careers/123',
  location: 'Remote',
  salary: '$150,000 - $180,000',
};

export const sampleApplicationsList: JobApplication[] = [
  sampleApplication,
  {
    id: '223e4567-e89b-12d3-a456-426614174001',
    createdAt: '2024-01-14T09:00:00.000Z',
    updatedAt: '2024-01-16T14:00:00.000Z',
    company: 'Startup Inc',
    position: 'Full Stack Developer',
    status: 'interviewing',
    notes: 'Phone screen completed',
    location: 'New York, NY',
  },
  {
    id: '323e4567-e89b-12d3-a456-426614174002',
    createdAt: '2024-01-10T08:00:00.000Z',
    updatedAt: '2024-01-17T16:00:00.000Z',
    company: 'Big Enterprise',
    position: 'Backend Engineer',
    status: 'offered',
    salary: '$140,000',
    location: 'San Francisco, CA',
  },
];

export const validCreateInput: CreateJobApplicationInput = {
  company: 'New Company',
  position: 'Software Developer',
  status: 'applied',
  notes: 'Referred by a friend',
};

export const validUpdateInput: UpdateJobApplicationInput = {
  status: 'interviewing',
  notes: 'Had first interview, went well',
};

export const invalidCreateInputs = [
  {
    description: 'missing company',
    input: { position: 'Developer' },
    expectedError: 'company is required',
  },
  {
    description: 'missing position',
    input: { company: 'Test Corp' },
    expectedError: 'position is required',
  },
  {
    description: 'invalid status',
    input: { company: 'Test Corp', position: 'Dev', status: 'invalid' },
    expectedError: 'status must be one of',
  },
  {
    description: 'empty company',
    input: { company: '', position: 'Developer' },
    expectedError: 'company cannot be empty',
  },
];

export const createMockEvent = (overrides: Record<string, unknown> = {}) => ({
  body: null,
  headers: {},
  multiValueHeaders: {},
  httpMethod: 'GET',
  isBase64Encoded: false,
  path: '/applications',
  pathParameters: null,
  queryStringParameters: null,
  multiValueQueryStringParameters: null,
  stageVariables: null,
  requestContext: {
    accountId: '123456789012',
    apiId: 'api123',
    authorizer: null,
    protocol: 'HTTP/1.1',
    httpMethod: 'GET',
    identity: {
      accessKey: null,
      accountId: null,
      apiKey: null,
      apiKeyId: null,
      caller: null,
      clientCert: null,
      cognitoAuthenticationProvider: null,
      cognitoAuthenticationType: null,
      cognitoIdentityId: null,
      cognitoIdentityPoolId: null,
      principalOrgId: null,
      sourceIp: '127.0.0.1',
      user: null,
      userAgent: 'test',
      userArn: null,
    },
    path: '/applications',
    stage: 'dev',
    requestId: 'test-request-id',
    requestTimeEpoch: Date.now(),
    resourceId: 'resource123',
    resourcePath: '/applications',
  },
  resource: '/applications',
  ...overrides,
});

export const createMockContext = () => ({
  callbackWaitsForEmptyEventLoop: false,
  functionName: 'test-function',
  functionVersion: '1',
  invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test',
  memoryLimitInMB: '256',
  awsRequestId: 'test-request-id',
  logGroupName: '/aws/lambda/test',
  logStreamName: '2024/01/15/[$LATEST]abc123',
  getRemainingTimeInMillis: () => 30000,
  done: () => {},
  fail: () => {},
  succeed: () => {},
});
