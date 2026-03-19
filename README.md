# Mental Health Assessment App

## Run app

```powershell
Set-Location -Path "C:\Users\rudra\Desktop\CC\proj"
npm install
npm run dev
```

## Save results directly to DynamoDB (no API Gateway)

Prereqs:
- Create a DynamoDB table and set environment `DDB_TABLE` to its name
- Ensure AWS credentials are available (env vars or default profile)

Example (PowerShell):

```powershell
$env:DDB_TABLE = "YourTableName"
$env:AWS_REGION = "us-east-1"
# If not using a configured profile, also set:
# $env:AWS_ACCESS_KEY_ID = "..."
# $env:AWS_SECRET_ACCESS_KEY = "..."

npm run save:result -- "{\"userId\":\"user-123\",\"score\":18,\"answers\":{\"0\":2,\"1\":1}}"
```

Item shape (PK/SK single-table pattern):

```json
{
  "pk": "ASSESSMENT#user-123",
  "sk": "RESULT#<time>#<uuid>",
  "assessmentId": "<uuid>",
  "userId": "user-123",
  "score": 18,
  "answers": { "0": 2, "1": 1 },
  "interpretation": "Moderate symptoms",
  "createdAt": "2025-10-28T12:34:56.000Z"
}
```








