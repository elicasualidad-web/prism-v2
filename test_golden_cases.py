#!/usr/bin/env python3
"""
PRISM Engine Golden Test Cases
Frozen: 2026-03-08
Engine Version: PLANET_FORCE_MATH_VERSION = "2.0.0"

These test cases serve as the canonical reference for engine output.
Any changes to the engine must produce identical results for these inputs.
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import compute_full_profile

# Golden Test Cases
# Format: (birth_date, birth_time, timezone, latitude, longitude, description)
GOLDEN_CASES = [
    {
        "id": "GOLDEN_001",
        "description": "Capricorn Lagna, Saturn exalted in Libra",
        "birth_date": "1983-02-01",
        "birth_time": "06:05",
        "timezone": "Etc/GMT+5",
        "latitude": 10.3395,
        "longitude": -68.7417,
        "expected": {
            "planetary_forces": {
                "Sun": 61.0,
                "Moon": 63.5,
                "Mars": 55.5,
                "Mercury": 51.0,
                "Jupiter": 58.5,
                "Venus": 60.5,
                "Saturn": 77.0,
                "Rahu": 56.5,
                "Ketu": 49.5
            },
            "behavioral_forces": {
                "identity": 61.0,
                "emotional_responsiveness": 63.5,
                "drive": 55.5,
                "cognition": 51.0,
                "expansion": 58.5,
                "bonding": 60.5,
                "structure": 77.0,
                "amplification": 56.5,
                "detachment": 49.5
            },
            "behavioral_ratios": {
                "drive_vs_structure": 0.7207792207792207,
                "drive_vs_bonding": 0.9173553719008265,
                "bonding_vs_identity": 0.9918032786885246,
                "structure_vs_expansion": 1.3162393162393162,
                "cognition_vs_drive": 0.918918918918919
            }
        }
    },
    {
        "id": "GOLDEN_002",
        "description": "New York, Gemini Lagna",
        "birth_date": "1990-06-15",
        "birth_time": "14:30",
        "timezone": "America/New_York",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "expected": {
            "planetary_forces": {
                "Sun": 67.5,
                "Moon": 57.0,
                "Mars": 67.0,
                "Mercury": 66.0,
                "Jupiter": 61.0,
                "Venus": 46.0,
                "Saturn": 66.0,
                "Rahu": 62.0,
                "Ketu": 52.5
            },
            "behavioral_forces": {
                "identity": 67.5,
                "emotional_responsiveness": 57.0,
                "drive": 67.0,
                "cognition": 66.0,
                "expansion": 61.0,
                "bonding": 46.0,
                "structure": 66.0,
                "amplification": 62.0,
                "detachment": 52.5
            },
            "behavioral_ratios": {
                "drive_vs_structure": 1.0151515151515151,
                "drive_vs_bonding": 1.4565217391304348,
                "bonding_vs_identity": 0.6814814814814815,
                "structure_vs_expansion": 1.0819672131147542,
                "cognition_vs_drive": 0.9850746268656716
            }
        }
    },
    {
        "id": "GOLDEN_003",
        "description": "UTC midnight, Aries Lagna",
        "birth_date": "2000-01-01",
        "birth_time": "00:00",
        "timezone": "UTC",
        "latitude": 0.0,
        "longitude": 0.0,
        "expected": {
            "planetary_forces": {
                "Sun": 67.0,
                "Moon": 55.5,
                "Mars": 52.0,
                "Mercury": 70.0,
                "Jupiter": 48.0,
                "Venus": 54.5,
                "Saturn": 39.0,
                "Rahu": 52.5,
                "Ketu": 59.0
            },
            "behavioral_forces": {
                "identity": 67.0,
                "emotional_responsiveness": 55.5,
                "drive": 52.0,
                "cognition": 70.0,
                "expansion": 48.0,
                "bonding": 54.5,
                "structure": 39.0,
                "amplification": 52.5,
                "detachment": 59.0
            },
            "behavioral_ratios": {
                "drive_vs_structure": 1.3333333333333333,
                "drive_vs_bonding": 0.9541284403669725,
                "bonding_vs_identity": 0.8134328358208955,
                "structure_vs_expansion": 0.8125,
                "cognition_vs_drive": 1.3461538461538463
            }
        }
    }
]


def generate_expected(case):
    """Generate expected output for a test case."""
    profile = compute_full_profile(
        case["birth_date"],
        case["birth_time"],
        case["timezone"],
        case["latitude"],
        case["longitude"]
    )
    
    return {
        "planetary_forces": profile["forces"]["forces"],
        "behavioral_forces": profile["behavioral_forces"],
        "behavioral_ratios": profile["behavioral_ratios"]
    }


def run_tests():
    """Run golden tests and verify output matches expected."""
    print("=" * 70)
    print("PRISM ENGINE GOLDEN TEST SUITE")
    print(f"Engine Version: 2.0.0")
    print(f"Frozen: 2026-03-08")
    print("=" * 70)
    print()
    
    all_passed = True
    
    for case in GOLDEN_CASES:
        print(f"Test: {case['id']} - {case['description']}")
        print(f"Data: {case['birth_date']} {case['birth_time']} ({case['timezone']})")
        
        # Generate actual output
        actual = generate_expected(case)
        
        if case["expected"] is None:
            # First run - populate expected values
            print("  Status: POPULATING (first run)")
            case["expected"] = actual
            print(f"  Planetary Forces: {actual['planetary_forces']}")
        else:
            # Compare with expected
            match = True
            mismatches = []
            
            for key in ["planetary_forces", "behavioral_forces", "behavioral_ratios"]:
                if actual[key] != case["expected"][key]:
                    match = False
                    mismatches.append(key)
            
            if match:
                print("  Status: ✓ PASS")
            else:
                print("  Status: ✗ FAIL")
                print(f"  Mismatches: {', '.join(mismatches)}")
                all_passed = False
        
        print()
    
    print("=" * 70)
    if all_passed:
        print("RESULT: ✓ ALL GOLDEN TESTS PASSED")
    else:
        print("RESULT: ✗ SOME TESTS FAILED - Engine output has changed")
    print("=" * 70)
    
    return all_passed


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
