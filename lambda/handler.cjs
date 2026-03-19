const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, DeleteCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
const { randomUUID } = require('crypto');

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' }));
const ses = new SESClient({ region: process.env.AWS_REGION || 'us-east-1' });

const TABLE = "MentalHealthAssessment";
const FROM_EMAIL = "yadavr.ananth056@nmims.edu.in"; // verified in SES
const PASSKEY = "AdminAnanth"; // admin passkey

function interpret(score) {
  if (score <= 9) return 'Minimal symptoms';
  if (score <= 14) return 'Mild symptoms';
  if (score <= 19) return 'Moderate symptoms';
  if (score <= 27) return 'Moderately severe symptoms';
  return 'Severe symptoms';
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'content-type,x-admin-passkey',
    'Content-Type': 'application/json'
  };
}

exports.handler = async (event) => {
  try {
    const method = (event && event.requestContext && event.requestContext.http && event.requestContext.http.method) || event.httpMethod || 'POST';
    let path = (event && event.requestContext && event.requestContext.http && event.requestContext.http.path) || event.rawPath || '/';
    if (typeof path === 'string') {
      const q = path.indexOf('?');
      if (q >= 0) path = path.slice(0, q);
    }
    if (method === 'OPTIONS') return { statusCode: 200, headers: corsHeaders(), body: '' };

  if (method === 'POST' && (path === '/submit' || path === '/')) {
    try {
      // Body may come as text/plain JSON
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      const { user, score, answers } = body || {};
      if (!user || !user.email || typeof score !== 'number' || !answers) {
        return { statusCode: 400, headers: corsHeaders(), body: JSON.stringify({ ok: false, error: 'invalid payload' }) };
      }

      const item = {
        pk: `ASSESSMENT#${user.email}`,
        sk: `RESULT#${Date.now()}#${randomUUID()}`,
        assessmentId: randomUUID(),
        userEmail: user.email,
        userName: user.fullName,
        contact: user.contact,
        age: user.age,
        score,
        interpretation: interpret(score),
        answers,
        createdAt: new Date().toISOString(),
      };

      await ddb.send(new PutCommand({ TableName: TABLE, Item: item }));

      // Try email, but do not fail the whole request if SES errors (sandbox, etc.)
      try {
        const emailParams = {
          Destination: { ToAddresses: [user.email] },
          Message: {
            Subject: { Data: 'Your Psychometric Test Result' },
            Body: {
              Text: {
                Data: `Hi ${user.fullName},\n\nThank you for completing the Psychometric Test.\nYour score: ${score}\nInterpretation: ${item.interpretation}\n\nRegards,\nPsychometric Test Platform`,
              },
            },
          },
          Source: FROM_EMAIL,
        };
        await ses.send(new SendEmailCommand(emailParams));
      } catch (e) {
        // Log-only; proceed
        console.log('SES send failed', e);
      }

      return { statusCode: 200, headers: corsHeaders(), body: JSON.stringify({ ok: true }) };
    } catch (err) {
      console.log('Submit error', err);
      return { statusCode: 200, headers: corsHeaders(), body: JSON.stringify({ ok: false }) };
    }
  }

  // Admin endpoints require passkey
  const headers = (event.headers || {});
  const provided = headers['x-admin-passkey'] || headers['X-Admin-Passkey'];
  if ((path === '/admin/list' || path === '/admin/delete') && (!PASSKEY || provided !== PASSKEY)) {
    return { statusCode: 401, headers: corsHeaders(), body: JSON.stringify({ error: 'invalid passkey' }) };
  }

  if (method === 'GET' && path === '/admin/list') {
    const email = (event.queryStringParameters && event.queryStringParameters.email) || undefined;
    const pk = email ? `ASSESSMENT#${email}` : undefined;
    if (!pk) return { statusCode: 400, headers: corsHeaders(), body: JSON.stringify({ error: 'email is required' }) };
    const res = await ddb.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': pk } }));
    return { statusCode: 200, headers: corsHeaders(), body: JSON.stringify(res.Items || []) };
  }

  if (method === 'DELETE' && path === '/admin/delete') {
    let body;
    try {
      body = typeof event.body === 'string' ? JSON.parse(event.body || '{}') : (event.body || {});
    } catch {
      return { statusCode: 400, headers: corsHeaders(), body: JSON.stringify({ error: 'invalid json' }) };
    }
    const { pk, sk } = body || {};
    if (!pk || !sk) return { statusCode: 400, headers: corsHeaders(), body: JSON.stringify({ error: 'pk and sk required' }) };
    await ddb.send(new DeleteCommand({ TableName: TABLE, Key: { pk, sk } }));
    return { statusCode: 200, headers: corsHeaders(), body: JSON.stringify({ ok: true }) };
  }

  return { statusCode: 404, headers: corsHeaders(), body: JSON.stringify({ error: 'Not Found' }) };
  } catch (fatal) {
    console.log('Fatal handler error', fatal);
    return { statusCode: 200, headers: corsHeaders(), body: JSON.stringify({ ok: false }) };
  }
}
