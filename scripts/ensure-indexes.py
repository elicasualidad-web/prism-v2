#!/usr/bin/env python3
"""Idempotent index creation for all Prism collections. Safe to re-run."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/backend')
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '../backend/.env'))

INDEXES = [
    ("users", [("user_id", 1)], {}),
    ("users", [("email", 1)], {"sparse": True}),
    ("users", [("username", 1)], {"sparse": True}),
    ("users", [("onboarded", 1)], {}),
    ("user_sessions", [("user_id", 1)], {}),
    ("user_sessions", [("token", 1)], {"unique": True, "sparse": True}),
    ("birth_data", [("user_id", 1)], {}),
    ("planetary_force_profiles", [("user_id", 1)], {}),
    ("pillar_profiles", [("user_id", 1)], {}),
    ("chart_metadata", [("user_id", 1)], {}),
    ("structural_signatures", [("user_id", 1)], {}),
    ("compatibility_cache", [("user_id", 1), ("target_user_id", 1)], {"sparse": True}),
    ("connections", [("from_user", 1)], {}),
    ("connections", [("to_user", 1)], {}),
    ("connections", [("from_user", 1), ("to_user", 1)], {}),
    ("connections", [("status", 1)], {}),
    ("notifications", [("user_id", 1)], {}),
    ("notifications", [("user_id", 1), ("read", 1)], {}),
    ("messages", [("conversation_id", 1)], {}),
    ("conversations", [("user_id", 1)], {}),
    ("threads", [("owner_id", 1)], {}),
    ("thread_messages", [("thread_id", 1)], {}),
    ("circles", [("owner_id", 1)], {}),
    ("circles", [("members", 1)], {}),
    ("invites", [("invite_id", 1)], {"sparse": True}),
    ("invites", [("created_by", 1)], {}),
    ("decks", [("user_id", 1)], {}),
    ("decks", [("deck_id", 1)], {"sparse": True}),
    ("personal_readings", [("user_id", 1)], {}),
    ("profile_modes", [("user_id", 1)], {}),
    ("profile_modes", [("user_id", 1), ("mode_type", 1)], {}),
    ("analytics_events", [("path", 1)], {}),
    ("analytics_events", [("session_id", 1)], {}),
    ("synastry_sigils", [("user_id", 1), ("target_user_id", 1)], {}),
    ("share_links", [("share_id", 1)], {"sparse": True}),
    ("shared_links", [("share_id", 1)], {"sparse": True}),
    ("snapshots", [("snapshot_id", 1)], {"sparse": True}),
    ("snapshots", [("user_id", 1)], {}),
    ("feedback", [("user_id", 1)], {}),
]

async def main():
    client = AsyncIOMotorClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))
    db = client[os.getenv("MONGO_DB", "prism")]
    ok = fail = 0
    for col, keys, opts in INDEXES:
        try:
            await db[col].create_index(keys, **opts)
            print(f"  ✓ {col}: {keys}")
            ok += 1
        except Exception as e:
            print(f"  ✗ {col}: {keys} — {e}")
            fail += 1
    print(f"\n{ok} OK / {fail} failed")

asyncio.run(main())
