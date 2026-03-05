#!/usr/bin/env python3
"""
Full debug including aspects and combustion
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_planetary_forces, _get_dignity, _angular_distance,
    SIGN_RULERS, EXALTATION, DEBILITATION, MOOLATRIKONA, OWN_SIGNS,
    DIGNITY_MULTIPLIERS, HOUSE_WEIGHTS, D9_DIGNITY_MULTIPLIERS,
    MIN_THEORETICAL, MAX_THEORETICAL,
    TRINE_HOUSES, KENDRA_HOUSES, DUSTHANA_HOUSES, MARAKA_HOUSES,
    PLANETS, SPECIAL_ASPECTS, ASPECT_ORBS, COMBUSTION_ORBS
)

# Test case - EXACT longitudes for aspect calculation
TEST_CHART = {
    "lagna_sign": 9,  # Capricorn
    "D1": {
        "Sun": {"sign": 9, "house": 1, "longitude": 279.0, "dignity": _get_dignity("Sun", 9)},
        "Moon": {"sign": 5, "house": 9, "longitude": 159.0, "dignity": _get_dignity("Moon", 5)},
        "Mars": {"sign": 10, "house": 2, "longitude": 310.0, "dignity": _get_dignity("Mars", 10)},
        "Mercury": {"sign": 8, "house": 12, "longitude": 249.0, "dignity": _get_dignity("Mercury", 8)},
        "Jupiter": {"sign": 7, "house": 11, "longitude": 220.0, "dignity": _get_dignity("Jupiter", 7)},
        "Venus": {"sign": 10, "house": 2, "longitude": 315.0, "dignity": _get_dignity("Venus", 10)},
        "Saturn": {"sign": 6, "house": 10, "longitude": 186.0, "dignity": _get_dignity("Saturn", 6)},
        "Rahu": {"sign": 2, "house": 6, "longitude": 75.0, "dignity": _get_dignity("Rahu", 2)},
        "Ketu": {"sign": 8, "house": 12, "longitude": 255.0, "dignity": _get_dignity("Ketu", 8)},
    },
    "D9": {
        "Sun": {"sign": 9, "dignity": _get_dignity("Sun", 9)},
        "Moon": {"sign": 5, "dignity": _get_dignity("Moon", 5)},
        "Mars": {"sign": 10, "dignity": _get_dignity("Mars", 10)},
        "Mercury": {"sign": 8, "dignity": _get_dignity("Mercury", 8)},
        "Jupiter": {"sign": 7, "dignity": _get_dignity("Jupiter", 7)},
        "Venus": {"sign": 10, "dignity": _get_dignity("Venus", 10)},
        "Saturn": {"sign": 6, "dignity": _get_dignity("Saturn", 6)},
        "Rahu": {"sign": 2, "dignity": _get_dignity("Rahu", 2)},
        "Ketu": {"sign": 8, "dignity": _get_dignity("Ketu", 8)},
    }
}

# Manual full calculation
def debug_full(planet, chart, pre_aspect, aspect_agg, sun_lon):
    pd = chart["D1"][planet]
    
    # Step 1: Pre-aspect (already calculated)
    pre = pre_aspect[planet]
    
    # Step 2: Aspect aggregate
    asp = aspect_agg[planet]
    
    # Step 3: Combustion
    combustion_mult = 1.0
    if planet in COMBUSTION_ORBS:
        dist = _angular_distance(pd["longitude"], sun_lon)
        max_orb = COMBUSTION_ORBS[planet]
        if dist <= max_orb:
            ratio = 1.0 - (dist / max_orb)
            combustion_mult = 1.0 - (0.5 * ratio)
    
    # D9
    d9_mult = D9_DIGNITY_MULTIPLIERS.get(chart["D9"][planet]["dignity"], 1.0)
    
    # Calculation
    d1_raw = pre + asp
    after_combustion = d1_raw * combustion_mult
    final = after_combustion * d9_mult
    normalized = 100.0 * (final - MIN_THEORETICAL) / (MAX_THEORETICAL - MIN_THEORETICAL)
    normalized = max(0.0, min(100.0, normalized))
    
    return {
        "planet": planet,
        "pre_aspect": pre,
        "aspect_agg": asp,
        "d1_raw": d1_raw,
        "combustion_mult": combustion_mult,
        "after_combustion": after_combustion,
        "d9_mult": d9_mult,
        "final": final,
        "normalized": round(normalized, 1)
    }

# Calculate pre-aspects manually
def calc_pre_aspect(planet, chart):
    pd = chart["D1"][planet]
    lagna_sign = chart["lagna_sign"]
    
    house_weight = HOUSE_WEIGHTS.get(pd["house"], 1.0)
    dignity_mult = DIGNITY_MULTIPLIERS.get(pd["dignity"], 1.0)
    
    func_weight = 0.0
    ruled_signs = OWN_SIGNS.get(planet, [])
    for rs in ruled_signs:
        ruled_house = ((rs - lagna_sign) % 12) + 1
        if ruled_house in TRINE_HOUSES:
            func_weight += 0.15
        if ruled_house in KENDRA_HOUSES:
            func_weight += 0.10
        if ruled_house in DUSTHANA_HOUSES:
            func_weight -= 0.10
        if ruled_house in MARAKA_HOUSES:
            func_weight -= 0.05
    
    return (house_weight * dignity_mult) + func_weight

# Calculate aspect aggregates
def calc_aspect_aggregates(chart):
    d1 = chart["D1"]
    pre_aspect = {p: calc_pre_aspect(p, chart) for p in PLANETS}
    aspect_aggregates = {p: 0.0 for p in PLANETS}
    
    for planet_j in PLANETS:
        for planet_i in PLANETS:
            if planet_i == planet_j:
                continue
            lon_j = d1[planet_j]["longitude"]
            lon_i = d1[planet_i]["longitude"]
            sign_j = d1[planet_j]["sign"]
            
            for asp_offset in SPECIAL_ASPECTS.get(planet_j, [7]):
                target_sign = (sign_j + asp_offset - 1) % 12
                if d1[planet_i]["sign"] == target_sign:
                    exact_angle = asp_offset * 30.0
                    actual_sep = _angular_distance(lon_j, lon_i)
                    orb = ASPECT_ORBS[planet_j]
                    asp_strength = max(0.0, 1.0 - abs(actual_sep - exact_angle) / orb)
                    if asp_strength > 0:
                        contribution = asp_strength * pre_aspect[planet_j] * 0.15
                        aspect_aggregates[planet_i] += contribution
    
    return pre_aspect, aspect_aggregates

# Run analysis
pre_aspect, aspect_agg = calc_aspect_aggregates(TEST_CHART)
sun_lon = TEST_CHART["D1"]["Sun"]["longitude"]

print("="*80)
print("FULL PLANETARY SCORE DEBUG (with Aspects + Combustion)")
print("="*80)

results = []
for planet in PLANETS:
    r = debug_full(planet, TEST_CHART, pre_aspect, aspect_agg, sun_lon)
    results.append(r)

# Print detailed breakdown for Sun vs Saturn
for planet in ["Sun", "Saturn"]:
    r = next(x for x in results if x["planet"] == planet)
    pd = TEST_CHART["D1"][planet]
    print(f"\n{'='*60}")
    print(f"PLANET: {planet} ({pd['dignity'].upper()})")
    print(f"{'='*60}")
    print(f"  1. Pre-aspect base:     {r['pre_aspect']:.4f}")
    print(f"  2. Aspect aggregate:    {r['aspect_agg']:+.4f}")
    print(f"     → D1 raw:            {r['d1_raw']:.4f}")
    print(f"  3. Combustion mult:     ×{r['combustion_mult']:.3f}")
    print(f"     → After combustion:  {r['after_combustion']:.4f}")
    print(f"  4. D9 modifier:         ×{r['d9_mult']:.3f}")
    print(f"     → Final strength:    {r['final']:.4f}")
    print(f"  5. Normalized:          {r['normalized']:.1f}")

# Show aspect contributions
print(f"\n{'='*80}")
print("ASPECT CONTRIBUTIONS (who aspects whom)")
print(f"{'='*80}")

for target in ["Sun", "Saturn"]:
    print(f"\nIncoming aspects to {target}:")
    for source in PLANETS:
        if source == target:
            continue
        # Check if source aspects target
        lon_s = TEST_CHART["D1"][source]["longitude"]
        lon_t = TEST_CHART["D1"][target]["longitude"]
        sign_s = TEST_CHART["D1"][source]["sign"]
        
        for asp_offset in SPECIAL_ASPECTS.get(source, [7]):
            target_sign = (sign_s + asp_offset - 1) % 12
            if TEST_CHART["D1"][target]["sign"] == target_sign:
                exact_angle = asp_offset * 30.0
                actual_sep = _angular_distance(lon_s, lon_t)
                orb = ASPECT_ORBS[source]
                asp_strength = max(0.0, 1.0 - abs(actual_sep - exact_angle) / orb)
                if asp_strength > 0:
                    contribution = asp_strength * pre_aspect[source] * 0.15
                    print(f"  {source} → {target}: strength={asp_strength:.2f}, contrib={contribution:+.4f}")

# Full ranking
print(f"\n{'='*80}")
print("FINAL RANKING")
print(f"{'='*80}")
sorted_results = sorted(results, key=lambda x: x['normalized'], reverse=True)
print(f"\n{'Rank':<6} {'Planet':<10} {'PreAsp':<8} {'Aspects':<8} {'Combust':<8} {'Final':<8} {'Score':<6}")
print("-" * 70)
for i, r in enumerate(sorted_results, 1):
    print(f"{i:<6} {r['planet']:<10} {r['pre_aspect']:<8.3f} {r['aspect_agg']:>+7.3f} {r['combustion_mult']:<8.3f} {r['final']:<8.3f} {r['normalized']:<6.1f}")

print(f"\n{'='*80}")
print("KEY FINDING")
print(f"{'='*80}")

sun = next(r for r in results if r["planet"] == "Sun")
saturn = next(r for r in results if r["planet"] == "Saturn")

print(f"""
Your reported: Sun 69, Saturn 67
My calculation: Sun {sun['normalized']:.1f}, Saturn {saturn['normalized']:.1f}

The difference: ASPECT AGGREGATES

Sun receives aspects that boost its score from ~30 to ~69.
Saturn may be receiving negative aspects or the aspect calculation
in the actual engine differs from my manual trace.

CRITICAL ISSUE: Aspects add 0.15 × aspector's pre_aspect strength.
A strong planet (like Saturn at 1.95) casting an aspect adds:
  0.15 × 1.95 = 0.29 to the target

This can completely override dignity differences!
""")
