import asyncio
import os
import re
from datetime import datetime, timezone
from pathlib import Path

import httpx
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from timezonefinder import TimezoneFinder

load_dotenv(Path(__file__).resolve().parents[1] / '.env')

WIKIDATA_SEARCH = "https://www.wikidata.org/w/api.php"
WIKIDATA_ENTITY = "https://www.wikidata.org/wiki/Special:EntityData/{qid}.json"

tf = TimezoneFinder(in_memory=True)


def parse_wikidata_time(time_str: str):
    # Example: +1961-08-04T00:00:00Z
    m = re.match(r"^[+-](\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$", time_str)
    if not m:
        return None, None
    y, mo, d, hh, mm, ss = m.groups()
    return f"{y}-{mo}-{d}", f"{hh}:{mm}"


async def wikidata_search(client: httpx.AsyncClient, name: str):
    params = {
        "action": "wbsearchentities",
        "format": "json",
        "language": "en",
        "type": "item",
        "limit": 5,
        "search": name,
    }
    r = await client.get(WIKIDATA_SEARCH, params=params, timeout=20)
    r.raise_for_status()
    data = r.json()
    for it in data.get("search", []):
        label = (it.get("label") or "").strip().lower()
        if label == name.strip().lower():
            return it.get("id")
    return (data.get("search") or [{}])[0].get("id")


async def wikidata_entity(client: httpx.AsyncClient, qid: str):
    r = await client.get(WIKIDATA_ENTITY.format(qid=qid), timeout=20)
    r.raise_for_status()
    data = r.json()
    return data["entities"][qid]


def get_claim_time(entity, pid):
    claims = entity.get("claims", {}).get(pid, [])
    if not claims:
        return None, None, None
    main = claims[0].get("mainsnak", {}).get("datavalue", {}).get("value", {})
    t = main.get("time")
    precision = main.get("precision")
    return t, precision, main


def get_birthplace_qid(entity):
    claims = entity.get("claims", {}).get("P19", [])
    if not claims:
        return None
    return claims[0].get("mainsnak", {}).get("datavalue", {}).get("value", {}).get("id")


def get_coords(entity):
    claims = entity.get("claims", {}).get("P625", [])
    if not claims:
        return None, None
    val = claims[0].get("mainsnak", {}).get("datavalue", {}).get("value", {})
    return val.get("latitude"), val.get("longitude")


def get_label(entity):
    return entity.get("labels", {}).get("en", {}).get("value")


async def main():
    mongo = AsyncIOMotorClient(os.environ["MONGO_URL"])
    db = mongo[os.environ["DB_NAME"]]

    celebs = []
    async for u in db.users.find({"email": {"$regex": "@prism\\.celeb$"}}, {"_id": 0, "user_id": 1, "display_name": 1, "email": 1}):
        celebs.append(u)

    updated = 0
    failed = []

    async with httpx.AsyncClient(headers={"User-Agent": "prism-birth-enricher/1.0"}) as client:
        for u in celebs:
            name = u.get("display_name")
            try:
                qid = await wikidata_search(client, name)
                if not qid:
                    failed.append((name, "no_qid"))
                    continue

                person = await wikidata_entity(client, qid)
                t, precision, _ = get_claim_time(person, "P569")
                if not t:
                    failed.append((name, "no_birth_date"))
                    continue

                birth_date, birth_time = parse_wikidata_time(t)
                if not birth_date:
                    failed.append((name, "bad_time_format"))
                    continue

                time_note = None
                # Precision: 11 day, 12 hour, 13 minute, 14 second
                if not precision or precision < 12:
                    birth_time = "12:00"
                    time_note = "unknown_time_default_noon"

                place_qid = get_birthplace_qid(person)
                city = ""
                lat = None
                lon = None
                tz = "UTC"

                if place_qid:
                    place = await wikidata_entity(client, place_qid)
                    city = get_label(place) or ""
                    lat, lon = get_coords(place)
                    if lat is not None and lon is not None:
                        tz_lookup = tf.timezone_at(lat=lat, lng=lon)
                        if tz_lookup:
                            tz = tz_lookup

                payload = {
                    "user_id": u["user_id"],
                    "birth_date": birth_date,
                    "birth_time": birth_time,
                    "timezone": tz,
                    "latitude": lat,
                    "longitude": lon,
                    "city": city,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "encrypted": False,
                }
                if time_note:
                    payload["time_note"] = time_note

                await db.birth_data.update_one({"user_id": u["user_id"]}, {"$set": payload}, upsert=True)
                updated += 1
                print(f"OK {name}: {birth_date} {birth_time} {city} {tz}")

            except Exception as e:
                failed.append((name, str(e)[:120]))
                print(f"FAIL {name}: {e}")

    print(f"\nUpdated: {updated}/{len(celebs)}")
    if failed:
        print("Failed:")
        for n, r in failed[:50]:
            print(f" - {n}: {r}")


if __name__ == "__main__":
    asyncio.run(main())
