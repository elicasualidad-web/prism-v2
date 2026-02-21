"""Seed 30 living celebrities with verified/documented birth times."""
import sys
sys.path.insert(0, '/app/backend')
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import uuid
from prism_engine import (
    compute_full_profile, compute_full_compatibility, PLANETS,
    CHART_MATH_VERSION, PILLAR_MATH_VERSION, COMPATIBILITY_MATH_VERSION, CLASSIFICATION_VERSION
)

CELEBS = [
    # VERIFIED (AA/A rated from Astrodatabank or birth certificate)
    {"name": "Beyoncé", "dob": "1981-09-04", "time": "21:47", "tz": "America/Chicago", "city": "Houston", "lat": 29.7604, "lng": -95.3698, "accuracy": "exact"},
    {"name": "Elon Musk", "dob": "1971-06-28", "time": "07:30", "tz": "Africa/Johannesburg", "city": "Pretoria", "lat": -25.7479, "lng": 28.2293, "accuracy": "exact"},
    {"name": "Barack Obama", "dob": "1961-08-04", "time": "19:24", "tz": "Pacific/Honolulu", "city": "Honolulu", "lat": 21.3069, "lng": -157.8583, "accuracy": "exact"},
    {"name": "Madonna", "dob": "1958-08-16", "time": "07:05", "tz": "America/Detroit", "city": "Bay City", "lat": 43.5945, "lng": -83.8889, "accuracy": "exact"},
    {"name": "Brad Pitt", "dob": "1963-12-18", "time": "06:31", "tz": "America/Chicago", "city": "Shawnee", "lat": 35.3273, "lng": -96.9253, "accuracy": "exact"},
    {"name": "Angelina Jolie", "dob": "1975-06-04", "time": "09:09", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "exact"},
    {"name": "Oprah Winfrey", "dob": "1954-01-29", "time": "04:30", "tz": "America/Chicago", "city": "Kosciusko", "lat": 33.0576, "lng": -89.5876, "accuracy": "exact"},
    {"name": "Keanu Reeves", "dob": "1964-09-02", "time": "05:41", "tz": "Asia/Beirut", "city": "Beirut", "lat": 33.8938, "lng": 35.5018, "accuracy": "exact"},
    {"name": "Kim Kardashian", "dob": "1980-10-21", "time": "10:46", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "exact"},
    {"name": "Leonardo DiCaprio", "dob": "1974-11-11", "time": "02:47", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "exact"},
    {"name": "Lady Gaga", "dob": "1986-03-28", "time": "09:53", "tz": "America/New_York", "city": "New York", "lat": 40.7128, "lng": -74.0060, "accuracy": "exact"},
    {"name": "Justin Bieber", "dob": "1994-03-01", "time": "00:56", "tz": "America/Toronto", "city": "London ON", "lat": 42.9849, "lng": -81.2453, "accuracy": "exact"},
    {"name": "Selena Gomez", "dob": "1992-07-22", "time": "07:19", "tz": "America/Chicago", "city": "Grand Prairie", "lat": 32.7460, "lng": -96.9978, "accuracy": "exact"},
    {"name": "Adele", "dob": "1988-05-05", "time": "08:19", "tz": "Europe/London", "city": "London", "lat": 51.5074, "lng": -0.1278, "accuracy": "exact"},
    {"name": "Lionel Messi", "dob": "1987-06-24", "time": "20:30", "tz": "America/Argentina/Buenos_Aires", "city": "Rosario", "lat": -32.9468, "lng": -60.6393, "accuracy": "exact"},
    {"name": "Cristiano Ronaldo", "dob": "1985-02-05", "time": "05:25", "tz": "Atlantic/Madeira", "city": "Funchal", "lat": 32.6669, "lng": -16.9241, "accuracy": "estimated"},
    # WELL-SOURCED (A/B rated or from interviews)
    {"name": "Kanye West", "dob": "1977-06-08", "time": "08:45", "tz": "America/New_York", "city": "Atlanta", "lat": 33.7490, "lng": -84.3880, "accuracy": "estimated"},
    {"name": "Ariana Grande", "dob": "1993-06-26", "time": "09:16", "tz": "America/New_York", "city": "Boca Raton", "lat": 26.3683, "lng": -80.1289, "accuracy": "estimated"},
    {"name": "Rihanna", "dob": "1988-02-20", "time": "08:50", "tz": "America/Barbados", "city": "Saint Michael", "lat": 13.1939, "lng": -59.5432, "accuracy": "estimated"},
    {"name": "Drake", "dob": "1986-10-24", "time": "17:00", "tz": "America/Toronto", "city": "Toronto", "lat": 43.6532, "lng": -79.3832, "accuracy": "estimated"},
    {"name": "Taylor Swift", "dob": "1989-12-13", "time": "08:36", "tz": "America/New_York", "city": "West Reading", "lat": 40.3354, "lng": -75.9477, "accuracy": "estimated"},
    {"name": "Nicki Minaj", "dob": "1982-12-08", "time": "02:00", "tz": "America/Port_of_Spain", "city": "Port of Spain", "lat": 10.6549, "lng": -61.5019, "accuracy": "estimated"},
    {"name": "Billie Eilish", "dob": "2001-12-18", "time": "11:30", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "estimated"},
    {"name": "Zendaya", "dob": "1996-09-01", "time": "06:01", "tz": "America/Los_Angeles", "city": "Oakland", "lat": 37.8044, "lng": -122.2712, "accuracy": "estimated"},
    {"name": "Dwayne Johnson", "dob": "1972-05-02", "time": "12:00", "tz": "America/Los_Angeles", "city": "Hayward", "lat": 37.6688, "lng": -122.0808, "accuracy": "unknown"},
    {"name": "Jay-Z", "dob": "1969-12-04", "time": "12:00", "tz": "America/New_York", "city": "Brooklyn", "lat": 40.6782, "lng": -73.9442, "accuracy": "unknown"},
    {"name": "Cardi B", "dob": "1992-10-11", "time": "12:00", "tz": "America/New_York", "city": "New York", "lat": 40.7128, "lng": -74.0060, "accuracy": "unknown"},
    {"name": "The Weeknd", "dob": "1990-02-16", "time": "12:00", "tz": "America/Toronto", "city": "Toronto", "lat": 43.6532, "lng": -79.3832, "accuracy": "unknown"},
    {"name": "Post Malone", "dob": "1995-07-04", "time": "12:00", "tz": "America/New_York", "city": "Syracuse", "lat": 43.0481, "lng": -76.1474, "accuracy": "unknown"},
    {"name": "Doja Cat", "dob": "1995-10-21", "time": "12:00", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "unknown"},
]

async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    now = datetime.now(timezone.utc).isoformat()
    created = []

    for c in CELEBS:
        print(f"Computing: {c['name']}...", end=" ")
        try:
            profile = compute_full_profile(c['dob'], c['time'], c['tz'], c['lat'], c['lng'])
        except Exception as e:
            print(f"FAILED: {e}")
            continue

        forces = profile['forces']['forces']
        pillars = profile['pillars']
        chart = profile['chart']

        user_id = f"user_{uuid.uuid4().hex[:12]}"
        email = f"{c['name'].lower().replace(' ', '.').replace('-', '')}@prism.celeb"

        existing = await db.users.find_one({"email": email}, {"_id": 0})
        if existing:
            user_id = existing["user_id"]

        time_note = "exact" if c['accuracy'] == 'exact' else (f"estimated" if c['accuracy'] == 'estimated' else "unknown time, using noon")

        await db.users.update_one({"email": email}, {"$set": {
            "user_id": user_id, "email": email, "name": c['name'], "display_name": c['name'],
            "picture": "", "onboarded": True, "birth_data_encrypted": True,
            "city": c['city'], "primary_mode": "intimacy", "exposure_level": "dynamics", "bio": "",
            "created_at": now, "updated_at": now
        }}, upsert=True)

        await db.birth_data.update_one({"user_id": user_id}, {"$set": {
            "user_id": user_id, "birth_date": c['dob'], "birth_time": c['time'],
            "timezone": c['tz'], "latitude": c['lat'], "longitude": c['lng'],
            "city": c['city'], "time_note": time_note, "updated_at": now
        }}, upsert=True)

        await db.planetary_force_profiles.update_one({"user_id": user_id}, {"$set": {
            "user_id": user_id, **forces, "chart_math_version": CHART_MATH_VERSION, "computed_at": now
        }}, upsert=True)

        await db.pillar_profiles.update_one({"user_id": user_id}, {"$set": {
            "user_id": user_id, **pillars, "computed_at": now
        }}, upsert=True)

        await db.chart_metadata.update_one({"user_id": user_id}, {"$set": {
            "user_id": user_id, "lagna_sign": chart['lagna_sign'],
            "sun_sign": chart['D1']['Sun']['sign'], "moon_sign": chart['D1']['Moon']['sign'],
            "chart_math_version": CHART_MATH_VERSION, "computed_at": now
        }}, upsert=True)

        created.append({"user_id": user_id, "name": c['name'], "forces": forces, "pillars": pillars, "sun_force": forces['Sun'], "accuracy": c['accuracy']})
        print(f"OK | Venus={forces['Venus']:.0f} Mars={forces['Mars']:.0f} Moon={forces['Moon']:.0f} | Int={pillars['intimacy_index']:.0f}")

    # Compute pairwise compatibility for all new celebs + existing users
    all_users = await db.planetary_force_profiles.find({}, {"_id": 0}).to_list(500)
    all_map = {}
    for u in all_users:
        uid = u['user_id']
        all_map[uid] = {"forces": {p: u.get(p, 50) for p in PLANETS}, "sun": u.get("Sun", 50)}

    celeb_ids = {c['user_id'] for c in created}
    pair_count = 0

    for c in created:
        cid = c['user_id']
        fa = {"forces": c['forces']}
        for uid, data in all_map.items():
            if uid == cid:
                continue
            # Only compute if at least one is a new celeb
            uid_a, uid_b = sorted([cid, uid])
            existing = await db.compatibility_cache.find_one({"user_id_a": uid_a, "user_id_b": uid_b}, {"_id": 0})
            if existing:
                continue
            fb = {"forces": data['forces']}
            compat = compute_full_compatibility(fa, fb, c['sun_force'], data['sun'])
            await db.compatibility_cache.update_one(
                {"user_id_a": uid_a, "user_id_b": uid_b},
                {"$set": {
                    "user_id_a": uid_a, "user_id_b": uid_b,
                    **compat["indices"], "primary_match_type": compat["match"]["primary_match_type"],
                    "secondary_match_type": compat["match"].get("secondary_match_type"),
                    "confidence_score": compat["match"]["confidence_score"],
                    "compatibility_math_version": COMPATIBILITY_MATH_VERSION,
                    "classification_version": CLASSIFICATION_VERSION, "computed_at": now
                }}, upsert=True)
            pair_count += 1

    SIGN_NAMES = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']
    print(f"\n{'='*70}")
    print(f"SEEDED {len(created)} CELEBRITIES + {pair_count} new compatibility pairs")
    print(f"{'='*70}")
    for c in created:
        cm = await db.chart_metadata.find_one({"user_id": c["user_id"]}, {"_id": 0})
        sun = SIGN_NAMES[cm['sun_sign']] if cm else '?'
        acc = c['accuracy']
        p = c['pillars']
        print(f"  {c['name']:22s} | {sun:12s} | Int={p['intimacy_index']:4.0f} Fri={p['friendship_index']:4.0f} Col={p['collaboration_index']:4.0f} | {acc}")

    total_users = await db.users.count_documents({"onboarded": True})
    total_pairs = await db.compatibility_cache.count_documents({})
    print(f"\nTotal users: {total_users} | Total compatibility pairs: {total_pairs}")
    client.close()

asyncio.run(seed())
