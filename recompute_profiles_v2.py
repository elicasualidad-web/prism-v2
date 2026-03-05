#!/usr/bin/env python3
"""
Recompute all planetary force profiles using V2 engine (Spec 1.0.0)
"""

import asyncio
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent / "backend"))

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

from prism_engine import (
    compute_full_profile, PLANET_FORCE_MATH_VERSION, CHART_MATH_VERSION
)

# Load env
ROOT_DIR = Path(__file__).parent / "backend"
load_dotenv(ROOT_DIR / '.env')

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "prism")

async def recompute_all_profiles():
    """Recompute all planetary force profiles using V2 engine."""
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    
    # Get all users with birth data
    birth_data_cursor = db.birth_data.find({})
    birth_data_list = await birth_data_cursor.to_list(length=None)
    
    print(f"Found {len(birth_data_list)} users with birth data")
    print(f"Recomputing with PLANET_FORCE_MATH_VERSION: {PLANET_FORCE_MATH_VERSION}")
    print()
    
    recomputed = 0
    failed = 0
    
    for birth_record in birth_data_list:
        user_id = birth_record["user_id"]
        
        try:
            # Decrypt/get birth data
            birth_date = birth_record["birth_date"]
            birth_time = birth_record["birth_time"]
            timezone_str = birth_record["timezone"]
            latitude = birth_record["latitude"]
            longitude = birth_record["longitude"]
            
            # Compute fresh profile with V2 engine
            profile = compute_full_profile(
                birth_date, birth_time, timezone_str, latitude, longitude
            )
            
            now = datetime.now(timezone.utc).isoformat()
            
            # Update planetary force profile
            forces_doc = {
                "user_id": user_id,
                **profile["forces"]["forces"],
                "chart_math_version": CHART_MATH_VERSION,
                "planet_force_version": PLANET_FORCE_MATH_VERSION,
                "computed_at": now
            }
            await db.planetary_force_profiles.update_one(
                {"user_id": user_id}, {"$set": forces_doc}, upsert=True
            )
            
            # Update pillar profile
            pillar_doc = {
                "user_id": user_id,
                **profile["pillars"],
                "computed_at": now
            }
            await db.pillar_profiles.update_one(
                {"user_id": user_id}, {"$set": pillar_doc}, upsert=True
            )
            
            # Update chart metadata
            chart_meta = {
                "user_id": user_id,
                "lagna_sign": profile["chart"]["lagna_sign"],
                "sun_sign": profile["chart"]["D1"]["Sun"]["sign"],
                "moon_sign": profile["chart"]["D1"]["Moon"]["sign"],
                "chart_math_version": CHART_MATH_VERSION,
                "planet_force_version": PLANET_FORCE_MATH_VERSION,
                "computed_at": now
            }
            await db.chart_metadata.update_one(
                {"user_id": user_id}, {"$set": chart_meta}, upsert=True
            )
            
            # Update structural signature if present
            if "profile_signature" in profile:
                sig_doc = {"user_id": user_id, **profile["profile_signature"], "computed_at": now}
                await db.structural_signatures.update_one(
                    {"user_id": user_id}, {"$set": sig_doc}, upsert=True
                )
            
            recomputed += 1
            
            # Show sample output for first few users
            if recomputed <= 3:
                forces = profile["forces"]["forces"]
                print(f"User {user_id}:")
                print(f"  Saturn: {forces['Saturn']:.1f}")
                print(f"  Sun: {forces['Sun']:.1f}")
                print(f"  Moon: {forces['Moon']:.1f}")
                print()
            
        except Exception as e:
            print(f"Failed to recompute user {user_id}: {e}")
            failed += 1
    
    print(f"\nRecomputed: {recomputed}")
    print(f"Failed: {failed}")
    print(f"\nAll profiles now use PLANET_FORCE_MATH_VERSION: {PLANET_FORCE_MATH_VERSION}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(recompute_all_profiles())
