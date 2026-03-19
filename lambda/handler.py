import json
import os
import time
import uuid

import boto3
from botocore.exceptions import BotoCoreError, ClientError


def _headers():
    origin = "http://psychometric-test-platform-221732135.s3-website-us-east-1.amazonaws.com"
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "content-type,x-admin-passkey",
    }


TABLE = os.environ.get("DDB_TABLE")
FROM_EMAIL = os.environ.get("FROM_EMAIL")
WEBSITE_URL = os.environ.get("WEBSITE_URL", "http://psychometric-test-platform-221732135.s3-website-us-east-1.amazonaws.com")
PASSKEY = os.environ.get("PASSKEY")

_ddb = boto3.resource("dynamodb")
_table = _ddb.Table(TABLE) if TABLE else None
_ses = boto3.client("ses")


def _interpret(score: int) -> str:
    if score <= 9:
        return "Minimal symptoms"
    if score <= 14:
        return "Mild symptoms"
    if score <= 19:
        return "Moderate symptoms"
    if score <= 27:
        return "Moderately severe symptoms"
    return "Severe symptoms"


def handler(event, context):
    method = (
        (event.get("requestContext", {}).get("http", {}).get("method"))
        or event.get("httpMethod")
        or "POST"
    )
    path = (
        (event.get("requestContext", {}).get("http", {}).get("path"))
        or event.get("rawPath")
        or "/"
    )
    if isinstance(path, str) and "?" in path:
        path = path.split("?", 1)[0]

    if method == "OPTIONS":
        return {"statusCode": 200, "headers": _headers(), "body": ""}

    if method == "POST" and path in ("/submit", "/"):
        try:
            body_str = event.get("body") or "{}"
            body = json.loads(body_str)
        except Exception:
            return {
                "statusCode": 400,
                "headers": _headers(),
                "body": json.dumps({"ok": False, "error": "invalid json"}),
            }

        user = (body or {}).get("user")
        score = (body or {}).get("score")
        answers = (body or {}).get("answers")
        if not user or not user.get("email") or not isinstance(score, int) or answers is None:
            return {
                "statusCode": 400,
                "headers": _headers(),
                "body": json.dumps({"ok": False, "error": "invalid payload"}),
            }

        item = {
            "pk": f"ASSESSMENT#{user['email']}",
            "sk": f"RESULT#{int(time.time()*1000)}#{uuid.uuid4()}",
            "assessmentId": str(uuid.uuid4()),
            "userEmail": user.get("email"),
            "userName": user.get("fullName"),
            "contact": user.get("contact"),
            "age": user.get("age"),
            "score": score,
            "interpretation": _interpret(score),
            "answers": answers,
            "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }

        try:
            if not _table:
                raise RuntimeError("DDB table not configured")
            _table.put_item(Item=item)
        except (BotoCoreError, ClientError, Exception):
            return {
                "statusCode": 200,
                "headers": _headers(),
                "body": json.dumps({"ok": False}),
            }

        try:
            if FROM_EMAIL:
                total_score = 90
                user_name = user.get('fullName', '')
                score_interpretation = item['interpretation']
                user_score = score
                from_email = FROM_EMAIL
                website_link = WEBSITE_URL
                body_text = (
                    f"Hi {user_name},\n\n"
                    f"Thank you for taking the Psychometric Test!\n"
                    f"We’ve carefully evaluated your responses, and here are your results:\n\n"
                    f"🧮 Your Score: {user_score} / {total_score}\n"
                    f"🧠 Interpretation: {score_interpretation}\n\n\n"
                    f"We truly appreciate your participation and hope these insights help you reflect and grow further.\n"
                    f"If you’d like to retake the test or explore more assessments, you can do so here:\n"
                    f"👉 Take Another Assessment\n\n"
                    f"Warm regards,\n"
                    f"The Psychometric Test Team\n"
                    f"📧 Contact: {from_email}\n\n"
                    f"🌐 Website: {website_link}\n"
                )
                _ses.send_email(
                    Source=FROM_EMAIL,
                    Destination={"ToAddresses": [user["email"]]},
                    Message={
                        "Subject": {"Data": "Your Psychometric Test Result"},
                        "Body": {"Text": {"Data": body_text}},
                    },
                )
        except (BotoCoreError, ClientError, Exception):
            pass

        return {"statusCode": 200, "headers": _headers(), "body": json.dumps({"ok": True})}

    # Admin endpoints - accept passkey via header or query param to avoid custom header preflight
    if path in ("/admin/list", "/admin/delete"):
        provided = (event.get("headers") or {}).get("x-admin-passkey") or (event.get("headers") or {}).get("X-Admin-Passkey")
        if not provided:
            provided = (event.get("queryStringParameters") or {}).get("passkey")
        if not PASSKEY or provided != PASSKEY:
            return {"statusCode": 401, "headers": _headers(), "body": json.dumps({"error": "invalid passkey"})}

    if method == "GET" and path == "/admin/list":
        qsp = event.get("queryStringParameters") or {}
        email = qsp.get("email")
        try:
            if not _table:
                raise RuntimeError("DDB table not configured")
            if email:
                resp = _table.query(
                    KeyConditionExpression=boto3.dynamodb.conditions.Key("pk").eq(f"ASSESSMENT#{email}")
                )
                items = resp.get("Items", [])
            else:
                # Full table scan to list all results (admin-only usage)
                items = []
                scan_kwargs = {}
                while True:
                    resp = _table.scan(**scan_kwargs)
                    items.extend(resp.get("Items", []))
                    if 'LastEvaluatedKey' in resp:
                        scan_kwargs['ExclusiveStartKey'] = resp['LastEvaluatedKey']
                    else:
                        break
            print(f"Found {len(items)} items")
            # DynamoDB returns Decimal types for numbers; ensure JSON serializable
            return {"statusCode": 200, "headers": _headers(), "body": json.dumps(items, default=str)}
        except Exception as e:
            print(f"Error in admin/list: {str(e)}")
            return {"statusCode": 200, "headers": _headers(), "body": json.dumps([])}

    # allow POST as well to avoid CORS preflight on DELETE
    if method in ("DELETE", "POST") and path == "/admin/delete":
        try:
            body = json.loads(event.get("body") or "{}")
        except Exception:
            return {"statusCode": 400, "headers": _headers(), "body": json.dumps({"error": "invalid json"})}
        pk = (body or {}).get("pk")
        sk = (body or {}).get("sk")
        if not pk or not sk:
            return {"statusCode": 400, "headers": _headers(), "body": json.dumps({"error": "pk and sk required"})}
        try:
            if not _table:
                raise RuntimeError("DDB table not configured")
            _table.delete_item(Key={"pk": pk, "sk": sk})
            return {"statusCode": 200, "headers": _headers(), "body": json.dumps({"ok": True})}
        except (BotoCoreError, ClientError, Exception):
            return {"statusCode": 200, "headers": _headers(), "body": json.dumps({"ok": False})}

    return {"statusCode": 404, "headers": _headers(), "body": json.dumps({"error": "Not Found"})}


