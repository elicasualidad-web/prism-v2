#!/usr/bin/env python3
"""
PRISM Engine Error Handling Audit
Tests edge cases and error conditions.
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_full_profile,
    compute_planetary_forces,
    compute_behavioral_forces_v1,
    compute_behavioral_ratios_v1
)

def test_invalid_birth_data():
    """Test handling of invalid birth data."""
    print("TEST: Invalid Birth Data")
    print("-" * 50)
    
    test_cases = [
        ("Invalid date", "1990-13-45", "12:00", "UTC", 0, 0),
        ("Invalid time", "1990-06-15", "25:70", "UTC", 0, 0),
        ("Invalid timezone", "1990-06-15", "12:00", "Invalid/Zone", 0, 0),
        ("Extreme latitude", "1990-06-15", "12:00", "UTC", 91.0, 0),
        ("Extreme longitude", "1990-06-15", "12:00", "UTC", 0, 181.0),
        ("Pole coordinates", "1990-06-15", "12:00", "UTC", 90.0, 0),
        ("Dateline coordinates", "1990-06-15", "12:00", "UTC", 0, 180.0),
        ("Negative latitude", "1990-06-15", "12:00", "UTC", -91.0, 0),
    ]
    
    for desc, date, time, tz, lat, lon in test_cases:
        try:
            result = compute_full_profile(date, time, tz, lat, lon)
            print(f"  {desc:25}: ✓ Handled (no exception)")
        except Exception as e:
            print(f"  {desc:25}: ✗ Exception - {type(e).__name__}: {str(e)[:40]}")
    
    print()


def test_edge_case_coordinates():
    """Test edge case coordinates."""
    print("TEST: Edge Case Coordinates")
    print("-" * 50)
    
    test_cases = [
        ("Null Island", "1990-06-15", "12:00", "UTC", 0.0, 0.0),
        ("North Pole", "1990-06-15", "12:00", "UTC", 89.9, 0.0),
        ("South Pole", "1990-06-15", "12:00", "UTC", -89.9, 0.0),
        ("International Date Line E", "1990-06-15", "12:00", "UTC", 0.0, 179.9),
        ("International Date Line W", "1990-06-15", "12:00", "UTC", 0.0, -179.9),
    ]
    
    for desc, date, time, tz, lat, lon in test_cases:
        try:
            result = compute_full_profile(date, time, tz, lat, lon)
            forces = result['forces']['forces']
            print(f"  {desc:25}: ✓ Saturn={forces['Saturn']:.1f}, Sun={forces['Sun']:.1f}")
        except Exception as e:
            print(f"  {desc:25}: ✗ {type(e).__name__}")
    
    print()


def test_zero_values():
    """Test zero values in behavioral ratios."""
    print("TEST: Zero Values in Behavioral Ratios")
    print("-" * 50)
    
    # Test with all zeros
    behavioral_forces = {
        'identity': 0.0,
        'emotional_responsiveness': 0.0,
        'drive': 0.0,
        'cognition': 0.0,
        'expansion': 0.0,
        'bonding': 0.0,
        'structure': 0.0,
        'amplification': 0.0,
        'detachment': 0.0
    }
    
    try:
        ratios = compute_behavioral_ratios_v1(behavioral_forces)
        has_inf = any(v == float('inf') or v == float('-inf') for v in ratios.values())
        has_nan = any(v != v for v in ratios.values())  # NaN check
        
        if has_inf:
            print(f"  All zeros: ✗ Contains infinity")
        elif has_nan:
            print(f"  All zeros: ✗ Contains NaN")
        else:
            print(f"  All zeros: ✓ Safe (all ratios = 0.0)")
            print(f"    drive_vs_structure: {ratios['drive_vs_structure']}")
    except Exception as e:
        print(f"  All zeros: ✗ Exception - {e}")
    
    # Test with some zeros
    behavioral_forces = {
        'identity': 50.0,
        'emotional_responsiveness': 50.0,
        'drive': 50.0,
        'cognition': 50.0,
        'expansion': 50.0,
        'bonding': 50.0,
        'structure': 0.0,  # Zero denominator
        'amplification': 50.0,
        'detachment': 50.0
    }
    
    try:
        ratios = compute_behavioral_ratios_v1(behavioral_forces)
        print(f"  structure=0: ✓ drive_vs_structure = {ratios['drive_vs_structure']}")
    except Exception as e:
        print(f"  structure=0: ✗ Exception - {e}")
    
    print()


def test_missing_fields():
    """Test missing fields in input."""
    print("TEST: Missing Fields in Input")
    print("-" * 50)
    
    # Missing planets
    chart = {
        "D1": {
            "Sun": {"sign": 0, "house": 1, "longitude": 15.0, "dignity": "own"},
            # Missing other planets
        },
        "lagna_sign": 0
    }
    
    try:
        result = compute_planetary_forces(chart)
        print(f"  Incomplete chart: ✓ Handled (returns partial results)")
    except Exception as e:
        print(f"  Incomplete chart: ✗ {type(e).__name__} - {str(e)[:40]}")
    
    # Missing behavioral forces
    try:
        behavioral_forces = {'drive': 50.0}  # Missing most fields
        ratios = compute_behavioral_ratios_v1(behavioral_forces)
        print(f"  Incomplete behavioral: ✗ Should have failed but didn't")
    except KeyError as e:
        print(f"  Incomplete behavioral: ✓ KeyError (expected) - {e}")
    except Exception as e:
        print(f"  Incomplete behavioral: ? {type(e).__name__} - {e}")
    
    print()


def test_extreme_values():
    """Test extreme values."""
    print("TEST: Extreme Values")
    print("-" * 50)
    
    # Very high/low planetary forces
    planetary_forces = {
        "Sun": 100.0,
        "Moon": 0.0,
        "Mars": 100.0,
        "Mercury": 0.0,
        "Jupiter": 100.0,
        "Venus": 0.0,
        "Saturn": 100.0,
        "Rahu": 0.0,
        "Ketu": 100.0
    }
    
    try:
        behavioral = compute_behavioral_forces_v1(planetary_forces)
        ratios = compute_behavioral_ratios_v1(behavioral)
        print(f"  Extreme forces: ✓ Processed")
        print(f"    structure: {behavioral['structure']}, bonding: {behavioral['bonding']}")
        print(f"    drive_vs_structure: {ratios['drive_vs_structure']}")
    except Exception as e:
        print(f"  Extreme forces: ✗ {e}")
    
    print()


def run_audit():
    """Run all error handling tests."""
    print("=" * 70)
    print("PRISM ENGINE ERROR HANDLING AUDIT")
    print("=" * 70)
    print()
    
    test_invalid_birth_data()
    test_edge_case_coordinates()
    test_zero_values()
    test_missing_fields()
    test_extreme_values()
    
    print("=" * 70)
    print("AUDIT COMPLETE")
    print("=" * 70)


if __name__ == "__main__":
    run_audit()
