#!/usr/bin/env python3
"""
PRISM Golden Test Cases
Reference outputs for math engine validation.
These values must remain stable across code changes.

Version: PLANET_FORCE_MATH_VERSION 2.0.0
Generated: 2026-03-08
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_full_profile,
    compute_full_compatibility,
    PLANET_FORCE_MATH_VERSION,
    CHART_MATH_VERSION,
    COMPATIBILITY_MATH_VERSION,
    CLASSIFICATION_VERSION
)

# Golden test cases: (birth_date, birth_time, timezone, latitude, longitude, description)
GOLDEN_PROFILES = [
    ("1990-06-15", "14:30", "America/New_York", 40.7128, -74.0060, "Standard NYC"),
    ("1983-02-01", "06:05", "Etc/GMT+5", 10.3395, -68.7417, "Caracas morning"),
    ("2000-01-01", "00:00", "UTC", 0.0, 0.0, "Millennium UTC"),
    ("1975-12-25", "03:30", "Europe/London", 51.5074, -0.1278, "London Christmas"),
    ("1995-07-20", "18:45", "Asia/Tokyo", 35.6762, 139.6503, "Tokyo evening"),
]

# Golden compatibility pairs: (profile_a_index, profile_b_index, expected_match_type)
GOLDEN_COMPATIBILITY = [
    (0, 1, None),  # Will record actual output
    (0, 2, None),
    (1, 2, None),
]

def generate_golden_reference():
    """Generate golden reference outputs."""
    print("=" * 70)
    print("PRISM GOLDEN TEST REFERENCE")
    print("=" * 70)
    print()
    print(f"PLANET_FORCE_MATH_VERSION: {PLANET_FORCE_MATH_VERSION}")
    print(f"CHART_MATH_VERSION: {CHART_MATH_VERSION}")
    print(f"COMPATIBILITY_MATH_VERSION: {COMPATIBILITY_MATH_VERSION}")
    print(f"CLASSIFICATION_VERSION: {CLASSIFICATION_VERSION}")
    print()
    
    profiles = []
    
    # Generate profile outputs
    print("=" * 70)
    print("GOLDEN PROFILES")
    print("=" * 70)
    print()
    
    for i, (date, time, tz, lat, lon, desc) in enumerate(GOLDEN_PROFILES):
        profile = compute_full_profile(date, time, tz, lat, lon)
        profiles.append(profile)
        
        print(f"Test Case {i+1}: {desc}")
        print(f"  Input: {date} {time} ({tz}) @ {lat}, {lon}")
        print()
        print(f"  Planetary Forces:")
        for planet in ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]:
            print(f"    {planet:10s}: {profile['forces']['forces'][planet]:6.2f}")
        print()
        print(f"  Pillars:")
        print(f"    Intimacy:      {profile['pillars']['intimacy_index']:.2f}")
        print(f"    Friendship:    {profile['pillars']['friendship_index']:.2f}")
        print(f"    Collaboration: {profile['pillars']['collaboration_index']:.2f}")
        print()
        print(f"  Structural Signature:")
        sig = profile['signature']
        print(f"    Elements:      Fire={sig['element_vector'][0]:.1f}%, Earth={sig['element_vector'][1]:.1f}%, Air={sig['element_vector'][2]:.1f}%, Water={sig['element_vector'][3]:.1f}%")
        print(f"    Modalities:    Cardinal={sig['modality_vector'][0]:.1f}%, Fixed={sig['modality_vector'][1]:.1f}%, Mutable={sig['modality_vector'][2]:.1f}%")
        print(f"    Dominant:      {sig['dominant_element']} / {sig['dominant_modality']}")
        print()
        print("-" * 70)
        print()
    
    # Generate compatibility outputs
    print("=" * 70)
    print("GOLDEN COMPATIBILITY")
    print("=" * 70)
    print()
    
    for i, (a_idx, b_idx, _) in enumerate(GOLDEN_COMPATIBILITY):
        p_a = profiles[a_idx]
        p_b = profiles[b_idx]
        
        compat = compute_full_compatibility(
            p_a['forces'], 
            p_b['forces'],
            p_a['forces']['forces']['Sun'],
            p_b['forces']['forces']['Sun'],
            p_a['signature'],
            p_b['signature']
        )
        
        desc_a = GOLDEN_PROFILES[a_idx][5]
        desc_b = GOLDEN_PROFILES[b_idx][5]
        
        print(f"Pair {i+1}: {desc_a} + {desc_b}")
        print()
        print(f"  Match Type: {compat['match']['primary_match_type']}")
        print(f"  Confidence: {compat['match']['confidence_score']:.2f}")
        print()
        print(f"  Indices:")
        idx = compat['indices']
        print(f"    Attraction:           {idx['attraction']:6.2f}")
        print(f"    Friction:             {idx['friction']:6.2f}")
        print(f"    Stability:            {idx['stability']:6.2f}")
        print(f"    Power Imbalance:      {idx['power_imbalance']:6.2f}")
        print(f"    Repair:               {idx['repair']:6.2f}")
        print(f"    Structural Similarity: {idx['structural_similarity']:6.2f}")
        print(f"    Alignment:            {idx['alignment']:6.2f}")
        print(f"    Charge:               {idx['charge']:6.2f}")
        print(f"    Resilience:           {idx['resilience']:6.2f}")
        print()
        print(f"  Explanations:")
        exp = compat['explanations']
        print(f"    Reasons: {exp['reasons']}")
        print(f"    Primary Risk: {exp['primary_risk']}")
        print(f"    Next Move: {exp['next_move']}")
        print()
        print("-" * 70)
        print()
    
    print("=" * 70)
    print("END OF GOLDEN REFERENCE")
    print("=" * 70)

if __name__ == "__main__":
    generate_golden_reference()
