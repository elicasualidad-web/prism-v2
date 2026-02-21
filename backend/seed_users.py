"""
Seed script: Create all 25 Prism users with full computed profiles.
For users with time ranges, use midpoint. For unknown time, use 12:00.
"""
import sys
sys.path.insert(0, '/app/backend')

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone, timedelta
import uuid
from prism_engine import (
    compute_full_profile, compute_full_compatibility,
    PLANETS, CHART_MATH_VERSION, PILLAR_MATH_VERSION,
    COMPATIBILITY_MATH_VERSION, CLASSIFICATION_VERSION
)

USERS = [
    {"name": "Ali", "dob": "1987-05-17", "time": "23:45", "tz": "Asia/Beirut", "city": "Beirut", "lat": 33.8938, "lng": 35.5018},
    {"name": "Akil", "dob": "1990-02-26", "time": "21:00", "tz": "Asia/Damascus", "city": "Damascus", "lat": 33.5138, "lng": 36.2765},
    {"name": "Taleb", "dob": "1960-09-05", "time": "16:00", "tz": "Asia/Baghdad", "city": "Al-Kut", "lat": 32.5078, "lng": 45.8189},
    {"name": "Michelle", "dob": "1983-11-28", "time": "02:45", "tz": "America/Sao_Paulo", "city": "São Paulo", "lat": -23.5505, "lng": -46.6333},
    {"name": "Travis", "dob": "1986-08-23", "time": "00:44", "tz": "America/New_York", "city": "Savannah", "lat": 32.0809, "lng": -81.0912},
    {"name": "Kinky", "dob": "1983-01-29", "time": "12:30", "tz": "America/Argentina/Buenos_Aires", "city": "La Plata", "lat": -34.9215, "lng": -57.9545},
    {"name": "Lucho", "dob": "1979-06-19", "time": "07:00", "tz": "America/Argentina/Buenos_Aires", "city": "Bahía Blanca", "lat": -38.7196, "lng": -62.2724},
    {"name": "Phillip", "dob": "1979-05-13", "time": "12:45", "tz": "Europe/Stockholm", "city": "Badelunda", "lat": 59.6167, "lng": 16.5333, "time_note": "range 12:00-13:30, using midpoint"},
    {"name": "Brian", "dob": "1983-02-01", "time": "06:05", "tz": "America/Caracas", "city": "San Felipe", "lat": 10.3400, "lng": -68.7367},
    {"name": "Fadi", "dob": "1989-10-23", "time": "08:40", "tz": "Europe/Stockholm", "city": "Badelunda", "lat": 59.6167, "lng": 16.5333},
    {"name": "Andersson", "dob": "2003-11-04", "time": "02:30", "tz": "America/Sao_Paulo", "city": "São Paulo", "lat": -23.5505, "lng": -46.6333, "time_note": "range 02:00-03:00, using midpoint"},
    {"name": "Janpetter", "dob": "1981-06-22", "time": "09:00", "tz": "Europe/Oslo", "city": "Skjetten", "lat": 59.9667, "lng": 11.0500, "time_note": "range 08:00-10:00, using midpoint"},
    {"name": "Heliana", "dob": "1986-03-26", "time": "16:50", "tz": "America/Argentina/Buenos_Aires", "city": "San Carlos de Bariloche", "lat": -41.1335, "lng": -71.3103},
    {"name": "Angelo", "dob": "1996-05-10", "time": "13:52", "tz": "Europe/Stockholm", "city": "Stockholm", "lat": 59.3293, "lng": 18.0686},
    {"name": "Fabiano", "dob": "1986-02-08", "time": "08:00", "tz": "America/Sao_Paulo", "city": "Curitiba", "lat": -25.4284, "lng": -49.2733},
    {"name": "Melanie", "dob": "1995-12-07", "time": "11:00", "tz": "America/Argentina/Buenos_Aires", "city": "Comodoro Rivadavia", "lat": -45.8656, "lng": -67.4822},
    {"name": "Charlie", "dob": "1957-07-13", "time": "09:30", "tz": "America/Argentina/Buenos_Aires", "city": "Buenos Aires", "lat": -34.6037, "lng": -58.3816},
    {"name": "Jamela", "dob": "1964-02-12", "time": "00:00", "tz": "Asia/Beirut", "city": "Beirut", "lat": 33.8938, "lng": 35.5018},
    {"name": "Joana", "dob": "1989-02-09", "time": "10:35", "tz": "America/Argentina/Buenos_Aires", "city": "Comodoro Rivadavia", "lat": -45.8656, "lng": -67.4822},
    {"name": "Omara", "dob": "2017-01-13", "time": "21:28", "tz": "America/Argentina/Buenos_Aires", "city": "Esquel", "lat": -42.9117, "lng": -71.3130},
    {"name": "Alex", "dob": "1984-05-01", "time": "23:00", "tz": "Asia/Tehran", "city": "Marand", "lat": 38.4333, "lng": 45.7667},
    {"name": "Sonia", "dob": "1996-09-08", "time": "18:25", "tz": "Europe/Moscow", "city": "Voronezh", "lat": 51.6720, "lng": 39.1843},
    {"name": "Paul", "dob": "1998-10-14", "time": "10:00", "tz": "America/Argentina/Buenos_Aires", "city": "Buenos Aires", "lat": -34.6037, "lng": -58.3816, "time_note": "range 08:00-12:00, using midpoint"},
    {"name": "Rekar", "dob": "1987-12-21", "time": "12:00", "tz": "Asia/Baghdad", "city": "Koy Sanjaq", "lat": 36.0833, "lng": 44.6333, "time_note": "unknown time, using noon"},
    {"name": "Donald Trump", "dob": "1946-06-14", "time": "10:54", "tz": "America/New_York", "city": "Queens", "lat": 40.7282, "lng": -73.7949},
]

async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    
    now = datetime.now(timezone.utc).isoformat()
    created_users = []
    
    for u in USERS:
        print(f"\n{'='*50}")
        print(f"Computing profile for {u['name']}...")
        
        try:
            profile = compute_full_profile(u['dob'], u['time'], u['tz'], u['lat'], u['lng'])
        except Exception as e:
            print(f"  ERROR computing profile for {u['name']}: {e}")
            continue
        
        forces = profile['forces']['forces']
        pillars = profile['pillars']
        chart = profile['chart']
        
        print(f"  Forces: Sun={forces['Sun']:.0f} Moon={forces['Moon']:.0f} Mars={forces['Mars']:.0f} Venus={forces['Venus']:.0f} Saturn={forces['Saturn']:.0f}")
        print(f"  Pillars: Int={pillars['intimacy_index']:.1f} Fri={pillars['friendship_index']:.1f} Col={pillars['collaboration_index']:.1f}")
        
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        email = f"{u['name'].lower().replace(' ', '.')}@prism.local"
        
        # Check if user already exists by email
        existing = await db.users.find_one({"email": email}, {"_id": 0})
        if existing:
            user_id = existing["user_id"]
            print(f"  User already exists: {user_id}, updating...")
        
        # Upsert user
        await db.users.update_one(
            {"email": email},
            {"$set": {
                "user_id": user_id, "email": email, "name": u['name'],
                "display_name": u['name'],
                "picture": "",
                "onboarded": True, "birth_data_encrypted": True,
                "city": u['city'], "primary_mode": "intimacy",
                "exposure_level": "dynamics", "bio": "",
                "created_at": now, "updated_at": now
            }},
            upsert=True
        )
        
        # Birth data (private)
        await db.birth_data.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id, "birth_date": u['dob'],
                "birth_time": u['time'], "timezone": u['tz'],
                "latitude": u['lat'], "longitude": u['lng'],
                "city": u['city'],
                "time_note": u.get('time_note', 'exact'),
                "updated_at": now
            }},
            upsert=True
        )
        
        # Planetary forces
        forces_doc = {"user_id": user_id, **forces, "chart_math_version": CHART_MATH_VERSION, "computed_at": now}
        await db.planetary_force_profiles.update_one({"user_id": user_id}, {"$set": forces_doc}, upsert=True)
        
        # Pillar profile
        pillar_doc = {"user_id": user_id, **pillars, "computed_at": now}
        await db.pillar_profiles.update_one({"user_id": user_id}, {"$set": pillar_doc}, upsert=True)
        
        # Chart metadata
        chart_meta = {
            "user_id": user_id,
            "lagna_sign": chart['lagna_sign'],
            "sun_sign": chart['D1']['Sun']['sign'],
            "moon_sign": chart['D1']['Moon']['sign'],
            "chart_math_version": CHART_MATH_VERSION,
            "computed_at": now
        }
        await db.chart_metadata.update_one({"user_id": user_id}, {"$set": chart_meta}, upsert=True)
        
        created_users.append({
            "user_id": user_id,
            "name": u['name'],
            "forces": forces,
            "pillars": pillars,
            "sun_force": forces['Sun']
        })
        
        print(f"  Stored: {user_id}")
    
    # Now compute and store pairwise compatibility for all pairs
    print(f"\n{'='*60}")
    print(f"Computing pairwise compatibility for {len(created_users)} users...")
    print(f"Total pairs: {len(created_users) * (len(created_users)-1) // 2}")
    
    pair_count = 0
    for i in range(len(created_users)):
        for j in range(i + 1, len(created_users)):
            a = created_users[i]
            b = created_users[j]
            
            forces_a = {"forces": a["forces"]}
            forces_b = {"forces": b["forces"]}
            
            compat = compute_full_compatibility(forces_a, forces_b, a["sun_force"], b["sun_force"])
            
            # Canonical pair ordering
            uid_a, uid_b = sorted([a["user_id"], b["user_id"]])
            
            compat_doc = {
                "user_id_a": uid_a, "user_id_b": uid_b,
                **compat["indices"],
                "primary_match_type": compat["match"]["primary_match_type"],
                "secondary_match_type": compat["match"].get("secondary_match_type"),
                "confidence_score": compat["match"]["confidence_score"],
                "compatibility_math_version": COMPATIBILITY_MATH_VERSION,
                "classification_version": CLASSIFICATION_VERSION,
                "computed_at": now
            }
            await db.compatibility_cache.update_one(
                {"user_id_a": uid_a, "user_id_b": uid_b},
                {"$set": compat_doc},
                upsert=True
            )
            pair_count += 1
    
    print(f"Stored {pair_count} compatibility pairs.")
    
    # Print summary
    print(f"\n{'='*60}")
    print("SEED COMPLETE — User Summary:")
    print(f"{'='*60}")
    
    SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
                  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
    
    for cu in created_users:
        cm = await db.chart_metadata.find_one({"user_id": cu["user_id"]}, {"_id": 0})
        sun = SIGN_NAMES[cm['sun_sign']] if cm else '?'
        moon = SIGN_NAMES[cm['moon_sign']] if cm else '?'
        pil = cu["pillars"]
        print(f"  {cu['name']:20s} | {cu['user_id']} | {sun} Sun, {moon} Moon | Int={pil['intimacy_index']:.0f} Fri={pil['friendship_index']:.0f} Col={pil['collaboration_index']:.0f}")
    
    # Print Ali's top matches
    ali = next((u for u in created_users if u["name"] == "Ali"), None)
    brian = next((u for u in created_users if u["name"] == "Brian"), None)
    
    if ali and brian:
        print(f"\n{'='*60}")
        print("ALI vs BRIAN compatibility:")
        forces_a = {"forces": ali["forces"]}
        forces_b = {"forces": brian["forces"]}
        c = compute_full_compatibility(forces_a, forces_b, ali["sun_force"], brian["sun_force"])
        print(f"  Match Type: {c['match']['primary_match_type']} ({c['match']['confidence_score']:.0f}% confidence)")
        if c['match'].get('secondary_match_type'):
            print(f"  Secondary: {c['match']['secondary_match_type']}")
        idx = c['indices']
        print(f"  Attraction={idx['attraction']:.0f} Friction={idx['friction']:.0f} Stability={idx['stability']:.0f}")
        print(f"  Power Imbalance={idx['power_imbalance']:.0f} Repair={idx['repair']:.0f} Similarity={idx['structural_similarity']:.0f}")
        for r in c['explanations']['reasons']:
            print(f"  + {r}")
        print(f"  ! {c['explanations']['primary_risk']}")
        print(f"  > {c['explanations']['next_move']}")
    
    client.close()
    print(f"\nDone. {len(created_users)} users seeded with {pair_count} compatibility pairs.")

asyncio.run(seed())
