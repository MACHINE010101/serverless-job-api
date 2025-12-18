# Serverless Job Application Tracker API

A production-style serverless REST API for tracking job applications, built with AWS SAM, Lambda, API Gateway, and DynamoDB.

## Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              AWS Cloud                                        │
│                                                                              │
│  ┌─────────────┐     ┌─────────────────┐     ┌─────────────────────────────┐ │
│  │             │     │                 │     │        DynamoDB             │ │
│  │   Client    │────▶│  API Gateway    │────▶│  ┌───────────────────────┐  │ │
│  │             │     │  (REST API)     │     │  │ job-applications-{env}│  │ │
│  └─────────────┘     │                 │     │  │                       │  │ │
│                      │  - /applications│     │  │ PK: id (UUID)         │  │ │
│                      │  - API Key Auth │     │  │ GSI: status-createdAt │  │ │
│                      └────────┬────────┘     │  └───────────────────────┘  │ │
│                               │              └─────────────────────────────┘ │
│                               ▼                                              │
│                      ┌─────────────────┐     ┌─────────────────────────────┐ │
│                      │     Lambda      │     │       CloudWatch            │ │
│                      │   Functions     │────▶│  - Logs                     │ │
│                      │                 │     │  - 5XX Error Alarm          │ │
│                      │  - create       │     │  - Lambda Error Alarm       │ │
│                      │  - list         │     └─────────────────────────────┘ │
│                      │  - get          │                                     │
│                      │  - update       │                                     │
│                      │  - delete       │                                     │
│                      └─────────────────┘                                     │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

## AWS Services Used

| Service | Purpose |
|---------|---------|
| **API Gateway** | REST API with API Key authentication for write operations |
| **Lambda** | Serverless compute for CRUD operations (Node.js 20.x) |
| **DynamoDB** | NoSQL database with GSI for querying by status |
| **CloudWatch** | Logging and monitoring with alarms |
| **IAM** | Least-privilege access control |

## Features

- Full CRUD operations for job applications
- API Key authentication for write operations (POST, PUT, DELETE)
- Query applications by status using Global Secondary Index
- Structured JSON logging
- Input validation with detailed error messages
- CloudWatch alarms for 5XX errors and Lambda failures
- Multi-environment support (dev/prod)
- Infrastructure as Code with AWS SAM

## Data Model

```typescript
{
  id: string,           // UUID (partition key)
  createdAt: string,    // ISO timestamp
  updatedAt: string,    // ISO timestamp
  company: string,      // Company name
  position: string,     // Job position/title
  status: string,       // applied | interviewing | offered | rejected | accepted
  notes?: string,       // Optional notes
  url?: string,         // Job posting URL
  salary?: string,      // Salary information
  location?: string     // Job location
}
```

## API Endpoints

### Base URL
```
https://{api-id}.execute-api.{region}.amazonaws.com/{stage}
```

### Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/applications` | None | List all applications |
| GET | `/applications?status={status}` | None | Filter by status |
| GET | `/applications/{id}` | None | Get single application |
| POST | `/applications` | API Key | Create application |
| PUT | `/applications/{id}` | API Key | Update application |
| DELETE | `/applications/{id}` | API Key | Delete application |

### Example Requests

#### Create Application
```bash
curl -X POST https://{api-url}/applications \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -d '{
    "company": "Tech Corp",
    "position": "Senior Software Engineer",
    "status": "applied",
    "notes": "Applied via LinkedIn",
    "url": "https://techcorp.com/careers/123",
    "location": "Remote",
    "salary": "$150,000 - $180,000"
  }'
```

#### List Applications
```bash
# List all
curl https://{api-url}/applications

# Filter by status
curl https://{api-url}/applications?status=interviewing

# With limit
curl https://{api-url}/applications?limit=10
```

#### Get Single Application
```bash
curl https://{api-url}/applications/{id}
```

#### Update Application
```bash
curl -X PUT https://{api-url}/applications/{id} \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -d '{
    "status": "interviewing",
    "notes": "Phone screen scheduled for next week"
  }'
```

#### Delete Application
```bash
curl -X DELETE https://{api-url}/applications/{id} \
  -H "x-api-key: YOUR_API_KEY"
```

### Response Examples

#### Success Response (200/201)
```json
{
  "application": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "company": "Tech Corp",
    "position": "Senior Software Engineer",
    "status": "applied",
    "notes": "Applied via LinkedIn",
    "location": "Remote"
  }
}
```

#### Error Response (400/404/500)
```json
{
  "error": "BadRequest",
  "message": "company is required, position is required",
  "statusCode": 400
}
```

## Prerequisites

Before deploying, you need:

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **AWS SAM CLI** installed
4. **Node.js 20.x** installed
5. **npm** or **yarn**

### Installing AWS CLI

```bash
# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Windows
# Download and run: https://awscli.amazonaws.com/AWSCLIV2.msi

# Configure
aws configure
# Enter: AWS Access Key ID, Secret Access Key, Region (e.g., us-east-1), Output format (json)
```

### Installing SAM CLI

```bash
# macOS
brew install aws-sam-cli

# Linux
pipx install aws-sam-cli

# Windows
# Download and run: https://github.com/aws/aws-sam-cli/releases/latest/download/AWS_SAM_CLI_64_PY3.msi

# Verify installation
sam --version
```

## Project Structure

```
serverless-job-api/
├── template.yaml          # SAM template (Infrastructure as Code)
├── package.json           # Node.js dependencies
├── tsconfig.json          # TypeScript configuration
├── jest.config.js         # Jest test configuration
├── src/
│   ├── handlers/          # Lambda function handlers
│   │   ├── create.ts      # POST /applications
│   │   ├── list.ts        # GET /applications
│   │   ├── get.ts         # GET /applications/{id}
│   │   ├── update.ts      # PUT /applications/{id}
│   │   └── delete.ts      # DELETE /applications/{id}
│   ├── lib/               # Shared utilities
│   │   ├── dynamodb.ts    # DynamoDB operations
│   │   ├── validation.ts  # Input validation
│   │   ├── responses.ts   # HTTP response helpers
│   │   └── logger.ts      # Structured logging
│   └── types/             # TypeScript types
│       └── index.ts
└── tests/
    ├── unit/              # Unit tests
    │   ├── handlers.test.ts
    │   ├── validation.test.ts
    │   └── responses.test.ts
    └── data/              # Test data
        └── testData.ts
```

## Deployment

### 1. Install Dependencies

```bash
npm install
```

### 2. Build TypeScript

```bash
npm run build
```

### 3. Deploy to AWS

```bash
# First deployment (guided)
sam build && sam deploy --guided

# Follow prompts:
# - Stack Name: serverless-job-api-dev
# - AWS Region: us-east-1 (or your preferred region)
# - Confirm changes before deploy: Y
# - Allow SAM CLI IAM role creation: Y
# - Save arguments to configuration file: Y
```

### 4. Get API Key

After deployment, retrieve your API key:

```bash
# Get the API Key ID from the stack outputs, then:
aws apigateway get-api-keys --include-values --query "items[?name=='serverless-job-api-dev-key'].value" --output text
```

### Deploy to Production

```bash
sam build && sam deploy --config-env prod --parameter-overrides Environment=prod
```

## Testing

### Run Unit Tests

```bash
npm test
```

### Run Tests with Coverage

```bash
npm run test:coverage
```

### Test Deployed API

```bash
# Set your API URL and Key
export API_URL="https://xxxxx.execute-api.us-east-1.amazonaws.com/dev"
export API_KEY="your-api-key"

# Create
curl -X POST $API_URL/applications \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"company": "Test Corp", "position": "Developer"}'

# List
curl $API_URL/applications
```

## Local Development

### Run Locally with SAM

```bash
# Start local API
sam local start-api

# Invoke single function
sam local invoke CreateJobApplicationFunction -e events/create.json
```

### Run Tests in Watch Mode

```bash
npm test -- --watch
```

## Cost Estimate

This architecture is designed to be **AWS Free Tier friendly**:

| Service | Free Tier | Estimated Cost (Low Traffic) |
|---------|-----------|------------------------------|
| Lambda | 1M requests/month | $0 |
| API Gateway | 1M requests/month | $0 |
| DynamoDB | 25GB storage, 25 RCU/WCU | $0 |
| CloudWatch | 5GB logs | $0 |

**Total estimated cost for portfolio/demo use: $0/month**

## Security Features

- API Key authentication for write operations
- IAM roles with least-privilege permissions
- No hardcoded credentials
- Input validation on all endpoints
- CORS headers configured

## Cleanup

To delete all resources:

```bash
sam delete --stack-name serverless-job-api-dev
```

## License

MIT

---

**Built for portfolio demonstration purposes. Feel free to fork and modify!**
