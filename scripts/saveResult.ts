import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';

type AssessmentResult = {
  assessmentId?: string;
  userId?: string;
  score: number;
  answers: Record<string, number>;
  createdAt?: string;
  interpretation?: string;
};

function getRequiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

async function main() {
  // Read inputs from CLI JSON or env vars
  const jsonArg = process.argv[2];
  if (!jsonArg) {
    console.error('Usage: node scripts/saveResult.cjs "{\\"score\\": 12, \\"answers\\": {\\"0\\":1}}"');
    process.exit(1);
  }

  const input: AssessmentResult = JSON.parse(jsonArg);
  if (typeof input.score !== 'number' || !input.answers) {
    throw new Error('Input JSON must include score:number and answers:Record<string, number>');
  }

  const TableName = getRequiredEnv('DDB_TABLE');

  const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    } : undefined,
  });
  const ddb = DynamoDBDocumentClient.from(client);

  const item: AssessmentResult & { pk: string; sk: string } = {
    pk: `ASSESSMENT#${input.userId || 'ANON'}`,
    sk: `RESULT#${Date.now()}#${randomUUID()}`,
    assessmentId: randomUUID(),
    userId: input.userId,
    score: input.score,
    answers: input.answers,
    interpretation: input.interpretation,
    createdAt: new Date().toISOString(),
  };

  await ddb.send(new PutCommand({ TableName, Item: item }));
  console.log(JSON.stringify({ ok: true, item }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});








