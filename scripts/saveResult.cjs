#!/usr/bin/env node
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { randomUUID } = require('crypto');

function getRequiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

function interpret(score) {
  if (score <= 9) return 'Minimal symptoms';
  if (score <= 14) return 'Mild symptoms';
  if (score <= 19) return 'Moderate symptoms';
  if (score <= 27) return 'Moderately severe symptoms';
  return 'Severe symptoms';
}

async function main() {
  const arg = process.argv[2] || process.env.INPUT_JSON;
  if (!arg) {
    console.error('Usage: npm run save:result -- "{\"score\":12,\"answers\":{\"0\":1}}" OR set INPUT_JSON env var');
    process.exit(1);
  }
  const input = JSON.parse(arg);
  if (typeof input.score !== 'number' || !input.answers) {
    throw new Error('Input JSON must include score:number and answers:Record<string,number>');
  }

  const TableName = getRequiredEnv('DDB_TABLE');
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new DynamoDBClient({ region });
  const ddb = DynamoDBDocumentClient.from(client);

  const item = {
    pk: `ASSESSMENT#${input.userId || 'ANON'}`,
    sk: `RESULT#${Date.now()}#${randomUUID()}`,
    assessmentId: randomUUID(),
    userId: input.userId || null,
    score: input.score,
    answers: input.answers,
    interpretation: input.interpretation || interpret(input.score),
    createdAt: new Date().toISOString(),
  };

  await ddb.send(new PutCommand({ TableName, Item: item }));
  console.log(JSON.stringify({ ok: true, item }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


