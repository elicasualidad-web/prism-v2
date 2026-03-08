#!/usr/bin/env python3
"""
PRISM Engine Determinism Test Suite
Verifies that identical inputs produce identical outputs across all math layers.
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_full_profile,
    compute_planetary_forces,
    compute_behavioral_forces_v1,
    compute_behavioral_ratios_v1,
    PLANET_FORCE_MATH_VERSION,
    BEHAVIORAL_FORCE_MATH_VERSION,
    BEHAVIORAL_RATIO_MATH_VERSION
)

# Test cases: (birth_date, birth_time, timezone, latitude, longitude)
TEST_CASES = [
    ("1983-02-01", "06:05", "Etc/GMT+5", 10.3395, -68.7417),
    ("1990-06-15", "14:30", "America/New_York", 40.7128, -74.0060),
    ("2000-01-01", "00:00", "UTC", 0.0, 0.0),
]

def test_determinism():
    """Test that same input produces identical output every time."""
    print("=" * 70)
    print("PRISM ENGINE DETERMINISM TEST SUITE")
    print("=" * 70)
    print()
    
    all_passed = True
    
    for i, (date, time, tz, lat, lon) in enumerate(TEST_CASES, 1):
        print(f"Test Case {i}: {date} {time} ({tz})")
        print("-" * 70)
        
        # Run computation 3 times
        results = []
        for run in range(3):
            profile = compute_full_profile(date, time, tz, lat, lon)
            results.append({
                'forces': profile['forces']['forces'],
                'behavioral': profile['behavioral_forces'],
                'ratios': profile['behavioral_ratios']
            })
        
        # Check determinism
        forces_match = all(r['forces'] == results[0]['forces'] for r in results)
        behavioral_match = all(r['behavioral'] == results[0]['behavioral'] for r in results)
        ratios_match = all(r['ratios'] == results[0]['ratios'] for r in results)
        
        status = "✓ PASS" if (forces_match and behavioral_match and ratios_match) else "✗ FAIL"
        print(f"  Planetary Forces: {'✓' if forces_match else '✗'}")
        print(f"  Behavioral Forces: {'✓' if behavioral_match else '✗'}")
        print(f"  Behavioral Ratios: {'✓' if ratios_match else '✗'}")
        print(f"  Status: {status}")
        
        if not (forces_match and behavioral_match and ratios_match):
            all_passed = False
            print("  ERROR: Non-deterministic output detected!")
        
        print()
    
    # Version check
    print("VERSION CHECK:")
    print(f"  PLANET_FORCE_MATH_VERSION: {PLANET_FORCE_MATH_VERSION}")
    print(f"  BEHAVIORAL_FORCE_MATH_VERSION: {BEHAVIORAL_FORCE_MATH_VERSION}")
    print(f"  BEHAVIORAL_RATIO_MATH_VERSION: {BEHAVIORAL_RATIO_MATH_VERSION}")
    print()
    
    # Sample output
    print("SAMPLE OUTPUT (Test Case 1):")
    profile = compute_full_profile(*TEST_CASES[0])
    print("  Planetary Forces:")
    for planet, score in profile['forces']['forces'].items():
        print(f"    {planet:10}: {score:6.1f}")
    print("  Behavioral Forces:")
    for force, score in profile['behavioral_forces'].items():
        print(f"    {force:25}: {score:6.1f}")
    print("  Behavioral Ratios:")
    for ratio, value in profile['behavioral_ratios'].items():
        print(f"    {ratio:25}: {value:6.2f}")
    
    print()
    print("=" * 70)
    if all_passed:
        print("RESULT: ✓ ALL TESTS PASSED - Math is deterministic")
    else:
        print("RESULT: ✗ TESTS FAILED - Non-determinism detected")
    print("=" * 70)
    
    return all_passed

if __name__ == "__main__":
    success = test_determinism()
    sys.exit(0 if success else 1)
