#!/usr/bin/env python3
"""
PRISM Golden Test Validator
Validates current math engine outputs against golden reference values.

Usage: python3 validate_golden.py
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_full_profile,
    compute_full_compatibility,
    PLANET_FORCE_MATH_VERSION
)

# Golden reference values (from golden_test_cases.py output)
# These must remain stable across code changes

GOLDEN_PROFILES = {
    "standard_nyc": {
        "input": ("1990-06-15", "14:30", "America/New_York", 40.7128, -74.0060),
        "forces": {
            "Sun": 67.50, "Moon": 57.00, "Mars": 67.00, "Mercury": 66.00,
            "Jupiter": 61.00, "Venus": 46.00, "Saturn": 66.00, "Rahu": 62.00, "Ketu": 52.50
        },
        "pillars": {
            "intimacy": 56.80,
            "friendship": 59.75,
            "collaboration": 66.10
        }
    },
    "caracas_morning": {
        "input": ("1983-02-01", "06:05", "Etc/GMT+5", 10.3395, -68.7417),
        "forces": {
            "Sun": 61.00, "Moon": 63.50, "Mars": 55.50, "Mercury": 51.00,
            "Jupiter": 58.50, "Venus": 60.50, "Saturn": 77.00, "Rahu": 56.50, "Ketu": 49.50
        },
        "pillars": {
            "intimacy": 59.55,
            "friendship": 59.65,
            "collaboration": 61.93
        }
    },
    "millennium_utc": {
        "input": ("2000-01-01", "00:00", "UTC", 0.0, 0.0),
        "forces": {
            "Sun": 67.00, "Moon": 55.50, "Mars": 52.00, "Mercury": 70.00,
            "Jupiter": 48.00, "Venus": 54.50, "Saturn": 39.00, "Rahu": 52.50, "Ketu": 59.00
        },
        "pillars": {
            "intimacy": 53.08,
            "friendship": 56.55,
            "collaboration": 56.45
        }
    }
}

GOLDEN_COMPATIBILITY = {
    ("standard_nyc", "caracas_morning"): {
        "match_type": "Built Over Time",
        "attraction": 84.90,
        "friction": 22.64,
        "stability": 68.20
    },
    ("standard_nyc", "millennium_utc"): {
        "match_type": "We Find Our Way Back",
        "attraction": 86.15,
        "friction": 27.54,
        "stability": 49.13
    }
}

def validate_profiles(tolerance=0.01):
    """Validate profile outputs against golden reference."""
    print("=" * 70)
    print("VALIDATING GOLDEN PROFILES")
    print("=" * 70)
    print()
    
    all_passed = True
    profiles = {}
    
    for name, golden in GOLDEN_PROFILES.items():
        date, time, tz, lat, lon = golden["input"]
        profile = compute_full_profile(date, time, tz, lat, lon)
        profiles[name] = profile
        
        print(f"Testing: {name}")
        
        # Validate forces
        for planet, expected in golden["forces"].items():
            actual = profile["forces"]["forces"][planet]
            diff = abs(actual - expected)
            if diff > tolerance:
                print(f"  FAIL: {planet} force = {actual:.2f}, expected {expected:.2f} (diff: {diff:.4f})")
                all_passed = False
        
        # Validate pillars
        for pillar, expected in golden["pillars"].items():
            key = f"{pillar}_index"
            actual = profile["pillars"][key]
            diff = abs(actual - expected)
            if diff > tolerance:
                print(f"  FAIL: {pillar} pillar = {actual:.2f}, expected {expected:.2f} (diff: {diff:.4f})")
                all_passed = False
        
        print(f"  ✓ Passed")
        print()
    
    return all_passed, profiles

def validate_compatibility(profiles, tolerance=0.01):
    """Validate compatibility outputs against golden reference."""
    print("=" * 70)
    print("VALIDATING GOLDEN COMPATIBILITY")
    print("=" * 70)
    print()
    
    all_passed = True
    
    for (name_a, name_b), golden in GOLDEN_COMPATIBILITY.items():
        p_a = profiles[name_a]
        p_b = profiles[name_b]
        
        compat = compute_full_compatibility(
            p_a["forces"],
            p_b["forces"],
            p_a["forces"]["forces"]["Sun"],
            p_b["forces"]["forces"]["Sun"],
            p_a["signature"],
            p_b["signature"]
        )
        
        print(f"Testing: {name_a} + {name_b}")
        
        # Validate match type
        actual_type = compat["match"]["primary_match_type"]
        expected_type = golden["match_type"]
        if actual_type != expected_type:
            print(f"  FAIL: match type = '{actual_type}', expected '{expected_type}'")
            all_passed = False
        
        # Validate indices
        for idx_name, expected in [("attraction", golden["attraction"]), 
                                   ("friction", golden["friction"]), 
                                   ("stability", golden["stability"])]:
            actual = compat["indices"][idx_name]
            diff = abs(actual - expected)
            if diff > tolerance:
                print(f"  FAIL: {idx_name} = {actual:.2f}, expected {expected:.2f} (diff: {diff:.4f})")
                all_passed = False
        
        print(f"  ✓ Passed")
        print()
    
    return all_passed

def main():
    print("\n" + "=" * 70)
    print("PRISM GOLDEN TEST VALIDATOR")
    print("=" * 70)
    print()
    print(f"Engine Version: {PLANET_FORCE_MATH_VERSION}")
    print(f"Tolerance: ±0.01")
    print()
    
    profiles_ok, profiles = validate_profiles()
    compat_ok = validate_compatibility(profiles)
    
    print("=" * 70)
    if profiles_ok and compat_ok:
        print("RESULT: ✓ ALL GOLDEN TESTS PASSED")
        print("The math engine is producing stable, deterministic outputs.")
        return 0
    else:
        print("RESULT: ✗ SOME GOLDEN TESTS FAILED")
        print("The math engine outputs have changed unexpectedly!")
        return 1

if __name__ == "__main__":
    sys.exit(main())
