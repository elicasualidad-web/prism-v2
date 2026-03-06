"""
PRISM Deterministic Computation Engine v1
Implements: Math Spec v1, Engine Spec v1

Layers:
1. Chart Computation (pyswisseph - Sidereal/Lahiri/Whole Sign)
2. Planetary Force Engine (D1 + D9 → normalized 0-100)
3. Pillar Computation (Intimacy/Friendship/Collaboration)
4. Compatibility Index Engine (6 indices)
5. Match Type Classification (13 canon types)
6. Group Coherence (Collab Circles)
"""

import math
import swisseph as swe
from datetime import datetime
import pytz

# ─── VERSION LOCK ───
CHART_MATH_VERSION = "1.1.0"
PILLAR_MATH_VERSION = "1.0.0"
COMPATIBILITY_MATH_VERSION = "2.0.0"
CLASSIFICATION_VERSION = "1.1.0"
GROUP_MATH_VERSION = "1.0.0"

# ─── 1. ASTRONOMICAL FRAMEWORK ───
# Sidereal Zodiac, Lahiri Ayanamsa, Whole Sign Houses
PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
PLANET_SWE_IDS = {
    "Sun": swe.SUN, "Moon": swe.MOON, "Mars": swe.MARS,
    "Mercury": swe.MERCURY, "Jupiter": swe.JUPITER, "Venus": swe.VENUS,
    "Saturn": swe.SATURN, "Rahu": swe.MEAN_NODE
}

# Aspect orbs per planet
ASPECT_ORBS = {
    "Sun": 15, "Moon": 12, "Mars": 8, "Mercury": 7,
    "Jupiter": 9, "Venus": 7, "Saturn": 9, "Rahu": 5, "Ketu": 5
}

# Special aspects (sign-based offsets from planet's sign)
SPECIAL_ASPECTS = {
    "Sun": [7], "Moon": [7], "Mercury": [7], "Venus": [7],
    "Mars": [4, 7, 8], "Jupiter": [5, 7, 9], "Saturn": [3, 7, 10],
    "Rahu": [7], "Ketu": [7]
}

# ─── DIGNITY TABLES ───
# Standard Jyotish dignity: sign → {planet: dignity_type}
SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
              "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]

# Sign rulers
SIGN_RULERS = {
    0: "Mars", 1: "Venus", 2: "Mercury", 3: "Moon",
    4: "Sun", 5: "Mercury", 6: "Venus", 7: "Mars",
    8: "Jupiter", 9: "Saturn", 10: "Saturn", 11: "Jupiter"
}

# Exaltation signs
EXALTATION = {"Sun": 0, "Moon": 1, "Mars": 9, "Mercury": 5,
              "Jupiter": 3, "Venus": 11, "Saturn": 6, "Rahu": 1, "Ketu": 7}

# Debilitation signs
DEBILITATION = {"Sun": 6, "Moon": 7, "Mars": 3, "Mercury": 11,
                "Jupiter": 9, "Venus": 5, "Saturn": 0, "Rahu": 7, "Ketu": 1}

# Moolatrikona signs
MOOLATRIKONA = {"Sun": 4, "Moon": 1, "Mars": 0, "Mercury": 5,
                "Jupiter": 8, "Venus": 6, "Saturn": 10, "Rahu": None, "Ketu": None}

# Own signs
OWN_SIGNS = {
    "Sun": [4], "Moon": [3], "Mars": [0, 7], "Mercury": [2, 5],
    "Jupiter": [8, 11], "Venus": [1, 6], "Saturn": [9, 10],
    "Rahu": [10], "Ketu": [7]
}

# Natural friendship table (simplified Jyotish)
NATURAL_FRIENDS = {
    "Sun": ["Moon", "Mars", "Jupiter"],
    "Moon": ["Sun", "Mercury"],
    "Mars": ["Sun", "Moon", "Jupiter"],
    "Mercury": ["Sun", "Venus"],
    "Jupiter": ["Sun", "Moon", "Mars"],
    "Venus": ["Mercury", "Saturn"],
    "Saturn": ["Mercury", "Venus"],
    "Rahu": ["Mercury", "Venus", "Saturn"],
    "Ketu": ["Mars", "Jupiter"]
}
NATURAL_ENEMIES = {
    "Sun": ["Venus", "Saturn"],
    "Moon": [],
    "Mars": ["Mercury"],
    "Mercury": ["Moon"],
    "Jupiter": ["Mercury", "Venus"],
    "Venus": ["Sun", "Moon"],
    "Saturn": ["Sun", "Moon", "Mars"],
    "Rahu": ["Sun", "Moon"],
    "Ketu": ["Moon"]
}

# Dignity multipliers (continuous)
DIGNITY_MULTIPLIERS = {
    "exalted": 1.40, "moolatrikona": 1.30, "own": 1.25,
    "friendly": 1.10, "neutral": 1.00, "enemy": 0.85, "debilitated": 0.65
}

# House weight multipliers
HOUSE_WEIGHTS = {}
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
    HOUSE_WEIGHTS[h] = max(categories) if categories else 1.0

# Combustion orbs
COMBUSTION_ORBS = {"Mercury": 14, "Venus": 10, "Mars": 8, "Jupiter": 11, "Saturn": 10}

# D9 dignity multipliers
D9_DIGNITY_MULTIPLIERS = {
    "exalted": 1.15, "own": 1.10, "friendly": 1.05,
    "neutral": 1.00, "enemy": 0.95, "debilitated": 0.85
}

# Normalization bounds — empirically derived from v1.1 analysis of 504 planet values
# across 56 users. Previous v1.0 bounds (0.0, 4.5) compressed all values into 14-38%
# of the 0-100 range. These bounds spread 96% of observed values across the full scale.
MAX_THEORETICAL = 2.0
MIN_THEORETICAL = 0.45

# ─── BEHAVIORAL FORCE MAPPING (Spec 1.0.0) ───
BEHAVIORAL_FORCE_MATH_VERSION = "1.0.0"

# ─── BEHAVIORAL RATIO MECHANICS (Spec 1.0.0) ───
BEHAVIORAL_RATIO_MATH_VERSION = "1.0.0"

# Planet to behavioral force mapping
BEHAVIORAL_FORCE_MAP = {
    "Sun": "identity",
    "Moon": "emotional_responsiveness",
    "Mars": "drive",
    "Mercury": "cognition",
    "Jupiter": "expansion",
    "Venus": "bonding",
    "Saturn": "structure",
    "Rahu": "amplification",
    "Ketu": "detachment"
}


def compute_behavioral_forces_v1(planetary_forces):
    """
    Convert planetary forces to behavioral forces (Spec 1.0.0).
    Direct 1:1 pass-through mapping.
    """
    return {
        "identity": planetary_forces.get("Sun", 50.0),
        "emotional_responsiveness": planetary_forces.get("Moon", 50.0),
        "drive": planetary_forces.get("Mars", 50.0),
        "cognition": planetary_forces.get("Mercury", 50.0),
        "expansion": planetary_forces.get("Jupiter", 50.0),
        "bonding": planetary_forces.get("Venus", 50.0),
        "structure": planetary_forces.get("Saturn", 50.0),
        "amplification": planetary_forces.get("Rahu", 50.0),
        "detachment": planetary_forces.get("Ketu", 50.0)
    }


def compute_behavioral_ratios_v1(behavioral_forces):
    """
    Compute behavioral force ratios (Spec 1.0.0).
    Derived metrics from behavioral forces.
    """
    # Extract variables exactly as defined in spec
    drive = behavioral_forces["drive"]
    structure = behavioral_forces["structure"]
    bonding = behavioral_forces["bonding"]
    identity = behavioral_forces["identity"]
    expansion = behavioral_forces["expansion"]
    cognition = behavioral_forces["cognition"]

    # Compute ratios with zero-safety rule
    return {
        "drive_vs_structure": drive / structure if structure > 0 else 0.0,
        "drive_vs_bonding": drive / bonding if bonding > 0 else 0.0,
        "bonding_vs_identity": bonding / identity if identity > 0 else 0.0,
        "structure_vs_expansion": structure / expansion if expansion > 0 else 0.0,
        "cognition_vs_drive": cognition / drive if drive > 0 else 0.0
    }


# Functional rulership weights
TRINE_HOUSES = [1, 5, 9]
KENDRA_HOUSES = [1, 4, 7, 10]
DUSTHANA_HOUSES = [6, 8, 12]
MARAKA_HOUSES = [2, 7]


def _get_sign(longitude):
    """Get sign index (0-11) from sidereal longitude."""
    return int(longitude / 30.0) % 12


def _get_degree_in_sign(longitude):
    """Get degree within sign (0-30)."""
    return longitude % 30.0


def _get_navamsa_sign(longitude):
    """Compute D9 (Navamsa) sign from sidereal longitude."""
    sign = _get_sign(longitude)
    degree = _get_degree_in_sign(longitude)
    navamsa_pada = int(degree / 3.333333333)
    if navamsa_pada > 8:
        navamsa_pada = 8
    # Starting navamsa sign depends on element of the rasi sign
    element = sign % 4  # 0=fire, 1=earth, 2=air, 3=water
    start_signs = [0, 9, 6, 3]  # Aries, Cap, Libra, Cancer
    navamsa_sign = (start_signs[element] + navamsa_pada) % 12
    return navamsa_sign


def _angular_distance(lon1, lon2):
    """Shortest angular distance between two longitudes."""
    d = abs(lon1 - lon2) % 360
    return min(d, 360 - d)


def _get_dignity(planet, sign):
    """Determine dignity type for a planet in a sign."""
    if EXALTATION.get(planet) == sign:
        return "exalted"
    if DEBILITATION.get(planet) == sign:
        return "debilitated"
    if MOOLATRIKONA.get(planet) == sign:
        return "moolatrikona"
    if sign in OWN_SIGNS.get(planet, []):
        return "own"
    sign_ruler = SIGN_RULERS[sign]
    if sign_ruler in NATURAL_FRIENDS.get(planet, []):
        return "friendly"
    if sign_ruler in NATURAL_ENEMIES.get(planet, []):
        return "enemy"
    return "neutral"


# ─── CHART COMPUTATION LAYER ───

def compute_chart(birth_date, birth_time, timezone_str, latitude, longitude):
    """
    Compute D1 and D9 charts from birth data using Swiss Ephemeris.
    Returns ChartObject with planet positions.
    """
    swe.set_sid_mode(swe.SIDM_LAHIRI)

    # Parse birth datetime
    tz = pytz.timezone(timezone_str)
    dt_str = f"{birth_date} {birth_time}"
    dt_local = tz.localize(datetime.strptime(dt_str, "%Y-%m-%d %H:%M"))
    dt_utc = dt_local.astimezone(pytz.utc)

    # Julian day
    jd = swe.julday(dt_utc.year, dt_utc.month, dt_utc.day,
                     dt_utc.hour + dt_utc.minute / 60.0 + dt_utc.second / 3600.0)

    # Calculate Ascendant (Lagna)
    cusps, ascmc = swe.houses_ex(jd, latitude, longitude, b'W', swe.FLG_SIDEREAL)
    asc_longitude = ascmc[0]
    lagna_sign = _get_sign(asc_longitude)

    # Calculate planetary positions
    d1_planets = {}
    planet_longitudes = {}

    for planet_name, swe_id in PLANET_SWE_IDS.items():
        flags = swe.FLG_SIDEREAL | swe.FLG_SPEED
        pos, ret = swe.calc_ut(jd, swe_id, flags)
        sid_longitude = pos[0]
        if sid_longitude < 0:
            sid_longitude += 360.0

        sign = _get_sign(sid_longitude)
        degree = _get_degree_in_sign(sid_longitude)
        house = ((sign - lagna_sign) % 12) + 1
        is_retrograde = pos[3] < 0 if planet_name not in ["Sun", "Moon", "Rahu", "Ketu"] else False

        d1_planets[planet_name] = {
            "sign": sign,
            "house": house,
            "degree": round(degree, 6),
            "longitude": round(sid_longitude, 6),
            "retrograde": is_retrograde,
            "dignity": _get_dignity(planet_name, sign)
        }
        planet_longitudes[planet_name] = sid_longitude

    # Ketu is always 180 degrees from Rahu
    rahu_lon = planet_longitudes["Rahu"]
    ketu_lon = (rahu_lon + 180.0) % 360.0
    ketu_sign = _get_sign(ketu_lon)
    ketu_degree = _get_degree_in_sign(ketu_lon)
    ketu_house = ((ketu_sign - lagna_sign) % 12) + 1
    d1_planets["Ketu"] = {
        "sign": ketu_sign,
        "house": ketu_house,
        "degree": round(ketu_degree, 6),
        "longitude": round(ketu_lon, 6),
        "retrograde": True,
        "dignity": _get_dignity("Ketu", ketu_sign)
    }
    planet_longitudes["Ketu"] = ketu_lon

    # D9 (Navamsa) chart
    d9_planets = {}
    for planet_name in PLANETS:
        lon = planet_longitudes[planet_name]
        nav_sign = _get_navamsa_sign(lon)
        nav_house = ((nav_sign - _get_navamsa_sign(asc_longitude)) % 12) + 1
        d9_planets[planet_name] = {
            "sign": nav_sign,
            "house": nav_house,
            "dignity": _get_dignity(planet_name, nav_sign)
        }

    return {
        "D1": d1_planets,
        "D9": d9_planets,
        "lagna_sign": lagna_sign,
        "metadata": {
            "ayanamsa": "Lahiri",
            "house_system": "Whole Sign",
            "chart_math_version": CHART_MATH_VERSION
        }
    }


# ─── PLANETARY FORCE ENGINE ───

# ─── PLANETARY FORCE ENGINE VERSION CONSTANTS ───
PLANET_FORCE_MATH_VERSION = "1.0.0"

# ─── V2 SPECIFICATION TABLES ───
# Dignity Score Table (from spec)
DIGNITY_SCORES_V2 = {
    "exalted": 100,
    "moolatrikona": 90,
    "own": 85,
    "friendly": 70,
    "neutral": 55,
    "enemy": 40,
    "debilitated": 20
}

# House Strength Table (from spec)
HOUSE_SCORES_V2 = {
    1: 90, 4: 90, 7: 90, 10: 90,   # Kendra
    5: 80, 9: 80,                  # Trikona
    2: 70, 11: 70,                 # Upachaya
    3: 60, 6: 60,                  # Growth/challenge
    8: 40, 12: 40                  # Dusthana
}

# Benefic planets (for aspect scoring)
BENEFIC_PLANETS = ["Jupiter", "Venus", "Mercury", "Moon"]
MALEFIC_PLANETS = ["Saturn", "Mars", "Rahu", "Ketu", "Sun"]


def compute_planetary_forces_v1(chart):
    """
    V1: Original multiplicative formula (preserved for compatibility).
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
        "chart_math_version": CHART_MATH_VERSION
    }


def compute_planetary_forces_v2(chart):
    """
    V2: Additive planetary strength formula with angular proximity.

    planet_strength =
        0.35 * house_score
        + 0.30 * aspect_score
        + 0.20 * dignity_score
        + 0.10 * role_score
        + 0.05 * angular_proximity_score

    All multiplicative formulas are prohibited.
    Each planet scored independently.
    """
    d1 = chart["D1"]
    lagna_sign = chart["lagna_sign"]

    # Pre-compute lagna lord and trikona lords for role scoring
    lagna_sign_ruler = SIGN_RULERS[lagna_sign]
    trikona_signs = [(lagna_sign + 4) % 12, (lagna_sign + 8) % 12]  # 5th and 9th from lagna
    trikona_lords = [SIGN_RULERS[s] for s in trikona_signs]

    # Get ASC and MC longitudes from chart data
    # ASC is the ascendant longitude, MC is the midheaven
    asc_longitude = None
    mc_longitude = None
    for planet_name, pdata in d1.items():
        if planet_name == "Sun":  # Use any planet to get chart reference
            # Get ASC from chart computation - stored in chart metadata
            pass

    # Calculate ASC and MC from the chart
    # ASC is at lagna_sign * 30 degrees (start of lagna sign for whole sign)
    # For more precision, we'd need the exact degree, but for whole sign houses:
    asc_longitude = lagna_sign * 30.0

    # MC is approximately 90 degrees before ASC (simplified for whole sign)
    # In whole sign houses, MC can be in any house, but we'll approximate
    mc_longitude = (asc_longitude - 90.0) % 360.0

    # Derive DSC and IC
    dsc_longitude = (asc_longitude + 180.0) % 360.0
    ic_longitude = (mc_longitude + 180.0) % 360.0

    forces = {}

    for planet in PLANETS:
        pd = d1[planet]

        # 1. DIGNITY SCORE (20% weight in new formula)
        dignity = pd["dignity"]
        dignity_score = DIGNITY_SCORES_V2.get(dignity, 55)

        # 2. HOUSE SCORE (35% weight in new formula)
        house = pd["house"]
        house_score = HOUSE_SCORES_V2.get(house, 60)

        # 3. ASPECT SCORE (30% weight in new formula)
        # Count benefic and malefic aspects to this planet
        aspect_modifier = 0
        for planet_j in PLANETS:
            if planet_j == planet:
                continue
            lon_j = d1[planet_j]["longitude"]
            lon_i = pd["longitude"]
            sign_j = d1[planet_j]["sign"]

            for asp_offset in SPECIAL_ASPECTS.get(planet_j, [7]):
                target_sign = (sign_j + asp_offset - 1) % 12
                if pd["sign"] == target_sign:
                    exact_angle = asp_offset * 30.0
                    actual_sep = _angular_distance(lon_j, lon_i)
                    orb = ASPECT_ORBS[planet_j]
                    asp_strength = max(0.0, 1.0 - abs(actual_sep - exact_angle) / orb)
                    if asp_strength > 0:
                        if planet_j in BENEFIC_PLANETS:
                            aspect_modifier += 10 * asp_strength
                        elif planet_j in MALEFIC_PLANETS:
                            aspect_modifier -= 10 * asp_strength

        # Clamp aspect score to reasonable range
        aspect_score = 50 + max(-50, min(50, aspect_modifier))

        # 4. ROLE SCORE (10% weight in new formula)
        role_score = 50  # Base role score

        # Lagna lord bonus
        if planet == lagna_sign_ruler:
            role_score += 15

        # Trikona lord bonus
        if planet in trikona_lords:
            role_score += 10

        # Yoga karaka check (planet ruling both kendra and trikona)
        ruled_signs = OWN_SIGNS.get(planet, [])
        has_kendra = any(((rs - lagna_sign) % 12) + 1 in KENDRA_HOUSES for rs in ruled_signs)
        has_trikona = any(((rs - lagna_sign) % 12) + 1 in TRINE_HOUSES for rs in ruled_signs)
        if has_kendra and has_trikona:
            role_score += 10

        role_score = min(100, role_score)

        # 5. ANGULAR PROXIMITY SCORE (5% weight in new formula)
        # Get planet longitude
        p = pd["longitude"]

        # Normalize all longitudes to 0-360 range
        p_norm = p % 360.0
        asc_norm = asc_longitude % 360.0
        mc_norm = mc_longitude % 360.0
        dsc_norm = dsc_longitude % 360.0
        ic_norm = ic_longitude % 360.0

        # Calculate circular distances to each angle
        def circular_distance(a, b):
            diff = abs(a - b) % 360.0
            return min(diff, 360.0 - diff)

        distance_asc = circular_distance(p_norm, asc_norm)
        distance_mc = circular_distance(p_norm, mc_norm)
        distance_dsc = circular_distance(p_norm, dsc_norm)
        distance_ic = circular_distance(p_norm, ic_norm)

        # Find minimum distance
        distance = min(distance_asc, distance_mc, distance_dsc, distance_ic)

        # Assign angular proximity score based on distance
        angular_proximity_score = 0
        if distance <= 8:
            angular_proximity_score = 100
        elif distance <= 15:
            angular_proximity_score = 60
        elif distance <= 25:
            angular_proximity_score = 30
        else:
            angular_proximity_score = 0

        # FINAL CALCULATION with new weights
        planet_strength = (
            0.35 * house_score +
            0.30 * aspect_score +
            0.20 * dignity_score +
            0.10 * role_score +
            0.05 * angular_proximity_score
        )

        # Safety clamp
        planet_strength = max(0, min(100, planet_strength))
        forces[planet] = round(planet_strength, 2)

    return {
        "forces": forces,
        "chart_math_version": PLANET_FORCE_MATH_VERSION
    }


def compute_planetary_forces(chart, version="v2"):
    """
    Compute planetary forces. Default is v2 (Spec 1.0.0).
    Use version="v1" for backward compatibility.
    """
    if version == "v1":
        return compute_planetary_forces_v1(chart)
    return compute_planetary_forces_v2(chart)


# ─── PILLAR COMPUTATION ───

def compute_pillars(forces):
    """
    Compute behavioral pillar indices from planetary forces.
    Implements Math Spec Section 7.
    """
    pf = forces["forces"]

    intimacy = (0.30 * pf["Venus"] + 0.25 * pf["Moon"] + 0.20 * pf["Mars"] +
                0.15 * pf["Jupiter"] + 0.10 * pf["Rahu"])

    friendship = (0.30 * pf["Mercury"] + 0.25 * pf["Moon"] + 0.20 * pf["Jupiter"] +
                  0.15 * pf["Venus"] + 0.10 * pf["Saturn"])

    collaboration = (0.30 * pf["Sun"] + 0.25 * pf["Saturn"] + 0.20 * pf["Mercury"] +
                     0.15 * pf["Mars"] + 0.10 * pf["Jupiter"])

    return {
        "intimacy_index": round(intimacy, 2),
        "friendship_index": round(friendship, 2),
        "collaboration_index": round(collaboration, 2),
        "pillar_math_version": PILLAR_MATH_VERSION
    }


# ─── STRUCTURAL SIGNATURE ───
# Per-user layer: element distribution, modality distribution, axis tension, internal tension

SIGN_ELEMENTS = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]  # Ari=fire(0), Tau=earth(1), Gem=air(2), Can=water(3), ...
SIGN_MODALITIES = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]  # Ari=cardinal(0), Tau=fixed(1), Gem=mutable(2), ...

def compute_structural_signature(chart, forces):
    """Compute the structural signature for a user based on chart + forces."""
    pf = forces["forces"]
    d1 = chart["D1"]

    # Element vector — how much force sits in each element
    element_vec = [0.0, 0.0, 0.0, 0.0]  # fire, earth, air, water
    for planet in PLANETS:
        if planet in d1:
            sign = d1[planet]["sign"]
            elem = SIGN_ELEMENTS[sign]
            element_vec[elem] += pf[planet]

    # Normalize to percentages
    total = sum(element_vec) or 1
    element_vec = [round(v / total * 100, 1) for v in element_vec]

    # Modality vector — cardinal/fixed/mutable distribution
    modality_vec = [0.0, 0.0, 0.0]  # cardinal, fixed, mutable
    for planet in PLANETS:
        if planet in d1:
            sign = d1[planet]["sign"]
            mod = SIGN_MODALITIES[sign]
            modality_vec[mod] += pf[planet]
    total_m = sum(modality_vec) or 1
    modality_vec = [round(v / total_m * 100, 1) for v in modality_vec]

    # Axis delta — House 10 (public/career) vs House 4 (private/home) tension
    # Approximated by Sun (public expression) vs Moon (private emotional world)
    axis_delta = round(abs(pf["Sun"] - pf["Moon"]), 1)

    # Internal tension — Mars (drive/aggression) vs Saturn (restraint/structure)
    internal_tension = round(abs(pf["Mars"] - pf["Saturn"]), 1)

    # Dominant element
    elem_names = ["fire", "earth", "air", "water"]
    dominant_element = elem_names[element_vec.index(max(element_vec))]

    # Dominant modality
    mod_names = ["cardinal", "fixed", "mutable"]
    dominant_modality = mod_names[modality_vec.index(max(modality_vec))]

    return {
        "element_vector": element_vec,  # [fire%, earth%, air%, water%]
        "modality_vector": modality_vec,  # [cardinal%, fixed%, mutable%]
        "axis_delta": axis_delta,
        "internal_tension": internal_tension,
        "dominant_element": dominant_element,
        "dominant_modality": dominant_modality,
    }

def compute_element_alignment(sig_a, sig_b):
    """How aligned are two people's elemental distributions? 0-100."""
    ev_a = sig_a["element_vector"]
    ev_b = sig_b["element_vector"]
    # Cosine-like similarity: sum of min proportions
    overlap = sum(min(a, b) for a, b in zip(ev_a, ev_b))
    return round(min(overlap, 100.0), 1)

def compute_modality_alignment(sig_a, sig_b):
    """How aligned are two people's modality distributions? 0-100."""
    mv_a = sig_a["modality_vector"]
    mv_b = sig_b["modality_vector"]
    overlap = sum(min(a, b) for a, b in zip(mv_a, mv_b))
    return round(min(overlap, 100.0), 1)

def compute_axis_similarity(sig_a, sig_b):
    """How similar are the internal axis tensions? 0-100."""
    delta_diff = abs(sig_a["axis_delta"] - sig_b["axis_delta"])
    tension_diff = abs(sig_a["internal_tension"] - sig_b["internal_tension"])
    return round(max(0, 100 - delta_diff - tension_diff), 1)


# ─── COMPATIBILITY INDEX ENGINE ───

def compute_compatibility(forces_a, forces_b, sig_a=None, sig_b=None):
    """
    Compute 6 compatibility indices between two users.
    v1.1: Improved formulas for full-range output.
    """
    pf_a = forces_a["forces"]
    pf_b = forces_b["forces"]

    vals_a = [pf_a[p] for p in PLANETS]
    vals_b = [pf_b[p] for p in PLANETS]

    # Structural Similarity — Pearson correlation (better spread than cosine for positive vectors)
    mean_a = sum(vals_a) / 9.0
    mean_b = sum(vals_b) / 9.0
    dev_a = [v - mean_a for v in vals_a]
    dev_b = [v - mean_b for v in vals_b]
    cov = sum(da * db for da, db in zip(dev_a, dev_b))
    std_a = math.sqrt(sum(d * d for d in dev_a))
    std_b = math.sqrt(sum(d * d for d in dev_b))
    if std_a == 0 or std_b == 0:
        pearson = 0.0
    else:
        pearson = cov / (std_a * std_b)
    # Map correlation [-1, 1] to [0, 100]
    structural_similarity = (pearson + 1.0) * 50.0

    # Attraction Index — scaled so median ~50, not ~80
    # Use max(0, 100 - 2*diff) so a difference of 50 = 0, difference of 0 = 100
    cross_1 = max(0.0, 100.0 - 2.0 * abs(pf_a["Venus"] - pf_b["Mars"]))
    cross_2 = max(0.0, 100.0 - 2.0 * abs(pf_b["Venus"] - pf_a["Mars"]))
    moon_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Moon"] - pf_b["Moon"]))
    attraction = 0.35 * cross_1 + 0.35 * cross_2 + 0.30 * moon_align

    # Friction Index — amplified by 2.5x for real spread
    friction_components = [
        0.20 * abs(pf_a["Mars"] - pf_b["Mars"]),
        0.15 * abs(pf_a["Saturn"] - pf_b["Saturn"]),
        0.15 * abs(pf_a["Rahu"] - pf_b["Rahu"]),
        0.10 * abs(pf_a["Sun"] - pf_b["Sun"]),
        0.10 * abs(pf_a["Venus"] - pf_b["Venus"]),
        0.10 * abs(pf_a["Moon"] - pf_b["Moon"]),
        0.08 * abs(pf_a["Mercury"] - pf_b["Mercury"]),
        0.06 * abs(pf_a["Jupiter"] - pf_b["Jupiter"]),
        0.06 * abs(pf_a["Ketu"] - pf_b["Ketu"]),
    ]
    friction = sum(friction_components) * 2.5

    # Stability Index
    saturn_balance = max(0.0, 100.0 - 2.0 * abs(pf_a["Saturn"] - pf_b["Saturn"]))
    stability = 0.50 * saturn_balance + 0.50 * structural_similarity

    # Power Imbalance Index — amplified
    total_a = sum(vals_a)
    total_b = sum(vals_b)
    mean_total = (total_a + total_b) / 2.0
    denom = max(mean_total, 100.0)
    power_imbalance = (abs(total_a - total_b) / denom) * 150.0

    # Repair Coefficient — scaled to spread
    repair = (0.40 * max(0.0, 100.0 - 2.0 * abs(pf_a["Moon"] - pf_b["Moon"])) +
              0.30 * max(0.0, 100.0 - 2.0 * abs(pf_a["Mercury"] - pf_b["Mercury"])) +
              0.30 * max(0.0, 100.0 - 2.0 * abs(pf_a["Jupiter"] - pf_b["Jupiter"])))

    # Alignment Index — "Do we want the same future?"
    sun_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Sun"] - pf_b["Sun"]))
    jupiter_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Jupiter"] - pf_b["Jupiter"]))
    saturn_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Saturn"] - pf_b["Saturn"]))
    ketu_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Ketu"] - pf_b["Ketu"]))
    alignment = 0.35 * sun_align + 0.30 * jupiter_align + 0.25 * saturn_align + 0.10 * ketu_align

    # Activation (Charge) Index — "How much energetic charge ignites between you"
    # Measures high-high amplification + element polarity from structural signatures.
    mars_mars = min(pf_a["Mars"], pf_b["Mars"]) / 100.0 * 100.0  # high-high amplification
    venus_mars_cross = (min(pf_a["Venus"], pf_b["Mars"]) + min(pf_b["Venus"], pf_a["Mars"])) / 2.0
    rahu_venus = (min(pf_a["Rahu"], pf_b["Venus"]) + min(pf_b["Rahu"], pf_a["Venus"])) / 2.0
    # Element charge from structural signatures (opposite elements spark)
    if sig_a and sig_b:
        elem_align = compute_element_alignment(sig_a, sig_b)
        element_charge = max(0, 100 - elem_align)  # difference = charge
    else:
        element_charge = min(abs(pf_a["Sun"] - pf_b["Sun"]) * 1.5, 100.0)
    charge = 0.30 * mars_mars + 0.25 * venus_mars_cross + 0.20 * rahu_venus + 0.25 * element_charge

    # Containment Index — "How much heat can this absorb without cracking"
    # Zero overlap with Stability. Measures raw structural mass + friction absorption + release capacity.
    saturn_depth = (pf_a["Saturn"] + pf_b["Saturn"]) / 2.0  # raw structural weight per person
    moon_depth = (pf_a["Moon"] + pf_b["Moon"]) / 2.0  # emotional floor — absorbs shocks
    friction_absorption = max(0.0, 100.0 - friction)  # inverse friction — remaining capacity
    ketu_align = max(0.0, 100.0 - 2.0 * abs(pf_a["Ketu"] - pf_b["Ketu"]))  # release valve — can they let go?
    resilience = 0.30 * saturn_depth + 0.25 * moon_depth + 0.25 * friction_absorption + 0.20 * ketu_align

    # Clamp all to 0-100
    def clamp(v):
        return round(max(0.0, min(100.0, v)), 2)

    return {
        "attraction": clamp(attraction),
        "friction": clamp(friction),
        "stability": clamp(stability),
        "power_imbalance": clamp(power_imbalance),
        "repair": clamp(repair),
        "structural_similarity": clamp(structural_similarity),
        "alignment": clamp(alignment),
        "charge": clamp(charge),
        "resilience": clamp(resilience),
        "compatibility_math_version": COMPATIBILITY_MATH_VERSION
    }


# ─── MATCH TYPE CLASSIFICATION ───

MATCH_TYPES = {
    "Steady Heat": {
        # Chemistry that holds — high pull, grounded, contained
        "conditions": lambda c: (c["attraction"] >= 65 and c["stability"] >= 60 and
                                  c["friction"] <= 40 and c["repair"] >= 60 and
                                  c.get("resilience", 50) >= 50)
    },
    "Same Rhythm": {
        # Mirror patterns — high similarity, low friction, aligned
        "conditions": lambda c: (c["structural_similarity"] >= 70 and c["friction"] <= 45 and
                                  c["stability"] >= 55 and c.get("alignment", 50) >= 50)
    },
    "Built Over Time": {
        # Slow durability — stable, repairable, aligned futures, high resilience
        "conditions": lambda c: (c["stability"] >= 60 and c["repair"] >= 60 and
                                  c["friction"] <= 50 and c.get("alignment", 50) >= 50 and
                                  c.get("resilience", 50) >= 55)
    },
    "High Heat": {
        # Intense charge — high charge, high friction, low resilience
        "conditions": lambda c: (c["attraction"] >= 60 and c["friction"] >= 50 and
                                  c.get("charge", 50) >= 45 and c.get("resilience", 50) < 55)
    },
    "Feels Natural": {
        # Effortless — good repair, low friction, moderate resilience, aligned
        "conditions": lambda c: (c["repair"] >= 65 and c["friction"] <= 45 and
                                  c["attraction"] >= 55 and c["stability"] >= 55 and
                                  c.get("resilience", 50) >= 45)
    },
    "Uneven Ground": {
        # Power tilt — imbalance present, charge creates asymmetric charge
        "conditions": lambda c: (c["power_imbalance"] >= 35 and c["attraction"] >= 55 and
                                  c.get("charge", 50) >= 30)
    },
    "Curious Together": {
        # Exploration — moderate charge, different patterns, not yet defined
        "conditions": lambda c: (c["attraction"] >= 55 and
                                  35 <= c["structural_similarity"] <= 65 and
                                  35 <= c["friction"] <= 55 and c.get("charge", 50) >= 30)
    },
    "We Find Our Way Back": {
        # Resilient repair — high repair, high resilience, friction absorbable
        "conditions": lambda c: (c["repair"] >= 65 and c["stability"] >= 45 and
                                  c["friction"] <= 50 and c.get("resilience", 50) >= 55)
    },
    "Side by Side": {
        # Parallel companionship — similar, aligned, low charge (quiet bond)
        "conditions": lambda c: (c["structural_similarity"] >= 40 and
                                  40 <= c["attraction"] <= 65 and c["stability"] >= 50 and
                                  c.get("alignment", 50) >= 40 and c.get("charge", 50) < 55)
    },
    "Dreamer & Doer": {
        # Vision + execution — aligned futures, stable, complementary charge
        "conditions": lambda c: (c["stability"] >= 60 and c.get("alignment", 50) >= 55 and
                                  c["power_imbalance"] <= 40),
        "extra_check": "sun_alignment"
    },
    "Tension Loop": {
        # Repeating friction — high charge, low resilience, repair can't keep up
        "conditions": lambda c: (c["friction"] >= 55 and c["stability"] <= 50 and
                                  c.get("charge", 50) >= 40 and c.get("resilience", 50) < 50)
    },
    "We Grow Each Other": {
        # Constructive pressure — friction present but contained, repair holds
        "conditions": lambda c: (40 <= c["friction"] <= 65 and c["repair"] >= 50 and
                                  c["structural_similarity"] >= 50 and c.get("resilience", 50) >= 45)
    },
    "Handle with Care": {
        # Delicate harmony — attraction + stability present, but resilience is fragile
        "conditions": lambda c: (c["attraction"] >= 50 and c["friction"] <= 50 and
                                  c["stability"] >= 50 and c["repair"] >= 50 and
                                  c.get("resilience", 50) >= 35 and c.get("resilience", 50) <= 60)
    }
}

# Canonical type order for tie-breaking
CANON_ORDER = [
    "Steady Heat", "Same Rhythm", "Built Over Time", "High Heat",
    "Feels Natural", "Uneven Ground", "Curious Together", "We Find Our Way Back",
    "Side by Side", "Dreamer & Doer", "Tension Loop",
    "We Grow Each Other", "Handle with Care"
]

# Threshold vectors for fallback distance calculation
MATCH_THRESHOLDS = {
    "Steady Heat": {"min_attraction": 65, "max_friction": 40, "min_stability": 60,
                        "max_power_imbalance": 40, "min_repair": 60, "min_structural_similarity": 60},
    "Same Rhythm": {"min_structural_similarity": 70, "max_friction": 45, "min_stability": 55,
               "max_power_imbalance": 35},
    "Built Over Time": {"min_stability": 60, "min_repair": 60, "max_friction": 50,
                     "max_power_imbalance": 40},
    "High Heat": {"min_attraction": 65, "min_friction": 55},
    "Feels Natural": {"min_repair": 65, "max_friction": 45, "min_attraction": 50, "min_stability": 55},
    "Uneven Ground": {"min_power_imbalance": 40, "min_attraction": 60},
    "Curious Together": {"min_attraction": 60, "min_structural_similarity": 35,
                      "max_structural_similarity": 65, "min_friction": 35, "max_friction": 55},
    "We Find Our Way Back": {"min_repair": 70, "min_stability": 45, "max_stability": 75, "max_friction": 55},
    "Side by Side": {"min_structural_similarity": 40, "min_attraction": 40,
                       "max_attraction": 65, "min_stability": 50},
    "Dreamer & Doer": {"min_stability": 65, "max_power_imbalance": 35},
    "Tension Loop": {"min_friction": 65, "max_stability": 50, "max_repair": 60},
    "We Grow Each Other": {"min_friction": 45, "max_friction": 65, "min_repair": 55,
                        "min_structural_similarity": 55},
    "Handle with Care": {"min_attraction": 55, "max_friction": 50, "min_stability": 50, "min_repair": 50}
}


def _compute_confidence(compat, thresholds):
    """Compute confidence score for a match type."""
    margins = []
    index_map = {
        "attraction": compat["attraction"], "friction": compat["friction"],
        "stability": compat["stability"], "power_imbalance": compat["power_imbalance"],
        "repair": compat["repair"], "structural_similarity": compat["structural_similarity"]
    }
    for key, threshold in thresholds.items():
        parts = key.split("_", 1)
        direction = parts[0]
        field = parts[1]
        actual = index_map.get(field, 50)
        if direction == "min":
            margin = actual - threshold
        else:  # max
            margin = threshold - actual
        if margin < 0:
            return -1  # disqualified
        margins.append(margin / 100.0)
    if not margins:
        return 50.0
    return (sum(margins) / len(margins)) * 100.0


def _fallback_distance(compat, thresholds):
    """Compute Euclidean distance from threshold boundaries."""
    index_map = {
        "attraction": compat["attraction"], "friction": compat["friction"],
        "stability": compat["stability"], "power_imbalance": compat["power_imbalance"],
        "repair": compat["repair"], "structural_similarity": compat["structural_similarity"]
    }
    components = []
    for key, threshold in thresholds.items():
        parts = key.split("_", 1)
        direction = parts[0]
        field = parts[1]
        actual = index_map.get(field, 50)
        if direction == "min":
            dist = max(0, threshold - actual)
        else:
            dist = max(0, actual - threshold)
        components.append(dist ** 2)
    return math.sqrt(sum(components))


def classify_match(compat, sun_a=None, sun_b=None):
    """
    Classify a match. Returns primary + secondary + tertiary + all 13 ranked.
    """
    qualified = []
    all_ranked = []

    for type_name in CANON_ORDER:
        mt = MATCH_TYPES[type_name]
        passes = mt["conditions"](compat)
        if passes and mt.get("extra_check") == "sun_alignment":
            if sun_a is None or sun_b is None or abs(sun_a - sun_b) > 20:
                passes = False

        confidence = _compute_confidence(compat, MATCH_THRESHOLDS[type_name])
        dist = _fallback_distance(compat, MATCH_THRESHOLDS[type_name])
        proximity = max(0, round(100 - dist, 1))

        if passes and confidence >= 0:
            qualified.append((type_name, confidence))

        all_ranked.append({"type": type_name, "qualifies": passes and confidence >= 0, "proximity": proximity})

    # Sort qualified by canonical order
    qualified.sort(key=lambda x: (CANON_ORDER.index(x[0]), -x[1]))

    # Sort all by proximity descending for the unqualified ones
    all_ranked.sort(key=lambda x: (-1 if x["qualifies"] else 0, -x["proximity"]))

    primary = qualified[0] if len(qualified) > 0 else None
    secondary = qualified[1] if len(qualified) > 1 else None
    tertiary = qualified[2] if len(qualified) > 2 else None

    if not primary:
        best = max(all_ranked, key=lambda x: x["proximity"])
        primary = (best["type"], best["proximity"])

    return {
        "primary_match_type": primary[0],
        "secondary_match_type": secondary[0] if secondary else None,
        "tertiary_match_type": tertiary[0] if tertiary else None,
        "confidence_score": round(primary[1], 2),
        "all_types": all_ranked,
        "classification_version": CLASSIFICATION_VERSION
    }


# ─── EXPLANATION MAPPING (Rule-based) ───

MATCH_TYPE_DESCRIPTIONS = {
    "Steady Heat": {
        "tagline": "The pull is real \u2014 and so is the ground beneath it.",
        "description": "Steady Heat pairs thrive when neither person assumes the warmth is permanent. The attraction holds \u2014 but only if both keep showing up.",
        "color": "butter",
        "accent": "#F6E6A8",
        "struggles": ["Effort slowly decreases", "Stability gets taken for granted"],
        "healthy": ["Maintain small rituals", "Address tension early", "Keep choosing each other deliberately"],
        "feels_like": "Alive and grounded at the same time.",
        "meters": {"ease": 85, "growth": 65, "stability": 80},
    },
    "Same Rhythm": {
        "tagline": "You move through the world in similar ways.",
        "description": "Same Rhythm pairs understand each other fast \u2014 but grow slowly. The comfort is real. So is the risk of stagnation.",
        "color": "sage",
        "accent": "#BFD8C1",
        "struggles": ["Avoidance patterns mirror each other", "Growth slows from too much sameness"],
        "healthy": ["Introduce novelty deliberately", "Take turns leading", "Invite gentle contrast"],
        "feels_like": "Understanding without much explanation.",
        "meters": {"ease": 75, "growth": 45, "stability": 70},
    },
    "Built Over Time": {
        "tagline": "Not loud at the start \u2014 but still standing in year five.",
        "description": "Built Over Time pairs earn trust slowly. The connection deepens through consistency, not intensity.",
        "color": "peach",
        "accent": "#F6C8A8",
        "struggles": ["Routine becomes autopilot", "Neither initiates new energy"],
        "healthy": ["Plan shared adventures", "Keep curiosity alive", "Add small risks"],
        "feels_like": "Reliable. Quiet. Lasting.",
        "meters": {"ease": 70, "growth": 60, "stability": 85},
    },
    "High Heat": {
        "tagline": "You feel everything with this person.",
        "description": "High Heat pairs carry electric intensity. The chemistry is undeniable \u2014 but without structure, it burns through both people.",
        "color": "blush",
        "accent": "#F4B6B6",
        "struggles": ["Escalation replaces resolution", "One person becomes overwhelmed"],
        "healthy": ["Set boundaries early", "Cool down before repairing", "Don't mistake intensity for depth"],
        "feels_like": "Magnetic. Electric. Alive.",
        "meters": {"ease": 35, "growth": 75, "stability": 40},
    },
    "Feels Natural": {
        "tagline": "Nothing forced. Nothing performed.",
        "description": "Feels Natural pairs flow easily \u2014 but ease can become avoidance. The peace is real. Make sure the honesty is too.",
        "color": "sky",
        "accent": "#B7D3F2",
        "struggles": ["Hard conversations stay unspoken", "Peace replaces honesty"],
        "healthy": ["Practice small disagreements", "Surface uncomfortable truths gently", "Don't avoid clarity"],
        "feels_like": "Comfortable. Kind. Smooth.",
        "meters": {"ease": 90, "growth": 50, "stability": 70},
    },
    "Uneven Ground": {
        "tagline": "The pull is there \u2014 but it tilts.",
        "description": "Uneven Ground pairs feel the attraction, but one person tends to carry more. The dynamic holds only if both name it.",
        "color": "lavender",
        "accent": "#C9C3F5",
        "struggles": ["Resentment builds quietly", "Decisions tilt repeatedly"],
        "healthy": ["Name the imbalance", "Rotate leadership", "Check emotional load regularly"],
        "feels_like": "Strong pull \u2014 but one side carries more.",
        "meters": {"ease": 45, "growth": 55, "stability": 40},
    },
    "Curious Together": {
        "tagline": "You don't fully get each other \u2014 and that's the draw.",
        "description": "Curious Together pairs stay interesting because they stay different. The tension is tolerable if curiosity stays stronger than defensiveness.",
        "color": "butter",
        "accent": "#F6E6A8",
        "struggles": ["Ambiguity lingers too long", "No one defines the bond"],
        "healthy": ["Have a defining conversation early", "Agree on check-ins", "Clarify expectations"],
        "feels_like": "Exciting. Open. Undefined.",
        "meters": {"ease": 60, "growth": 70, "stability": 45},
    },
    "We Find Our Way Back": {
        "tagline": "It breaks \u2014 and you fix it. Every time.",
        "description": "We Find Our Way Back pairs have exceptional recovery. The friction is real \u2014 but so is the capacity to repair.",
        "color": "sage",
        "accent": "#BFD8C1",
        "struggles": ["Same issues repeat", "Repair becomes exhausting over time"],
        "healthy": ["Prevent patterns early", "Slow down escalation", "Break cycles consciously"],
        "feels_like": "Resilient. You always reconnect.",
        "meters": {"ease": 55, "growth": 70, "stability": 60},
    },
    "Side by Side": {
        "tagline": "Comfortable together. Not consumed by it.",
        "description": "Side by Side pairs share a direction without merging. The space is healthy \u2014 unless it quietly becomes distance.",
        "color": "sage",
        "accent": "#D5CEBC",
        "struggles": ["Emotional distance grows quietly", "Independence replaces connection"],
        "healthy": ["Schedule deliberate overlap", "Share vulnerability intentionally", "Stay emotionally engaged"],
        "feels_like": "Steady companionship. Calm momentum.",
        "meters": {"ease": 70, "growth": 45, "stability": 75},
    },
    "Dreamer & Doer": {
        "tagline": "You move toward the same future \u2014 in different ways.",
        "description": "Dreamer & Doer pairs thrive when vision and action stay in motion together. The moment one outruns the other, tension forms.",
        "color": "butter",
        "accent": "#E0D9A8",
        "struggles": ["Roles become fixed", "Leadership stops rotating"],
        "healthy": ["Rotate initiative", "Celebrate both contributions", "Keep partnership balanced"],
        "feels_like": "Shared momentum. Clear direction.",
        "meters": {"ease": 65, "growth": 75, "stability": 70},
    },
    "Tension Loop": {
        "tagline": "The same conversation keeps circling back.",
        "description": "Tension Loop pairs trigger each other on repeat. Without new patterns or outside structure, the loop tightens.",
        "color": "lavender",
        "accent": "#C9C3F5",
        "struggles": ["Arguments escalate predictably", "You start to see each other as opponents"],
        "healthy": ["Pause before escalation", "Bring outside perspective when needed", "Build new patterns intentionally"],
        "feels_like": "Pull mixed with instability.",
        "meters": {"ease": 25, "growth": 60, "stability": 30},
    },
    "We Grow Each Other": {
        "tagline": "Uncomfortable \u2014 in a way that makes you better.",
        "description": "We Grow Each Other pairs challenge and repair in rhythm. The friction is productive \u2014 as long as both want growth, not just peace.",
        "color": "dusty_rose",
        "accent": "#E2B6D5",
        "struggles": ["Growth becomes exhausting", "Pace feels mismatched"],
        "healthy": ["Align growth speed", "Build rest periods between challenges", "Make friction supportive, not adversarial"],
        "feels_like": "Stimulating. Expanding. Alive.",
        "meters": {"ease": 50, "growth": 85, "stability": 55},
    },
    "Handle with Care": {
        "tagline": "Beautiful \u2014 if you're honest with it.",
        "description": "Handle with Care pairs feel light and kind. But harmony without honesty becomes fragile. Speak early. The foundation supports it.",
        "color": "dusty_rose",
        "accent": "#D8C4E2",
        "struggles": ["Conflict avoidance masks real issues", "Surface peace hides growing distance"],
        "healthy": ["Allow small tensions", "Speak early, not late", "Build conflict tolerance together"],
        "feels_like": "Light. Kind. Harmonious.",
        "meters": {"ease": 80, "growth": 50, "stability": 60},
    },
}

# Conversation prompts per match type (conversation starter mode)
_CONV_PROMPTS = {
    "Steady Heat": {"talk_about": ["What rituals keep this strong?", "What are we assuming will always be there?", "When did we last choose each other deliberately?"], "conversation_prompts": ["What does 'steady' feel like to you right now?", "Is there something we've stopped noticing?", "What's one thing that still surprises you about us?"]},
    "Same Rhythm": {"talk_about": ["Where do we actually differ?", "What's one thing we've been avoiding together?", "Who leads when we disagree?"], "conversation_prompts": ["Do we challenge each other enough?", "What would feel new for us?", "Is there something we both pretend is fine?"]},
    "Built Over Time": {"talk_about": ["What made us trust each other slowly?", "Is the pace still right for both of us?", "What's one small risk we could take together?"], "conversation_prompts": ["Do you feel seen in this?", "What would make this feel more alive?", "Is there anything you're waiting to say?"]},
    "High Heat": {"talk_about": ["How do we cool down after intensity?", "What does intensity mean to each of us?", "When does passion start feeling like pressure?"], "conversation_prompts": ["Do you feel safe when things get heated?", "What's the difference between passion and friction for us?", "What would calm look like between us?"]},
    "Feels Natural": {"talk_about": ["What hard conversation have we been skipping?", "Is our ease hiding something?", "What's one thing you wish I'd push back on?"], "conversation_prompts": ["Are we being honest or just comfortable?", "What would I not know unless you told me?", "Is there a tension we've smoothed over too quickly?"]},
    "Uneven Ground": {"talk_about": ["Who's been carrying more lately?", "Do both of us feel heard equally?", "How do we share emotional load better?"], "conversation_prompts": ["Do you feel like this is balanced?", "When do you feel most unheard?", "What would equal feel like to you?"]},
    "Curious Together": {"talk_about": ["What is this, for each of us?", "What are we not saying yet?", "When does uncertainty feel exciting vs. anxious?"], "conversation_prompts": ["Do you know what I want from this?", "What would help you feel more certain?", "Is there a question you've been holding back?"]},
    "We Find Our Way Back": {"talk_about": ["What pattern keeps repeating?", "Can we prevent instead of just repair?", "What's the earliest sign things are slipping?"], "conversation_prompts": ["Are we fixing the same thing over and over?", "What would breaking the cycle look like?", "When do you first notice things shifting?"]},
    "Side by Side": {"talk_about": ["When did we last really connect — not just coexist?", "Is our independence healthy or distant?", "What would more overlap look like?"], "conversation_prompts": ["Do you feel close to me right now?", "What's something you haven't shared recently?", "Is there a part of your life I'm not in enough?"]},
    "Dreamer & Doer": {"talk_about": ["Who's been leading lately?", "Do both of us feel seen in our role?", "What future are we building right now?"], "conversation_prompts": ["Do you feel like a partner or a follower?", "When one of us feels behind, how do we say it?", "Do we celebrate both vision and execution equally?"]},
    "Tension Loop": {"talk_about": ["What's the argument we keep having?", "What are we actually fighting about underneath?", "Do we need outside help with this pattern?"], "conversation_prompts": ["When you're upset with me, what do you actually need?", "Can we name the loop before we're in it?", "What would it take to break this cycle?"]},
    "We Grow Each Other": {"talk_about": ["Is the growth pace right for both of us?", "When does challenge feel supportive vs. exhausting?", "What do we need between growth phases?"], "conversation_prompts": ["Do you feel pushed or supported?", "What's one thing you've learned from this dynamic?", "When do you need me to just be still with you?"]},
    "Handle with Care": {"talk_about": ["What's one thing we've been too gentle about?", "Can we practice a small disagreement?", "What does honesty look like when it's uncomfortable?"], "conversation_prompts": ["Is there something you're protecting me from?", "What would you say if you knew I could handle it?", "Are we kind or are we just careful?"]},
}
for _n, _d in _CONV_PROMPTS.items():
    if _n in MATCH_TYPE_DESCRIPTIONS:
        MATCH_TYPE_DESCRIPTIONS[_n].update(_d)


# Rule-based structured reasons table
def generate_explanations(compat, match_result):
    """Generate spec-compliant explanations. Structure carries behavior. Person retains agency."""
    indices = [
        ("attraction", compat["attraction"]),
        ("stability", compat["stability"]),
        ("repair", compat["repair"]),
        ("structural_similarity", compat["structural_similarity"]),
        ("alignment", compat.get("alignment", 50)),
    ]
    indices.sort(key=lambda x: -x[1])
    top2 = indices[:2]

    REASON_MAP = {
        "attraction": "The pull between you tends to carry real weight — not surface chemistry, but something that holds.",
        "alignment": "You tend to point in the same direction. Shared purpose runs deeper than shared habits.",
        "stability": "At its core, this connection is stable. When friction appears, the tendency is to find a way back.",
        "repair": "When friction surfaces, you tend to find your way back. That recovery capacity is one of your strengths.",
        "structural_similarity": "You process things similarly — which means less translating, more understanding. Notice where that similarity might also keep you comfortable.",
    }
    RISK_MAP = {
        "friction": "Friction may rise faster than expected. When things move quickly, you might trigger each other. Slower pacing tends to help.",
        "power_imbalance": "One of you may be carrying more. Over time, that imbalance tends to compress. Naming it opens space.",
        "low_repair": "When things break, recovery may take longer than you expect. Being aware of that helps you be patient with each other.",
        "low_stability": "The ground may shift under pressure. When things feel uncertain, slowing down tends to help both of you."
    }
    MOVE_MAP = {
        "attraction": "Shared experiences tend to deepen what's already between you. Doing things together — not just talking — strengthens the connection.",
        "stability": "Name the direction. It strengthens everything else.",
        "repair": "Small tensions tend to be easier to address than big ones. You have the capacity — use it early, before things accumulate.",
        "structural_similarity": "The places where you differ may be where the most growth lives. Lean into what feels unfamiliar.",
        "alignment": "Talk about what you're each building. When direction is shared, everything else gets easier.",
    }

    reasons = [REASON_MAP.get(top2[0][0], "Structural compatibility is present across multiple indices."),
               REASON_MAP.get(top2[1][0], "The dynamic carries genuine potential when both people remain engaged.")]

    if compat["friction"] > 50:
        risk = RISK_MAP["friction"]
    elif compat["power_imbalance"] > 50:
        risk = RISK_MAP["power_imbalance"]
    elif compat.get("alignment", 50) < 35:
        risk = "Direction may diverge. Without shared purpose, even strong chemistry can drift."
    elif compat["repair"] < 50:
        risk = RISK_MAP["low_repair"]
    elif compat["stability"] < 50:
        risk = RISK_MAP["low_stability"]
    else:
        risk = "No immediate fault line. The foundation is solid. Attention keeps it strong."

    next_move = MOVE_MAP.get(top2[0][0], "Saying what you mean — clearly and kindly — tends to reduce the ambiguity that builds between you.")

    return {
        "reasons": reasons,
        "primary_risk": risk,
        "next_move": next_move
    }


# ─── GROUP COHERENCE (Collab Circles) ───

def compute_group_coherence(member_forces):
    """
    Compute group dynamics for Collab Circles (2-6 members).
    Implements Math Spec Section 10.
    """
    m = len(member_forces)
    if m < 2 or m > 7:
        return None

    # Pairwise compatibility — full matrix
    pair_data = []
    pair_stabilities = []
    pair_similarities = []
    pair_frictions = []
    pair_attractions = []
    pair_repairs = []

    for i in range(m):
        for j in range(i + 1, m):
            compat = compute_compatibility(member_forces[i], member_forces[j])
            pair_stabilities.append(compat["stability"])
            pair_similarities.append(compat["structural_similarity"])
            pair_frictions.append(compat["friction"])
            pair_attractions.append(compat["attraction"])
            pair_repairs.append(compat["repair"])
            pair_data.append({
                "i": i, "j": j,
                "attraction": compat["attraction"],
                "friction": compat["friction"],
                "stability": compat["stability"],
                "repair": compat["repair"],
                "power_imbalance": compat["power_imbalance"],
                "structural_similarity": compat["structural_similarity"],
            })

    n_pairs = len(pair_stabilities)
    mean_stability = sum(pair_stabilities) / n_pairs
    mean_similarity = sum(pair_similarities) / n_pairs
    mean_friction = sum(pair_frictions) / n_pairs
    mean_attraction = sum(pair_attractions) / n_pairs
    mean_repair = sum(pair_repairs) / n_pairs
    group_coherence = 0.60 * mean_stability + 0.40 * mean_similarity

    # Power imbalance
    totals = []
    for mf in member_forces:
        total = sum(mf["forces"][p] for p in PLANETS)
        totals.append(total)
    mean_total = sum(totals) / m
    variance = sum((t - mean_total) ** 2 for t in totals) / m
    std_dev = math.sqrt(variance)

    max_possible = 900.0
    theo_max_std = math.sqrt(((max_possible - mean_total) ** 2 + (m - 1) * (0 - mean_total) ** 2) / m)
    power_imbalance = (std_dev / theo_max_std * 100.0) if theo_max_std > 0 else 0.0

    # Stability risk
    max_friction = max(pair_frictions)
    stability_risk = 0.70 * max_friction + 0.30 * mean_friction

    # Find strongest and weakest edges
    pair_data.sort(key=lambda p: -p["stability"])
    strongest_bond = pair_data[0] if pair_data else None
    pair_data.sort(key=lambda p: -p["friction"])
    hottest_edge = pair_data[0] if pair_data else None
    pair_data.sort(key=lambda p: p["repair"])
    weakest_repair = pair_data[0] if pair_data else None

    # Role analysis — who stabilizes, who activates
    member_avg_stability = []
    member_avg_friction = []
    for idx in range(m):
        stabs = [p["stability"] for p in pair_data if p["i"] == idx or p["j"] == idx]
        frics = [p["friction"] for p in pair_data if p["i"] == idx or p["j"] == idx]
        member_avg_stability.append(sum(stabs) / len(stabs) if stabs else 50)
        member_avg_friction.append(sum(frics) / len(frics) if frics else 50)

    stabilizer_idx = member_avg_stability.index(max(member_avg_stability))
    activator_idx = member_avg_friction.index(max(member_avg_friction))

    def clamp(v):
        return round(max(0.0, min(100.0, v)), 2)

    return {
        "group_coherence": clamp(group_coherence),
        "power_imbalance": clamp(power_imbalance),
        "stability_risk": clamp(stability_risk),
        "group_math_version": GROUP_MATH_VERSION,
        # Rich group dynamics
        "mean_attraction": clamp(mean_attraction),
        "mean_friction": clamp(mean_friction),
        "mean_repair": clamp(mean_repair),
        "member_count": m,
        "pair_count": n_pairs,
        "strongest_bond": strongest_bond,
        "hottest_edge": hottest_edge,
        "weakest_repair": weakest_repair,
        "stabilizer_index": stabilizer_idx,
        "activator_index": activator_idx,
        "member_avg_stability": [round(s, 1) for s in member_avg_stability],
        "member_avg_friction": [round(f, 1) for f in member_avg_friction],
        "all_pairs": pair_data,
    }


# ─── FULL PROFILE COMPUTATION ───

def compute_full_profile(birth_date, birth_time, timezone_str, latitude, longitude):
    """Compute complete user profile from birth data."""
    chart = compute_chart(birth_date, birth_time, timezone_str, latitude, longitude)
    forces = compute_planetary_forces(chart)
    pillars = compute_pillars(forces)
    signature = compute_structural_signature(chart, forces)
    behavioral_forces = compute_behavioral_forces_v1(forces["forces"])
    behavioral_ratios = compute_behavioral_ratios_v1(behavioral_forces)
    return {
        "chart": chart,
        "forces": forces,
        "pillars": pillars,
        "signature": signature,
        "behavioral_forces": behavioral_forces,
        "behavioral_ratios": behavioral_ratios,
    }


def compute_full_compatibility(forces_a, forces_b, sun_a=None, sun_b=None, sig_a=None, sig_b=None):
    """Compute complete compatibility between two users."""
    compat = compute_compatibility(forces_a, forces_b, sig_a, sig_b)
    match = classify_match(compat, sun_a, sun_b)
    explanations = generate_explanations(compat, match)
    return {
        "indices": compat,
        "match": match,
        "explanations": explanations
    }
