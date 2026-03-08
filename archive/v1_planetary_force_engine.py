#!/usr/bin/env python3
"""
ARCHIVED: PRISM Planetary Force Engine V1
Date archived: 2026-03-08
Superseded by: V2 additive formula

This is the original multiplicative formula preserved for reference.
Do not use in production — all profiles now use V2.
"""

def compute_planetary_forces_v1(chart):
    """
    V1: Original multiplicative formula (archived).
    
    Formula:
        strength = (house_weight × dignity_multiplier) + aspects + functional
        normalized = 100 × (strength - 0.45) / (2.0 - 0.45)
    
    Known issues:
        - House placement could override sign dignity
        - Exalted planets in dusthanas could score lower than enemy-sign in kendras
        - Multiplicative formula compressed differences
    """
    d1 = chart["D1"]
    d9 = chart["D9"]
    lagna_sign = chart["lagna_sign"]

    # Step 1: Compute pre-aspect strengths
    pre_aspect = {}
    for planet in PLANETS:
        pd = d1[planet]
        house_weight = HOUSE_WEIGHTS.get(pd["house"], 1.0)
        dignity_mult = DIGNITY_MULTIPLIERS.get(pd["dignity"], 1.0)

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
        d9_mult = D9_DIGNITY_MULTIPLIERS.get(d9_dignity, 1.0)
        final_strength = d1_raw * d9_mult

        # Normalize to 0-100
        normalized = 100.0 * (final_strength - MIN_THEORETICAL) / (MAX_THEORETICAL - MIN_THEORETICAL)
        normalized = max(0.0, min(100.0, normalized))
        forces[planet] = round(normalized, 2)

    return {
        "forces": forces,
        "chart_math_version": "1.1.0-v1-archived"
    }
