import json
import os
import urllib.parse
import urllib.request
from decimal import Decimal

from functions.db import table
from functions.towns import town_from_address

OCM_URL = "https://api.openchargemap.io/v3/poi"


def fetch_chargers():
    params = urllib.parse.urlencode({
        "key": os.environ["OCM_API_KEY"], "countrycode": "RS",
        "maxresults": 10000, "compact": "true", "verbose": "false",
    })
    request = urllib.request.Request(
        f"{OCM_URL}?{params}", headers={"User-Agent": "ev-chargers-matf/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def to_item(charger):
    address = charger["AddressInfo"]
    item = {
        "chargerId": str(charger["ID"]),
        "townRaw": address.get("Town"),
        "title": address.get("Title"),
        "addressLine1": address.get("AddressLine1"),
        "postcode": address.get("Postcode"),
        "latitude": Decimal(str(address["Latitude"])),
        "longitude": Decimal(str(address["Longitude"])),
        "numberOfPoints": charger.get("NumberOfPoints"),
        "isRecentlyVerified": charger.get("IsRecentlyVerified"),
    }
    town = town_from_address(address)
    if town:
        item["town"] = town
    return item


def handler(event, context):
    chargers = fetch_chargers()
    with table.batch_writer() as batch:
        for charger in chargers:
            batch.put_item(Item=to_item(charger))
    print(f"Wrote {len(chargers)} chargers")
    return {"written": len(chargers)}
