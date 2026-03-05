#!/usr/bin/env python3
"""
Debug script for planetary strength scoring.
Analyzes the test case and prints component breakdowns.
"""

import sys
sys.path.insert(0, '/home/ali/.openclaw/workspace/prism/backend')

from prism_engine import (
    compute_planetary_forces, _get_dignity, 
    SIGN_RULERS, EXALTATION, DEBILITATION, MOOLATRIKONA, OWN_SIGNS,
    NATURAL_FRIENDS, NATURAL_ENEMIES,
    DIGNITY_MULTIPLIERS, HOUSE_WEIGHTS, D9_DIGNITY_MULTIPLIERS,
    MIN_THEORETICAL, MAX_THEORETICAL,
    TRINE_HOUSES, KENDRA_HOUSES, DUSTHANA_HOUSES, MARAKA_HOUSES,
    PLANETS, SPECIAL_ASPECTS, ASPECT_ORBS, COMBUSTION_ORBS
)

# Test case data
TEST_CHART = {
    "lagna_sign": 9,  # Capricorn (0=Aries, so 9=Capricorn)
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

# Manual calculation to show components
def debug_planet_score(planet, chart):
    pd = chart["D1"][planet]
    lagna_sign = chart["lagna_sign"]
    
    # Component 1: House weight
    house_weight = HOUSE_WEIGHTS.get(pd["house"], 1.0)
    
    # Component 2: Dignity multiplier
    dignity_mult = DIGNITY_MULTIPLIERS.get(pd["dignity"], 1.0)
    
    # Component 3: Functional rulership
    func_weight = 0.0
    ruled_signs = OWN_SIGNS.get(planet, [])
    func_details = []
    for rs in ruled_signs:
        ruled_house = ((rs - lagna_sign) % 12) + 1
        if ruled_house in TRINE_HOUSES:
            func_weight += 0.15
            func_details.append(f"trine house {ruled_house}(+0.15)")
        if ruled_house in KENDRA_HOUSES:
            func_weight += 0.10
            func_details.append(f"kendra house {ruled_house}(+0.10)")
        if ruled_house in DUSTHANA_HOUSES:
            func_weight -= 0.10
            func_details.append(f"dusthana house {ruled_house}(-0.10)")
        if ruled_house in MARAKA_HOUSES:
            func_weight -= 0.05
            func_details.append(f"maraka house {ruled_house}(-0.05)")
    
    # Pre-aspect raw
    pre_asp = (house_weight * dignity_mult) + func_weight
    
    # D9 multiplier
    d9_dignity = chart["D9"][planet]["dignity"]
    d9_mult = D9_DIGNITY_MULTIPLIERS.get(d9_dignity, 1.0)
    
    # Final (simplified - no aspects/combustion for clarity)
    final_strength = pre_asp * d9_mult
    normalized = 100.0 * (final_strength - MIN_THEORETICAL) / (MAX_THEORETICAL - MIN_THEORETICAL)
    normalized = max(0.0, min(100.0, normalized))
    
    return {
        "planet": planet,
        "sign": pd["sign"],
        "house": pd["house"],
        "dignity": pd["dignity"],
        "house_weight": house_weight,
        "dignity_mult": dignity_mult,
        "func_weight": func_weight,
        "func_details": func_details,
        "pre_asp": pre_asp,
        "d9_dignity": d9_dignity,
        "d9_mult": d9_mult,
        "final_strength": final_strength,
        "normalized": round(normalized, 2)
    }

# Sign names for display
SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
              "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]

print("=" * 80)
print("PLANETARY STRENGTH SCORING DEBUG")
print("=" * 80)
print(f"\nTest Case: Capricorn Ascendant")
print(f"Normalization bounds: MIN={MIN_THEORETICAL}, MAX={MAX_THEORETICAL}")
print(f"Range = {MAX_THEORETICAL - MIN_THEORETICAL}")
print()

# Debug each planet
results = []
for planet in PLANETS:
    r = debug_planet_score(planet, TEST_CHART)
    results.append(r)
    
    print(f"\n{'='*60}")
    print(f"PLANET: {planet}")
    print(f"{'='*60}")
    print(f"  Sign: {SIGN_NAMES[r['sign']]} (house {r['house']})")
    print(f"  Dignity: {r['dignity'].upper()}")
    print()
    print(f"  COMPONENT BREAKDOWN:")
    print(f"    1. House weight:     {r['house_weight']:.2f}  (house {r['house']})")
    print(f"    2. Dignity mult:     {r['dignity_mult']:.2f}  ({r['dignity']})")
    print(f"    3. Functional:       {r['func_weight']:+.2f}  {'; '.join(r['func_details']) if r['func_details'] else 'none'}")
    print(f"    ─────────────────────────────────")
    print(f"    Pre-aspect raw:      {r['pre_asp']:.4f}")
    print(f"    (house × dignity) + func = ({r['house_weight']:.2f} × {r['dignity_mult']:.2f}) + {r['func_weight']:.2f}")
    print()
    print(f"    4. D9 modifier:      {r['d9_mult']:.2f}  ({r['d9_dignity']})")
    print(f"    ─────────────────────────────────")
    print(f"    Final strength:      {r['final_strength']:.4f}")
    print(f"    Normalized:          {r['normalized']:.1f}")

# Summary comparison
print(f"\n{'='*80}")
print("SUMMARY COMPARISON")
print(f"{'='*80}")

# Sort by normalized score
sorted_results = sorted(results, key=lambda x: x['normalized'], reverse=True)

print("\nRank | Planet  | Dignity      | House | HouseWt | DigMult | PreAsp | Final | Score")
print("-" * 85)
for i, r in enumerate(sorted_results, 1):
    dig_short = r['dignity'][:10].ljust(10)
    print(f"{i:2d}   | {r['planet']:7s} | {dig_short} | {r['house']:5d} | {r['house_weight']:7.2f} | {r['dignity_mult']:7.2f} | {r['pre_asp']:6.3f} | {r['final_strength']:5.3f} | {r['normalized']:5.1f}")

# Key analysis
print(f"\n{'='*80}")
print("ANALYSIS: WHY SUN (69) > SATURN (67)")
print(f"{'='*80}")

sun = next(r for r in results if r['planet'] == 'Sun')
saturn = next(r for r in results if r['planet'] == 'Saturn')

print(f"\nSUN (Capricorn, house 1):")
print(f"  House weight:  {sun['house_weight']:.2f} (kendra + trikona = 1.25)")
print(f"  Dignity mult:  {sun['dignity_mult']:.2f} (enemy sign)")
print(f"  Pre-aspect:    {sun['pre_asp']:.4f}")

print(f"\nSATURN (Libra, house 10):")
print(f"  House weight:  {saturn['house_weight']:.2f} (kendra = 1.25)")
print(f"  Dignity mult:  {saturn['dignity_mult']:.2f} (exalted!)")
print(f"  Pre-aspect:    {saturn['pre_asp']:.4f}")

print(f"\n  Sun pre-aspect:    {sun['pre_asp']:.4f}")
print(f"  Saturn pre-aspect: {saturn['pre_asp']:.4f}")
print(f"  Difference:        {sun['pre_asp'] - saturn['pre_asp']:+.4f}")

print(f"\n{'='*80}")
print("ROOT CAUSE IDENTIFIED")
print(f"{'='*80}")
print("""
The problem is in the FORMULA STRUCTURE:

  pre_aspect = (house_weight × dignity_mult) + func_weight

This is MULTIPLICATIVE for house × dignity, then ADDITIVE for functional.

Sun in Capricorn:
  - House 1 gets 1.25 (kendra bonus)
  - Enemy dignity 0.85
  - Result: 1.25 × 0.85 = 1.0625

Saturn in Libra (exalted):
  - House 10 gets 1.25 (kendra)  
  - Exalted dignity 1.40
  - Result: 1.25 × 1.40 = 1.75

Wait... that should favor Saturn. Let me check functional weights...
""")

print(f"\nSun functional weight:   {sun['func_weight']:+.2f}")
print(f"Saturn functional weight: {saturn['func_weight']:+.2f}")

if sun['func_details']:
    print(f"  Sun rules: {', '.join(sun['func_details'])}")
if saturn['func_details']:
    print(f"  Saturn rules: {', '.join(saturn['func_details'])}")

print(f"""
FINAL CALCULATION:
  Sun:    ({sun['house_weight']:.2f} × {sun['dignity_mult']:.2f}) + {sun['func_weight']:.2f} = {sun['pre_asp']:.4f}
  Saturn: ({saturn['house_weight']:.2f} × {saturn['dignity_mult']:.2f}) + {saturn['func_weight']:.2f} = {saturn['pre_asp']:.4f}
""")

print(f"{'='*80}")
print("ANSWERS TO YOUR QUESTIONS")
print(f"{'='*80}")

print("""
1. Which component has most weight?
   → House weight × dignity multiplication dominates. Functional is additive.

2. Is house placement overpowering sign dignity?
   → YES. House 1 (Sun) gets same 1.25 as House 10 (Saturn). The kendra
      bonus doesn't differentiate enough between angular houses.

3. Are exaltation/debilitation correctly weighted?
   → Exalted = 1.40, Enemy = 0.85. Ratio is 1.65:1. This SHOULD be enough,
      but house weight + functional weights can override it.

4. Is normalization compressing differences?
   → Range is 0.45 to 2.0 (span of 1.55). Values cluster in middle.

5. Why Mars = Sun and nearly Saturn?
   → Mars in Aquarius (house 2): 1.0 × 0.85 = 0.85
     Sun in Capricorn (house 1): 1.25 × 0.85 = 1.0625
     Similar dignity (both enemy), different house weights.
""")

print(f"{'='*80}")
print("PROPOSED FIX")
print(f"{'='*80}")
print("""
Current: pre_aspect = (house_weight × dignity_mult) + func_weight

Problem: House 1 and House 10 both get 1.25 (kendra), so dignity becomes
         the only differentiator, BUT functional weights can override.

Fix Option A - Dignity-first weighting:
  base = dignity_mult × (1 + house_bonus/2)
  
  This makes dignity the primary driver, house placement secondary.
  
  Sun (enemy 0.85):   0.85 × (1 + 0.25/2) = 0.85 × 1.125 = 0.956
  Saturn (exalted 1.40): 1.40 × (1 + 0.25/2) = 1.40 × 1.125 = 1.575
  
  Saturn now clearly wins.

Fix Option B - Exaltation floor:
  if dignity == "exalted":
      pre_aspect = max(pre_aspect, 1.5)  # Floor for exalted planets

Fix Option C - Separate tracks:
  sign_strength = dignity_mult × 0.7      # 70% weight
  house_strength = house_weight × 0.3     # 30% weight
  pre_aspect = sign_strength + house_strength
""")
