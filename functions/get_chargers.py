from boto3.dynamodb.conditions import Key

from functions.db import table
from functions.responses import json_response
from functions.towns import normalize_town


def handler(event, context):
    params = event.get("queryStringParameters") or {}
    town = normalize_town(params.get("town"))
    if not town:
        return json_response(400, {"error": "Missing town parameter"})

    response = table.query(
        IndexName="TownIndex",
        KeyConditionExpression=Key("town").eq(town),
    )
    chargers = response["Items"]
    return json_response(200, {"count": len(chargers), "chargers": chargers})
