"""
ARCHIVED: Planetary Force Engine V1 (Multiplicative Formula)
Archived: 2026-03-08
Reason: Superseded by V2 additive formula. Kept for reference only.

This file contains the original V1 implementation and its supporting tables.
Do not use in production. Use prism_engine.py compute_planetary_forces_v2() instead.
"""

# ─── V1 SUPPORTING TABLES ───

# Dignity multipliers (continuous) - V1 multiplicative formula
DIGNITY_MULTIPLIERS_V1 = {
    "exalted": 1.40, "moolatrikona": 1.30, "own": 1.25,
    "friendly": 1.10, "neutral": 1.00, "enemy": 0.85, "debilitated": 0.65
}

# House weight multipliers - V1 multiplicative formula
HOUSE_WEIGHTS_V1 = {}
for h in range(1, 13):
    w = 1.0
    categories = []
    if h in [1, 4, 7, 10]:
        categories.append(1.25)  # Kendra
    if h in [1, 5, 9]:
        categories.append(1.20)  # Trikona
    if h in [3, 6, 10, 11]:
        categories.append(1.10)  # Upachaya
    if h in [6, 8, 12]:
        categories.append(0.85)  # Dusthana
    HOUSE_WEIGHTS_V1[h] = max(categories) if categories else 1.0

# D9 dignity multipliers - V1 multiplicative formula
D9_DIGNITY_MULTIPLIERS_V1 = {
    "exalted": 1.15, "own": 1.10, "friendly": 1.05,
    "neutral": 1.00, "enemy": 0.95, "debilitated": 0.85
}

# Normalization bounds - empirically derived from v1.1 analysis
MIN_THEORETICAL_V1 = 0.45
MAX_THEORETICAL_V1 = 2.0


# ─── V1 IMPLEMENTATION ───

def compute_planetary_forces_v1(chart, PLANETS, SIGN_RULERS, OWN_SIGNS, TRINE_HOUSES,
                                 KENDRA_HOUSES, DUSTHANA_HOUSES, MARAKA_HOUSES,
                                 SPECIAL_ASPECTS, ASPECT_ORBS, COMBUSTION_ORBS,
                                 _angular_distance, CHART_MATH_VERSION):
    """
    V1: Original multiplicative formula (ARCHIVED - DO NOT USE)
    
    Formula: (house_weight * dignity_mult + func_weight) * aspect_contributions * d9_mult
    
    This formula multiplies multiple factors together, which can lead to:
    - Compression of values into middle range
    - Unpredictable interactions between factors
    - Harder to reason about individual contributions
    """
    d1 = chart["D1"]
    d9 = chart["D9"]
    lagna_sign = chart["lagna_sign"]

    # Step 1: Compute pre-aspect strengths
    pre_aspect = {}
    for planet in PLANETS:
        pd = d1[planet]
        house_weight = HOUSE_WEIGHTS_V1.get(pd["house"], 1.0)
        dignity_mult = DIGNITY_MULTIPLIERS_V1.get(pd["dignity"], 1.0)

        # Functional rulership weight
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

        pre_asp = (house_weight * dignity_mult) + func_weight
        pre_aspect[planet] = pre_asp

    # Step 2: Compute aspect aggregate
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

    # Step 3: D1 raw strength + combustion
    forces = {}
    sun_lon = d1["Sun"]["longitude"]
    for planet in PLANETS:
        d1_raw = pre_aspect[planet] + aspect_aggregates[planet]

        # Combustion
        if planet in COMBUSTION_ORBS:
            dist = _angular_distance(d1[planet]["longitude"], sun_lon)
            max_orb = COMBUSTION_ORBS[planet]
            if dist <= max_orb:
                ratio = 1.0 - (dist / max_orb)
                comb_mult = 1.0 - (0.5 * ratio)
                d1_raw *= comb_mult

        # D9 modifier
        d9_dignity = d9[planet]["dignity"]
        d9_mult = D9_DIGNITY_MULTIPLIERS_V1.get(d9_dignity, 1.0)
        final_strength = d1_raw * d9_mult

        # Normalize to 0-100
        normalized = 100.0 * (final_strength - MIN_THEORETICAL_V1) / (MAX_THEORETICAL_V1 - MIN_THEORETICAL_V1)
        normalized = max(0.0, min(100.0, normalized))
        forces[planet] = round(normalized, 2)

    return {
        "forces": forces,
        "chart_math_version": CHART_MATH_VERSION
    }
