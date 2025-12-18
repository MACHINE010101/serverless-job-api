/**
 * DynamoDB client and operations
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  DeleteCommand,
  ScanCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { JobApplication, ApplicationStatus, UpdateJobApplicationInput } from '../types';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

const TABLE_NAME = process.env.TABLE_NAME || 'job-applications';

/**
 * Creates a new job application in DynamoDB
 */
export async function createApplication(application: JobApplication): Promise<JobApplication> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: application,
      ConditionExpression: 'attribute_not_exists(id)',
    })
  );
  return application;
}

/**
 * Gets a job application by ID
 */
export async function getApplication(id: string): Promise<JobApplication | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { id },
    })
  );
  return (result.Item as JobApplication) || null;
}

/**
 * Lists all job applications, optionally filtered by status
 */
export async function listApplications(
  status?: ApplicationStatus,
  limit = 50
): Promise<{ items: JobApplication[]; count: number }> {
  if (status) {
    // Use GSI to query by status
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: 'status-createdAt-index',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': status,
        },
        Limit: limit,
        ScanIndexForward: false, // Most recent first
      })
    );
    return {
      items: (result.Items as JobApplication[]) || [],
      count: result.Count || 0,
    };
  }

  // Scan all items (for demo purposes - in production, consider pagination)
  const result = await docClient.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      Limit: limit,
    })
  );

  // Sort by createdAt descending
  const items = ((result.Items as JobApplication[]) || []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    items,
    count: result.Count || 0,
  };
}

/**
 * Updates an existing job application
 */
export async function updateApplication(
  id: string,
  updates: UpdateJobApplicationInput
): Promise<JobApplication | null> {
  // Build update expression dynamically
  const updateExpressions: string[] = ['#updatedAt = :updatedAt'];
  const expressionAttributeNames: Record<string, string> = {
    '#updatedAt': 'updatedAt',
  };
  const expressionAttributeValues: Record<string, unknown> = {
    ':updatedAt': new Date().toISOString(),
  };

  const fields = ['company', 'position', 'status', 'notes', 'url', 'salary', 'location'] as const;

  for (const field of fields) {
    if (updates[field] !== undefined) {
      updateExpressions.push(`#${field} = :${field}`);
      expressionAttributeNames[`#${field}`] = field;
      expressionAttributeValues[`:${field}`] = updates[field];
    }
  }

  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { id },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ConditionExpression: 'attribute_exists(id)',
        ReturnValues: 'ALL_NEW',
      })
    );
    return result.Attributes as JobApplication;
  } catch (error: unknown) {
    if ((error as { name?: string }).name === 'ConditionalCheckFailedException') {
      return null;
    }
    throw error;
  }
}

/**
 * Deletes a job application by ID
 */
export async function deleteApplication(id: string): Promise<boolean> {
  try {
    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { id },
        ConditionExpression: 'attribute_exists(id)',
      })
    );
    return true;
  } catch (error: unknown) {
    if ((error as { name?: string }).name === 'ConditionalCheckFailedException') {
      return false;
    }
    throw error;
  }
}
