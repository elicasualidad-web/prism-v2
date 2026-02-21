"""Recompute all profiles + compatibility with new normalization bounds (v1.1)."""
import sys
sys.path.insert(0, '/app/backend')
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
from prism_engine import (
    compute_full_profile, compute_full_compatibility, PLANETS,
    CHART_MATH_VERSION, PILLAR_MATH_VERSION, COMPATIBILITY_MATH_VERSION,
    CLASSIFICATION_VERSION
)

async def recompute():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    now = datetime.now(timezone.utc).isoformat()

    # Phase 1: Recompute all planetary force profiles + pillars
    all_births = await db.birth_data.find({}, {"_id": 0}).to_list(200)
    print(f"Phase 1: Recomputing {len(all_births)} user profiles with v{CHART_MATH_VERSION} normalization...")

    user_forces = {}
    for bd in all_births:
        uid = bd["user_id"]
        try:
            profile = compute_full_profile(bd["birth_date"], bd["birth_time"], bd["timezone"], bd["latitude"], bd["longitude"])
        except Exception as e:
            print(f"  SKIP {uid}: {e}")
            continue

        forces = profile["forces"]["forces"]
        pillars = profile["pillars"]
        chart = profile["chart"]

        await db.planetary_force_profiles.update_one({"user_id": uid}, {"$set": {
            "user_id": uid, **forces, "chart_math_version": CHART_MATH_VERSION, "computed_at": now
        }}, upsert=True)
        await db.pillar_profiles.update_one({"user_id": uid}, {"$set": {
            "user_id": uid, **pillars, "computed_at": now
        }}, upsert=True)
        await db.chart_metadata.update_one({"user_id": uid}, {"$set": {
            "user_id": uid, "lagna_sign": chart["lagna_sign"],
            "sun_sign": chart["D1"]["Sun"]["sign"], "moon_sign": chart["D1"]["Moon"]["sign"],
            "chart_math_version": CHART_MATH_VERSION, "computed_at": now
        }}, upsert=True)

        user_forces[uid] = {"forces": forces, "sun": forces["Sun"]}

    print(f"  Recomputed {len(user_forces)} profiles.")

    # Print force distribution sample
    all_vals = []
    for uid, data in user_forces.items():
        for p in PLANETS:
            all_vals.append(data["forces"][p])
    all_vals.sort()
    n = len(all_vals)
    print(f"\n  NEW force distribution ({n} values):")
    print(f"    Min={all_vals[0]:.0f}  5th%={all_vals[int(n*0.05)]:.0f}  25th%={all_vals[int(n*0.25)]:.0f}  Med={all_vals[n//2]:.0f}  75th%={all_vals[int(n*0.75)]:.0f}  95th%={all_vals[int(n*0.95)]:.0f}  Max={all_vals[-1]:.0f}")

    # Phase 2: Recompute all compatibility pairs
    uids = list(user_forces.keys())
    print(f"\nPhase 2: Recomputing compatibility for {len(uids)} users ({len(uids)*(len(uids)-1)//2} pairs)...")

    # Drop old cache
    await db.compatibility_cache.drop()

    batch = []
    pair_count = 0
    for i in range(len(uids)):
        for j in range(i + 1, len(uids)):
            uid_a, uid_b = sorted([uids[i], uids[j]])
            fa = {"forces": user_forces[uids[i]]["forces"]}
            fb = {"forces": user_forces[uids[j]]["forces"]}
            sun_a = user_forces[uids[i]]["sun"]
            sun_b = user_forces[uids[j]]["sun"]

            compat = compute_full_compatibility(fa, fb, sun_a, sun_b)
            batch.append({
                "user_id_a": uid_a, "user_id_b": uid_b,
                **compat["indices"],
                "primary_match_type": compat["match"]["primary_match_type"],
                "secondary_match_type": compat["match"].get("secondary_match_type"),
                "confidence_score": compat["match"]["confidence_score"],
                "compatibility_math_version": COMPATIBILITY_MATH_VERSION,
                "classification_version": CLASSIFICATION_VERSION,
                "computed_at": now
            })
            pair_count += 1

            if len(batch) >= 500:
                await db.compatibility_cache.insert_many(batch)
                batch = []

    if batch:
        await db.compatibility_cache.insert_many(batch)

    print(f"  Stored {pair_count} compatibility pairs.")

    # Phase 3: Analyze match type distribution
    match_types = {}
    pairs = await db.compatibility_cache.find({}, {"_id": 0, "primary_match_type": 1}).to_list(5000)
    for p in pairs:
        mt = p["primary_match_type"]
        match_types[mt] = match_types.get(mt, 0) + 1

    print(f"\n{'='*60}")
    print("MATCH TYPE DISTRIBUTION (v{})".format(CHART_MATH_VERSION))
    print(f"{'='*60}")
    for mt, count in sorted(match_types.items(), key=lambda x: -x[1]):
        pct = count / pair_count * 100
        bar = "#" * int(pct / 2)
        print(f"  {mt:22s} {count:4d} ({pct:5.1f}%) {bar}")

    # Sample some interesting pairs
    print(f"\n{'='*60}")
    print("SAMPLE PAIRS")
    print(f"{'='*60}")
    
    name_map = {}
    users = await db.users.find({"onboarded": True}, {"_id": 0, "user_id": 1, "display_name": 1, "name": 1}).to_list(200)
    for u in users:
        name_map[u["user_id"]] = u.get("display_name", u.get("name", "?"))

    sample_pairs = await db.compatibility_cache.find({}, {"_id": 0}).sort("friction", -1).to_list(5)
    print("Highest friction:")
    for p in sample_pairs:
        a, b = name_map.get(p["user_id_a"], "?"), name_map.get(p["user_id_b"], "?")
        print(f"  {a} x {b}: {p['primary_match_type']} | attract={p['attraction']:.0f} friction={p['friction']:.0f} stability={p['stability']:.0f}")

    sample_pairs = await db.compatibility_cache.find({}, {"_id": 0}).sort("attraction", 1).to_list(5)
    print("Lowest attraction:")
    for p in sample_pairs:
        a, b = name_map.get(p["user_id_a"], "?"), name_map.get(p["user_id_b"], "?")
        print(f"  {a} x {b}: {p['primary_match_type']} | attract={p['attraction']:.0f} friction={p['friction']:.0f} stability={p['stability']:.0f}")

    client.close()

asyncio.run(recompute())
