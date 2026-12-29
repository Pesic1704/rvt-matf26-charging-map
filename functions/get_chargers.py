from boto3.dynamodb.conditions import Key

from functions.db import table
from functions.responses import json_response
from functions.towns import normalize_town


def scan_all():
    response = table.scan()
    items = response["Items"]
    while "LastEvaluatedKey" in response:
        response = table.scan(ExclusiveStartKey=response["LastEvaluatedKey"])
        items += response["Items"]
    return items


def handler(event, context):
    params = event.get("queryStringParameters") or {}
    town = normalize_town(params.get("town"))
    if town:
        chargers = table.query(
            IndexName="TownIndex",
            KeyConditionExpression=Key("town").eq(town),
        )["Items"]
    else:
        chargers = scan_all()
    return json_response(200, {"count": len(chargers), "chargers": chargers})
