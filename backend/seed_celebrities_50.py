"""Seed 50 additional celebrities."""
import sys
sys.path.insert(0, '/app/backend')
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import uuid
from prism_engine import (
    compute_full_profile, compute_full_compatibility, PLANETS,
    CHART_MATH_VERSION, COMPATIBILITY_MATH_VERSION, CLASSIFICATION_VERSION
)

CELEBS = [
    # VERIFIED / WELL-DOCUMENTED
    {"name": "Tom Hanks", "dob": "1956-07-09", "time": "11:17", "tz": "America/Los_Angeles", "city": "Concord", "lat": 37.9780, "lng": -122.0311, "accuracy": "exact"},
    {"name": "Johnny Depp", "dob": "1963-06-09", "time": "08:44", "tz": "America/New_York", "city": "Owensboro", "lat": 37.7719, "lng": -87.1112, "accuracy": "exact"},
    {"name": "Robert Downey Jr", "dob": "1965-04-04", "time": "13:10", "tz": "America/New_York", "city": "New York", "lat": 40.7128, "lng": -74.0060, "accuracy": "exact"},
    {"name": "Prince William", "dob": "1982-06-21", "time": "21:03", "tz": "Europe/London", "city": "London", "lat": 51.5074, "lng": -0.1278, "accuracy": "exact"},
    {"name": "Princess Diana", "dob": "1961-07-01", "time": "19:45", "tz": "Europe/London", "city": "Sandringham", "lat": 52.8274, "lng": 0.5133, "accuracy": "exact"},
    {"name": "Bill Gates", "dob": "1955-10-28", "time": "22:00", "tz": "America/Los_Angeles", "city": "Seattle", "lat": 47.6062, "lng": -122.3321, "accuracy": "exact"},
    {"name": "Mark Zuckerberg", "dob": "1984-05-14", "time": "14:00", "tz": "America/New_York", "city": "White Plains", "lat": 41.0340, "lng": -73.7629, "accuracy": "estimated"},
    {"name": "Jeff Bezos", "dob": "1964-01-12", "time": "12:00", "tz": "America/Denver", "city": "Albuquerque", "lat": 35.0844, "lng": -106.6504, "accuracy": "unknown"},
    # MUSIC ICONS
    {"name": "Eminem", "dob": "1972-10-17", "time": "12:00", "tz": "America/Chicago", "city": "St. Joseph", "lat": 39.7687, "lng": -94.8468, "accuracy": "unknown"},
    {"name": "Shakira", "dob": "1977-02-02", "time": "10:08", "tz": "America/Bogota", "city": "Barranquilla", "lat": 10.9685, "lng": -74.7813, "accuracy": "estimated"},
    {"name": "Ed Sheeran", "dob": "1991-02-17", "time": "12:00", "tz": "Europe/London", "city": "Halifax", "lat": 51.7320, "lng": -0.3290, "accuracy": "unknown"},
    {"name": "Bruno Mars", "dob": "1985-10-08", "time": "12:00", "tz": "Pacific/Honolulu", "city": "Honolulu", "lat": 21.3069, "lng": -157.8583, "accuracy": "unknown"},
    {"name": "SZA", "dob": "1989-11-08", "time": "12:00", "tz": "America/New_York", "city": "St. Louis", "lat": 38.6270, "lng": -90.1994, "accuracy": "unknown"},
    {"name": "Travis Scott", "dob": "1991-04-30", "time": "12:00", "tz": "America/Chicago", "city": "Houston", "lat": 29.7604, "lng": -95.3698, "accuracy": "unknown"},
    {"name": "Kendrick Lamar", "dob": "1987-06-17", "time": "12:00", "tz": "America/Los_Angeles", "city": "Compton", "lat": 33.8958, "lng": -118.2201, "accuracy": "unknown"},
    {"name": "Bad Bunny", "dob": "1994-03-10", "time": "12:00", "tz": "America/Puerto_Rico", "city": "San Juan", "lat": 18.4655, "lng": -66.1057, "accuracy": "unknown"},
    {"name": "Olivia Rodrigo", "dob": "2003-02-20", "time": "12:00", "tz": "America/Los_Angeles", "city": "Temecula", "lat": 33.4936, "lng": -117.1484, "accuracy": "unknown"},
    {"name": "Harry Styles", "dob": "1994-02-01", "time": "12:00", "tz": "Europe/London", "city": "Redditch", "lat": 52.3063, "lng": -1.9453, "accuracy": "unknown"},
    # ACTORS / DIRECTORS
    {"name": "Scarlett Johansson", "dob": "1984-11-22", "time": "07:00", "tz": "America/New_York", "city": "New York", "lat": 40.7128, "lng": -74.0060, "accuracy": "estimated"},
    {"name": "Ryan Reynolds", "dob": "1976-10-23", "time": "12:00", "tz": "America/Vancouver", "city": "Vancouver", "lat": 49.2827, "lng": -123.1207, "accuracy": "unknown"},
    {"name": "Chris Hemsworth", "dob": "1983-08-11", "time": "12:00", "tz": "Australia/Melbourne", "city": "Melbourne", "lat": -37.8136, "lng": 144.9631, "accuracy": "unknown"},
    {"name": "Margot Robbie", "dob": "1990-07-02", "time": "12:00", "tz": "Australia/Brisbane", "city": "Gold Coast", "lat": -28.0167, "lng": 153.4000, "accuracy": "unknown"},
    {"name": "Natalie Portman", "dob": "1981-06-09", "time": "12:00", "tz": "Asia/Jerusalem", "city": "Jerusalem", "lat": 31.7683, "lng": 35.2137, "accuracy": "unknown"},
    {"name": "Jennifer Aniston", "dob": "1969-02-11", "time": "22:22", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "estimated"},
    {"name": "George Clooney", "dob": "1961-05-06", "time": "02:58", "tz": "America/New_York", "city": "Lexington", "lat": 38.0406, "lng": -84.5037, "accuracy": "estimated"},
    {"name": "Tom Cruise", "dob": "1962-07-03", "time": "15:06", "tz": "America/New_York", "city": "Syracuse", "lat": 43.0481, "lng": -76.1474, "accuracy": "estimated"},
    {"name": "Meryl Streep", "dob": "1949-06-22", "time": "08:05", "tz": "America/New_York", "city": "Summit", "lat": 40.7157, "lng": -74.3649, "accuracy": "estimated"},
    {"name": "Denzel Washington", "dob": "1954-12-28", "time": "12:00", "tz": "America/New_York", "city": "Mount Vernon", "lat": 40.9126, "lng": -73.8371, "accuracy": "unknown"},
    {"name": "Will Smith", "dob": "1968-09-25", "time": "21:47", "tz": "America/New_York", "city": "Philadelphia", "lat": 39.9526, "lng": -75.1652, "accuracy": "estimated"},
    {"name": "Morgan Freeman", "dob": "1937-06-01", "time": "01:00", "tz": "America/Chicago", "city": "Memphis", "lat": 35.1495, "lng": -90.0490, "accuracy": "estimated"},
    {"name": "Emma Stone", "dob": "1988-11-06", "time": "12:00", "tz": "America/Phoenix", "city": "Scottsdale", "lat": 33.4942, "lng": -111.9261, "accuracy": "unknown"},
    {"name": "Ryan Gosling", "dob": "1980-11-12", "time": "12:00", "tz": "America/Toronto", "city": "London ON", "lat": 42.9849, "lng": -81.2453, "accuracy": "unknown"},
    # SPORTS
    {"name": "LeBron James", "dob": "1984-12-30", "time": "12:00", "tz": "America/New_York", "city": "Akron", "lat": 41.0814, "lng": -81.5190, "accuracy": "unknown"},
    {"name": "Serena Williams", "dob": "1981-09-26", "time": "20:28", "tz": "America/New_York", "city": "Saginaw", "lat": 43.4195, "lng": -83.9508, "accuracy": "estimated"},
    {"name": "Neymar", "dob": "1992-02-05", "time": "12:00", "tz": "America/Sao_Paulo", "city": "Mogi das Cruzes", "lat": -23.5229, "lng": -46.1856, "accuracy": "unknown"},
    {"name": "Lewis Hamilton", "dob": "1985-01-07", "time": "12:00", "tz": "Europe/London", "city": "Stevenage", "lat": 51.9015, "lng": -0.2019, "accuracy": "unknown"},
    {"name": "Conor McGregor", "dob": "1988-07-14", "time": "12:00", "tz": "Europe/Dublin", "city": "Dublin", "lat": 53.3498, "lng": -6.2603, "accuracy": "unknown"},
    # TECH / BUSINESS
    {"name": "Steve Jobs", "dob": "1955-02-24", "time": "19:15", "tz": "America/Los_Angeles", "city": "San Francisco", "lat": 37.7749, "lng": -122.4194, "accuracy": "exact"},
    {"name": "Warren Buffett", "dob": "1930-08-30", "time": "12:00", "tz": "America/Chicago", "city": "Omaha", "lat": 41.2565, "lng": -95.9345, "accuracy": "unknown"},
    {"name": "Jack Ma", "dob": "1964-09-10", "time": "12:00", "tz": "Asia/Shanghai", "city": "Hangzhou", "lat": 30.2741, "lng": 120.1551, "accuracy": "unknown"},
    # INFLUENCERS / MODERN CULTURE
    {"name": "Kylie Jenner", "dob": "1997-08-10", "time": "16:18", "tz": "America/Los_Angeles", "city": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "accuracy": "estimated"},
    {"name": "MrBeast", "dob": "1998-05-07", "time": "12:00", "tz": "America/New_York", "city": "Wichita", "lat": 37.6872, "lng": -97.3301, "accuracy": "unknown"},
    {"name": "Timothée Chalamet", "dob": "1995-12-27", "time": "12:00", "tz": "America/New_York", "city": "New York", "lat": 40.7128, "lng": -74.0060, "accuracy": "unknown"},
    {"name": "Tom Holland", "dob": "1996-06-01", "time": "12:00", "tz": "Europe/London", "city": "London", "lat": 51.5074, "lng": -0.1278, "accuracy": "unknown"},
    {"name": "Dua Lipa", "dob": "1995-08-22", "time": "11:45", "tz": "Europe/London", "city": "London", "lat": 51.5074, "lng": -0.1278, "accuracy": "estimated"},
    # GLOBAL LEADERS / THINKERS
    {"name": "Pope Francis", "dob": "1936-12-17", "time": "21:00", "tz": "America/Argentina/Buenos_Aires", "city": "Buenos Aires", "lat": -34.6037, "lng": -58.3816, "accuracy": "exact"},
    {"name": "Dalai Lama", "dob": "1935-07-06", "time": "04:38", "tz": "Asia/Shanghai", "city": "Taktser", "lat": 36.3833, "lng": 101.6167, "accuracy": "exact"},
    {"name": "Narendra Modi", "dob": "1950-09-17", "time": "10:00", "tz": "Asia/Kolkata", "city": "Vadnagar", "lat": 23.7833, "lng": 72.6333, "accuracy": "estimated"},
    {"name": "Vladimir Putin", "dob": "1952-10-07", "time": "09:30", "tz": "Europe/Moscow", "city": "Saint Petersburg", "lat": 59.9343, "lng": 30.3351, "accuracy": "estimated"},
    {"name": "Xi Jinping", "dob": "1953-06-15", "time": "12:00", "tz": "Asia/Shanghai", "city": "Beijing", "lat": 39.9042, "lng": 116.4074, "accuracy": "unknown"},
]

async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    now = datetime.now(timezone.utc).isoformat()
    created = []
    for c in CELEBS:
        print(f"  {c['name']:25s}", end=" ")
        try:
            profile = compute_full_profile(c['dob'], c['time'], c['tz'], c['lat'], c['lng'])
        except Exception as e:
            print(f"FAIL: {e}")
            continue
        forces = profile['forces']['forces']
        pillars = profile['pillars']
        chart = profile['chart']
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        email = f"{c['name'].lower().replace(' ', '.').replace('-', '')}@prism.celeb"
        existing = await db.users.find_one({"email": email}, {"_id": 0})
        if existing:
            user_id = existing["user_id"]
        tn = "exact" if c['accuracy'] == 'exact' else ("estimated" if c['accuracy'] == 'estimated' else "unknown time, using noon")
        await db.users.update_one({"email": email}, {"$set": {
            "user_id": user_id, "email": email, "name": c['name'], "display_name": c['name'],
            "picture": "", "onboarded": True, "birth_data_encrypted": True,
            "city": c['city'], "primary_mode": "intimacy", "exposure_level": "dynamics", "bio": "",
            "created_at": now, "updated_at": now
        }}, upsert=True)
        await db.birth_data.update_one({"user_id": user_id}, {"$set": {
            "user_id": user_id, "birth_date": c['dob'], "birth_time": c['time'],
            "timezone": c['tz'], "latitude": c['lat'], "longitude": c['lng'],
            "city": c['city'], "time_note": tn, "updated_at": now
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
        created.append({"user_id": user_id, "name": c['name'], "forces": forces, "sun": forces['Sun']})
        print(f"OK  V={forces['Venus']:.0f} M={forces['Mars']:.0f} S={forces['Saturn']:.0f} | Int={pillars['intimacy_index']:.0f}")

    # Compute compatibility for new celebs with ALL existing users
    all_users = await db.planetary_force_profiles.find({}, {"_id": 0}).to_list(500)
    all_map = {u['user_id']: {"forces": {p: u.get(p, 50) for p in PLANETS}, "sun": u.get("Sun", 50)} for u in all_users}
    celeb_ids = {c['user_id'] for c in created}
    pair_count = 0
    batch = []
    for c in created:
        cid = c['user_id']
        fa = {"forces": c['forces']}
        for uid, data in all_map.items():
            if uid == cid:
                continue
            uid_a, uid_b = sorted([cid, uid])
            fb = {"forces": data['forces']}
            compat = compute_full_compatibility(fa, fb, c['sun'], data['sun'])
            batch.append({
                "user_id_a": uid_a, "user_id_b": uid_b,
                **compat["indices"],
                "primary_match_type": compat["match"]["primary_match_type"],
                "secondary_match_type": compat["match"].get("secondary_match_type"),
                "confidence_score": compat["match"]["confidence_score"],
                "compatibility_math_version": COMPATIBILITY_MATH_VERSION,
                "classification_version": CLASSIFICATION_VERSION, "computed_at": now
            })
            pair_count += 1
            if len(batch) >= 1000:
                await db.compatibility_cache.insert_many(batch)
                batch = []
    if batch:
        await db.compatibility_cache.insert_many(batch)

    # Match type distribution across ALL pairs
    all_pairs = await db.compatibility_cache.find({}, {"_id": 0, "primary_match_type": 1}).to_list(20000)
    types = {}
    for p in all_pairs:
        mt = p["primary_match_type"]
        types[mt] = types.get(mt, 0) + 1
    total = await db.users.count_documents({"onboarded": True})
    total_pairs = len(all_pairs)

    print(f"\n{'='*60}")
    print(f"DONE: {len(created)} new celebrities | {total} total users | {total_pairs} total pairs")
    print(f"{'='*60}")
    for mt, count in sorted(types.items(), key=lambda x: -x[1]):
        pct = count / total_pairs * 100
        bar = "#" * int(pct / 2)
        print(f"  {mt:22s} {count:5d} ({pct:5.1f}%) {bar}")
    client.close()

asyncio.run(seed())
