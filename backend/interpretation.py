"""
PRISM Interpretation Layer v1 — Deterministic Report Renderer
Implements: IMPLEMENTATION_GUIDE.md

Produces structured reports from:
- PersonProfile (planet forces + pillars)
- PairProfile (compatibility indices + match type)

Uses: library.json, rules.json, templates.json
"""

import json
import os
from pathlib import Path

INTERPRETATION_VERSION = "2.0.0"

# Load JSON assets — use humanized voice pack
_dir = Path(__file__).parent / "prism_interpretation_v1"
with open(_dir / "library_human.json") as f:
    _LIB = json.load(f)["library"]
with open(_dir / "rules_human.json") as f:
    _RULES = json.load(f)["rules"]
with open(_dir / "templates_human.json") as f:
    _TMPL = json.load(f)["templates"]


# ─── DETERMINISTIC HASH ───

def _fnv1a_32(s: str) -> int:
    """FNV-1a 32-bit hash for deterministic selection."""
    h = 0x811c9dc5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def _pick_one(lst, seed: str):
    """Deterministically pick one item from a list. If input is a string, return it directly."""
    if isinstance(lst, str):
        return lst
    if not lst:
        return ""
    i = _fnv1a_32(seed) % len(lst)
    return lst[i]


def _make_seed(*parts):
    return ":".join(str(p) for p in parts)


# ─── TRAIT ENGINE ───

def _clamp(x):
    return max(0.0, min(100.0, x))


def compute_traits(planet_force: dict, pillars: dict) -> dict:
    """Compute trait vector from planet forces and pillars."""
    pf = planet_force
    P = pillars

    return {
        "BondingDepth": _clamp(0.65 * P["intimacy"] + 0.20 * pf["Moon"] + 0.15 * pf["Venus"]),
        "ExclusivityNeed": _clamp(0.55 * P["intimacy"] + 0.25 * pf["Saturn"] + 0.20 * pf["Ketu"]),
        "EmotionalSensitivity": _clamp(0.45 * pf["Moon"] + 0.25 * pf["Venus"] + 0.30 * (100 - pf["Saturn"])),
        "EmotionalMemory": _clamp(0.55 * pf["Moon"] + 0.45 * pf["Saturn"]),
        "ConfrontationDrive": _clamp(0.60 * pf["Mars"] + 0.20 * pf["Sun"] + 0.20 * P["collaboration"]),
        "AvoidanceDrive": _clamp(0.45 * pf["Rahu"] + 0.35 * pf["Saturn"] + 0.20 * (100 - P["intimacy"])),
        "AutonomyNeed": _clamp(0.60 * (100 - P["intimacy"]) + 0.25 * pf["Rahu"] + 0.15 * pf["Mercury"]),
        "CommunicationClarity": _clamp(0.65 * pf["Mercury"] + 0.20 * pf["Jupiter"] + 0.15 * (100 - pf["Rahu"])),
        "RepairCapacity": _clamp(0.45 * pf["Moon"] + 0.35 * pf["Mercury"] + 0.20 * pf["Jupiter"]),
        "IntensityCharge": _clamp(0.45 * pf["Venus"] + 0.45 * pf["Mars"] + 0.10 * pf["Rahu"]),
        "StructureNeed": _clamp(0.60 * pf["Saturn"] + 0.25 * P["friendship"] + 0.15 * pf["Jupiter"]),
        "ControlThroughStructure": _clamp(0.60 * pf["Saturn"] + 0.40 * pf["Sun"]),
        "ControlThroughSpace": _clamp(0.60 * pf["Rahu"] + 0.40 * (100 - P["intimacy"])),
    }


def _bucket(x):
    if x >= 65:
        return "high"
    if x >= 40:
        return "medium"
    return "low"


# ─── ATTACHMENT CLASSIFIER ───

def compute_attachment_label(traits: dict) -> str:
    t = traits
    anxiety = 0.45 * t["ExclusivityNeed"] + 0.35 * t["EmotionalSensitivity"] + 0.20 * t["EmotionalMemory"]
    avoidance = 0.55 * t["AvoidanceDrive"] + 0.25 * t["AutonomyNeed"] + 0.20 * (100 - t["CommunicationClarity"])

    if anxiety >= 65 and avoidance < 55:
        return "anxious_leaning"
    if avoidance >= 65 and anxiety < 55:
        return "avoidant_leaning"
    if anxiety < 55 and avoidance < 55:
        return "secure_leaning"
    if anxiety >= 65 and avoidance >= 65:
        return "mixed_risk"
    return "anxious_leaning" if anxiety >= avoidance else "avoidant_leaning"


ATTACHMENT_DISPLAY = {
    "anxious_leaning": "Anxious-leaning: tends toward pursuit, reassurance-seeking, and emotional monitoring under stress.",
    "avoidant_leaning": "Avoidant-leaning: tends toward withdrawal, emotional compression, and space-seeking under stress.",
    "secure_leaning": "Secure-leaning: tends toward directness, emotional regulation, and consistent engagement under stress.",
    "mixed_risk": "Mixed/disorganized-leaning: oscillates between pursuit and withdrawal under stress, creating unpredictable patterns.",
}

# ─── CHART-AWARE MECHANISM ENGINE ───
# Generates precise behavioral descriptions from house/sign/force data
# instead of generic category labels.

SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
              "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]

# Planet-in-sign behavioral mechanisms
PLANET_SIGN_MECHANISMS = {
    "Sun": {
        0: "goes straight at things — doesn't wait for permission", 1: "takes their time and doesn't rush for anyone",
        2: "shifts depending on who they're with — adaptable, sometimes too much", 3: "leads with how things feel, not how they look",
        4: "needs to be seen — not out of vanity, just wired that way", 5: "processes everything before acting — sometimes too long",
        6: "wants things to be fair, even when fairness isn't the point", 7: "goes deep fast — skips small talk, sometimes too intense",
        8: "thinks in big pictures — details bore them unless they matter", 9: "takes responsibility seriously — sometimes too seriously",
        10: "does things their own way — conventional advice doesn't land", 11: "absorbs what's around them — sometimes can't tell what's theirs and what isn't",
    },
    "Moon": {
        0: "feels things fast and moves on just as fast", 1: "needs things to stay consistent — change is harder than it looks",
        2: "talks through feelings to make sense of them", 3: "holds onto everything emotionally — lets go slowly",
        4: "needs to feel like they matter to the people who matter", 5: "tries to think their way through feelings instead of sitting in them",
        6: "needs the relationship to feel balanced to feel safe", 7: "processes through intensity — goes deep, stays there",
        8: "needs meaning to feel settled — small talk doesn't help", 9: "keeps emotions structured — falls apart quietly, not loudly",
        10: "steps back to observe what they're feeling before engaging", 11: "picks up everyone else's emotional weather",
    },
    "Mercury": {
        0: "says what they mean — sometimes before they've thought it through", 1: "thinks practically — abstract ideas don't land unless grounded",
        2: "talks a lot, thinks fast, processes by bouncing ideas", 3: "thinks through feeling — logic comes after the gut sense",
        4: "communicates with conviction — sometimes more certainty than the situation needs", 5: "breaks things into parts to understand them — precise, sometimes too precise",
        6: "weighs both sides — can get stuck in fairness instead of deciding", 7: "investigates what people aren't saying",
        8: "thinks in frameworks and patterns — not great with specifics", 9: "communicates with authority — expects to be taken seriously",
        10: "connects unusual dots — brilliant but hard to follow sometimes", 11: "thinks in ways that are hard to explain — non-linear, intuitive",
    },
    "Mars": {
        0: "acts first, thinks later — high activation speed", 1: "slow to start, hard to stop once moving",
        2: "argues with words, not actions", 3: "defends by going quiet — passive resistance, not confrontation",
        4: "asserts with confidence — can feel like a lot if you're not ready", 5: "channels energy into fixing, solving, improving",
        6: "pushes for fairness — fights about principle, not ego", 7: "when they act, it's strategic and intense",
        8: "fights for what they believe in — not always practical about it", 9: "works hard and expects the same — disciplined but demanding",
        10: "does things on their own terms — doesn't follow the expected path", 11: "puts energy into ideals — can sacrifice personal needs for a bigger picture",
    },
    "Venus": {
        0: "bonds through excitement — needs things to stay interesting", 1: "shows love through consistency and being there",
        2: "connects through conversation — needs mental stimulation to feel close", 3: "bonds by taking care of people — nurtures instinctively",
        4: "loves warmly and wants warmth back — needs to feel appreciated", 5: "shows care through doing things — acts of service, not grand gestures",
        6: "wants partnership to feel balanced and beautiful", 7: "bonds through intensity and emotional honesty — surface-level doesn't work",
        8: "connects through shared meaning and new experiences", 9: "takes relationships seriously — respects effort and ambition",
        10: "bonds through friendship first — needs intellectual independence even in intimacy", 11: "loves through compassion — sometimes loses themselves in the other person",
    },
    "Saturn": {
        0: "pushes back against rules that don't make sense to them", 1: "builds things slowly and makes them last",
        2: "creates structure through systems and clear communication", 3: "carries emotional responsibility — sometimes more than they should",
        4: "struggles with being seen — wants recognition but finds it uncomfortable", 5: "builds carefully and precisely — trusts process over inspiration",
        6: "treats commitments as serious — doesn't take relationships lightly", 7: "carries something heavy — processes it slowly, privately",
        8: "finds structure through beliefs and principles", 9: "natural at building things that last — authority comes from discipline",
        10: "restructures things differently than expected — challenges convention", 11: "feels responsible for things bigger than themselves",
    },
}

# House position mechanisms
PLANET_HOUSE_MECHANISMS = {
    "Sun": {
        1: "identity is front-facing — leads from self", 2: "invests identity in resources and security",
        3: "expresses through communication and learning", 4: "roots identity in home and inner world",
        5: "expresses through creativity and performance", 6: "channels identity into service and problem-solving",
        7: "defines self through partnerships", 8: "identity transforms through crisis and depth",
        9: "seeks meaning through philosophy and exploration", 10: "identity expressed through career and public role",
        11: "finds purpose in community and networks", 12: "identity operates behind the scenes — private core",
    },
    "Mercury": {
        1: "mind is always on — thinks out loud", 3: "communicates constantly, learns through exchange",
        4: "thinks about home, family, inner patterns", 5: "creative thinker, playful intellect",
        6: "analytical mind focused on fixing and optimizing", 7: "thinks through dialogue and partnership",
        8: "investigative mind — probes hidden layers", 9: "philosophical thinker, big-picture patterns",
        10: "strategic thinker oriented toward achievement", 11: "thinks in networks and future systems",
        12: "processes internally — mind works best in solitude",
    },
    "Mars": {
        1: "acts directly and visibly", 3: "asserts through words and quick decisions",
        5: "channels energy into creative or romantic pursuit", 6: "drives toward fixing, serving, competing",
        7: "asserts within relationships — can create relational friction", 8: "drives toward transformation and power",
        10: "channels ambition into career and authority", 11: "acts for collective goals",
        12: "energy is internalized — acts behind the scenes or through subconscious patterns",
    },
}

def compute_mechanism_description(chart, forces, name):
    """Generate chart-aware mechanism descriptions for a person."""
    pf = forces.get("forces", forces)
    d1 = chart.get("D1", {})
    lagna = chart.get("lagna_sign", 0)

    descriptions = {}

    # Stress mechanism — how this person handles pressure
    # Based on: Moon sign (emotional processing) + Mars sign (action under stress) + Saturn placement
    moon_data = d1.get("Moon", {})
    mars_data = d1.get("Mars", {})
    saturn_data = d1.get("Saturn", {})
    sun_data = d1.get("Sun", {})
    mercury_data = d1.get("Mercury", {})

    moon_sign = moon_data.get("sign", 0)
    mars_sign = mars_data.get("sign", 0)
    saturn_sign = saturn_data.get("sign", 0)
    sun_sign = sun_data.get("sign", 0)
    mercury_sign = mercury_data.get("sign", 0)
    sun_house = sun_data.get("house", 1)
    mercury_house = mercury_data.get("house", 1)
    mars_house = mars_data.get("house", 1)

    moon_mech = PLANET_SIGN_MECHANISMS.get("Moon", {}).get(moon_sign, "processes internally")
    mars_mech = PLANET_SIGN_MECHANISMS.get("Mars", {}).get(mars_sign, "acts through sustained effort")
    saturn_mech = PLANET_SIGN_MECHANISMS.get("Saturn", {}).get(saturn_sign, "builds structure")
    sun_mech = PLANET_SIGN_MECHANISMS.get("Sun", {}).get(sun_sign, "expresses identity")
    mercury_mech = PLANET_SIGN_MECHANISMS.get("Mercury", {}).get(mercury_sign, "processes information")
    venus_mech = PLANET_SIGN_MECHANISMS.get("Venus", {}).get(d1.get("Venus", {}).get("sign", 0), "bonds naturally")

    # House-level precision
    sun_house_mech = PLANET_HOUSE_MECHANISMS.get("Sun", {}).get(sun_house, "")
    mercury_house_mech = PLANET_HOUSE_MECHANISMS.get("Mercury", {}).get(mercury_house, "")
    mars_house_mech = PLANET_HOUSE_MECHANISMS.get("Mars", {}).get(mars_house, "")

    # Build stress description from chart specifics
    stress_lines = []

    # Moon determines emotional processing under stress
    stress_lines.append(f"Under pressure, {name} {moon_mech}.")

    # Mars determines action pattern
    if pf.get("Mars", 50) > 55:
        stress_lines.append(f"When activated, {mars_mech}.")
    elif pf.get("Mars", 50) < 35:
        stress_lines.append(f"Action slows under stress — {mars_mech} but with reduced force.")

    # Saturn determines structural response
    if pf.get("Saturn", 50) > 55:
        stress_lines.append(f"Falls back on structure: {saturn_mech}.")
    elif pf.get("Saturn", 50) < 35:
        stress_lines.append(f"Structure loosens under pressure — {saturn_mech} less reliably.")

    # Mercury house adds processing specificity
    if mercury_house_mech:
        stress_lines.append(f"Mentally, {mercury_house_mech}.")

    descriptions["stress_lines"] = stress_lines[:3]

    # Bonding description — how this person connects
    bonding_lines = []
    bonding_lines.append(f"{name} {venus_mech}.")
    if sun_house_mech:
        bonding_lines.append(f"Core identity: {sun_house_mech}.")
    bonding_lines.append(f"Communicates by: {mercury_mech}.")

    descriptions["bonding_lines"] = bonding_lines[:3]

    # Core mechanism — one sentence summary
    lagna_name = SIGN_NAMES[lagna]
    descriptions["core_mechanism"] = f"{lagna_name} rising — {sun_mech}. Under load, {moon_mech}."

    return descriptions


# ─── LOOP TYPE CLASSIFIER ───

def compute_loop_type(pair_indices: dict, traits_a: dict, traits_b: dict) -> dict:
    I = pair_indices
    intimacy_gap = abs(traits_a["BondingDepth"] - traits_b["BondingDepth"])
    autonomy_gap = abs(traits_a["AutonomyNeed"] - traits_b["AutonomyNeed"])
    structure_gap = abs(traits_a["StructureNeed"] - traits_b["StructureNeed"])
    comm_gap = abs(traits_a["CommunicationClarity"] - traits_b["CommunicationClarity"])

    ctx = {
        "IntimacyGap": intimacy_gap,
        "AutonomyGap": autonomy_gap,
        "StructureNeedGap": structure_gap,
        "CommunicationClarityGap": comm_gap,
    }

    # First-match wins — relaxed thresholds for more variety
    if intimacy_gap >= 15 and autonomy_gap >= 15 and I["friction"] >= 45 and I["repair"] <= 60:
        return {"type": "pursuer_withdrawer", "ctx": ctx}
    if I["friction"] >= 60 and I["repair"] <= 55:
        return {"type": "volatility", "ctx": ctx}

    security = 0.60 * I["stability"] + 0.40 * I["repair"]
    if I["attraction"] >= 60 and security <= 60 and I["structural_similarity"] <= 60:
        return {"type": "hot_cold", "ctx": ctx}
    if I["power_imbalance"] >= 45 and I["friction"] >= 40:
        return {"type": "power_strain", "ctx": ctx}
    if security >= 65 and I["attraction"] <= 55:
        return {"type": "over_structured", "ctx": ctx}
    if security >= 65 and I["friction"] <= 40 and I["repair"] >= 55:
        return {"type": "high_harmony", "ctx": ctx}
    if I["structural_similarity"] >= 70 and I["friction"] >= 45:
        return {"type": "mirror_amplification", "ctx": ctx}

    return {"type": "low_signal", "ctx": ctx}


# ─── POLARITY KEY ───

def compute_polarity_key(pair_indices: dict, ctx: dict) -> str:
    I = pair_indices
    if ctx["IntimacyGap"] >= 20 and ctx["AutonomyGap"] >= 20:
        return "depth_vs_space"
    if ctx["StructureNeedGap"] >= 20:
        return "structure_vs_flow"
    if ctx["CommunicationClarityGap"] >= 20:
        return "direct_vs_diffuse"
    if I["structural_similarity"] >= 80:
        return "mirror_amplification"
    if I["attraction"] <= 55 and I["structural_similarity"] <= 55:
        return "low_signal_drift"
    return "certainty_vs_freedom"


# ─── SCORE LABELS ───

def _label_security(security):
    if security >= 75: return "High"
    if security >= 60: return "Medium"
    if security >= 45: return "Medium-Low"
    return "Low"

def _label_tension(attraction):
    if attraction >= 75: return "High"
    if attraction >= 60: return "Medium-High"
    if attraction >= 45: return "Medium"
    return "Low"

def _label_recovery(repair):
    if repair >= 70: return "Fast"
    if repair >= 55: return "Medium"
    if repair >= 40: return "Slow"
    return "Very Slow"

def _long_term_score(I):
    return _clamp(I["stability"] - 0.35 * I["power_imbalance"] - 0.25 * I["friction"] + 0.25 * I["repair"])

def _label_long_term(x):
    if x >= 75: return "High"
    if x >= 55: return "Conditional"
    if x >= 40: return "Medium-Low"
    return "Low"


# ─── PERSONA BLOCK (Humanized v2) ───

# Traits used for bonding line selection
BONDING_TRAITS = [
    "BondingDepth", "ExclusivityNeed", "CommunicationClarity",
    "RepairCapacity", "AvoidanceDrive", "EmotionalSensitivity",
    "EmotionalMemory", "IntensityCharge",
]

BONDING_TRAIT_MAP = {
    "BondingDepth": "bonding_depth",
    "ExclusivityNeed": "exclusivity_need",
    "CommunicationClarity": "communication_clarity",
    "RepairCapacity": "repair_capacity",
    "AvoidanceDrive": "avoidance_drive",
    "EmotionalSensitivity": "emotional_sensitivity",
    "EmotionalMemory": "emotional_memory",
    "IntensityCharge": "intensity_charge",
}


def _build_bonding_lines(traits: dict, user_id: str, seed_base: str) -> list:
    """Pick 3 bonding lines from top trait buckets."""
    scored = [(k, traits[k], _bucket(traits[k])) for k in BONDING_TRAITS]
    scored.sort(key=lambda x: -x[1])

    lines = []
    for trait_key, val, bkt in scored:
        if len(lines) >= 3:
            break
        lib_key = f"{BONDING_TRAIT_MAP[trait_key]}_{bkt}"
        options = _LIB.get("persona", {}).get("bonding_lines", {}).get(lib_key, [])
        if options:
            seed = _make_seed(seed_base, user_id, "bonding", lib_key)
            lines.append(_pick_one(options, seed))
    return lines


def _build_stress_lines(attachment: str, seed_base: str, user_id: str, chart=None, forces=None, name="") -> list:
    """Build stress lines — chart-aware if data available, else fall back to templates."""
    if chart and forces and name:
        mechs = compute_mechanism_description(chart, forces, name)
        return mechs.get("stress_lines", [])
    # Fallback to generic templates
    options = _LIB.get("persona", {}).get("stress_lines", {}).get(attachment, [])
    if not options:
        return []
    lines = []
    for i, opt in enumerate(options[:3]):
        seed = _make_seed(seed_base, user_id, "stress", str(i))
        lines.append(_pick_one([opt] if isinstance(opt, str) else options, seed))
    seen = set()
    unique = []
    for l in lines:
        if l not in seen:
            seen.add(l)
            unique.append(l)
    return unique[:3]


def _build_bonding_lines(chart=None, forces=None, name="", seed_base="", user_id="") -> list:
    """Build bonding lines — chart-aware if data available."""
    if chart and forces and name:
        mechs = compute_mechanism_description(chart, forces, name)
        return mechs.get("bonding_lines", [])
    # Fallback
    options = _LIB.get("persona", {}).get("bonding_lines", [])
    if not options:
        return []
    lines = []
    for i in range(min(3, len(options))):
        seed = _make_seed(seed_base, user_id, "bond", str(i))
        lines.append(_pick_one(options, seed))
    return lines[:3]


def _build_attachment_line(attachment: str, seed_base: str, user_id: str) -> str:
    """Pick 1 attachment line."""
    options = _LIB.get("persona", {}).get("attachment_line", {}).get(attachment, [])
    if isinstance(options, str):
        return options
    if not options:
        return ""
    return _pick_one(options, _make_seed(seed_base, user_id, "attach"))


# ─── ATTRACTION BULLETS ───

def _attraction_bullet_keys(loop_type: str, structural_similarity: float) -> list:
    """Pick 1-2 attraction bullet set keys based on loop type."""
    keys = []
    if loop_type in ("pursuer_withdrawer", "hot_cold"):
        keys.append("complement_depth_space")
    elif loop_type in ("high_harmony", "over_structured"):
        keys.append("shared_rhythm")
    elif loop_type == "mirror_amplification":
        keys.append("mystery_pull")
    elif loop_type == "power_strain":
        keys.append("competence_respect")
    else:
        keys.append("growth_edge")

    if structural_similarity >= 70:
        if "stability_anchor" not in keys:
            keys.append("stability_anchor")
    elif structural_similarity <= 45:
        if "mystery_pull" not in keys:
            keys.append("mystery_pull")

    return keys[:2]


# ─── FULL RENDERER ───

def render_report(
    person_a: dict,  # {user_id, display_name, planet_force:{...}, pillars:{...}}
    person_b: dict,
    pair_indices: dict,  # {attraction, friction, stability, power_imbalance, repair, structural_similarity}
    match_type: str,
) -> dict:
    """
    Render the full PRISM interpretation report.
    Returns {report_markdown, report_json} — fully deterministic.
    """
    seed_base = _make_seed(INTERPRETATION_VERSION, person_a["user_id"], person_b["user_id"])
    I = pair_indices
    nameA = person_a["display_name"]
    nameB = person_b["display_name"]

    # --- Compute traits ---
    pf_a = {k: person_a["planet_force"].get(k, 50) for k in ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]}
    pf_b = {k: person_b["planet_force"].get(k, 50) for k in ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]}
    pil_a = {"intimacy": person_a["pillars"].get("intimacy", 50), "friendship": person_a["pillars"].get("friendship", 50), "collaboration": person_a["pillars"].get("collaboration", 50)}
    pil_b = {"intimacy": person_b["pillars"].get("intimacy", 50), "friendship": person_b["pillars"].get("friendship", 50), "collaboration": person_b["pillars"].get("collaboration", 50)}

    traits_a = compute_traits(pf_a, pil_a)
    traits_b = compute_traits(pf_b, pil_b)

    # --- Attachment ---
    attach_a = compute_attachment_label(traits_a)
    attach_b = compute_attachment_label(traits_b)

    # --- Loop type + polarity ---
    loop = compute_loop_type(I, traits_a, traits_b)
    loop_type = loop["type"]
    ctx = loop["ctx"]
    polarity = compute_polarity_key(I, ctx)

    # --- Score labels ---
    security = 0.60 * I["stability"] + 0.40 * I["repair"]
    lt_score = _long_term_score(I)

    # ═══ BUILD REPORT SECTIONS ═══
    sections = []

    # --- 1. Core Polarity ---
    pol_lines = _LIB["core_polarity"]["lines"].get(polarity, [])
    capstone_key_map = {
        "pursuer_withdrawer": "pursuer_withdrawer",
        "volatility": "hot_cold",
        "hot_cold": "hot_cold",
        "power_strain": "power_strain",
        "over_structured": "high_harmony",
        "high_harmony": "high_harmony",
        "mirror_amplification": "mirror_amplification",
        "low_signal": "low_signal",
    }
    capstone_key = capstone_key_map.get(loop_type, "low_signal")
    capstone_opts = _LIB["core_polarity"]["capstone"].get(capstone_key, [])
    capstone = _pick_one(capstone_opts, _make_seed(seed_base, "core_polarity", "capstone"))

    section_core = {
        "id": "core_polarity",
        "title": "How you two relax",
        "lines": [l.replace("{A}", nameA).replace("{B}", nameB) for l in pol_lines],
        "capstone": capstone.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_core)

    # --- 2. Psychological Core (Chart-aware mechanisms) ---
    chart_a = person_a.get("chart")
    chart_b = person_b.get("chart")
    bonding_a = _build_bonding_lines(chart=chart_a, forces=pf_a, name=nameA, seed_base=seed_base, user_id=person_a["user_id"])
    bonding_b = _build_bonding_lines(chart=chart_b, forces=pf_b, name=nameB, seed_base=seed_base, user_id=person_b["user_id"])
    stress_a = _build_stress_lines(attach_a, seed_base, person_a["user_id"], chart=chart_a, forces=pf_a, name=nameA)
    stress_b = _build_stress_lines(attach_b, seed_base, person_b["user_id"], chart=chart_b, forces=pf_b, name=nameB)
    attach_line_a = _build_attachment_line(attach_a, seed_base, person_a["user_id"])
    attach_line_b = _build_attachment_line(attach_b, seed_base, person_b["user_id"])

    section_psych = {
        "id": "psych_core",
        "title": "How each of you bonds (and stresses)",
        "persona_a": {
            "name": nameA,
            "bonding_lines": bonding_a,
            "stress_lines": stress_a,
            "attachment_line": attach_line_a,
            "attachment": attach_a,
        },
        "persona_b": {
            "name": nameB,
            "bonding_lines": bonding_b,
            "stress_lines": stress_b,
            "attachment_line": attach_line_b,
            "attachment": attach_b,
        },
    }
    sections.append(section_psych)

    # --- 2b. Chart Mechanisms (NEW — detailed per-person engine-level) ---
    mech_a = compute_mechanism_description(chart_a, pf_a, nameA) if chart_a else None
    mech_b = compute_mechanism_description(chart_b, pf_b, nameB) if chart_b else None

    if mech_a or mech_b:
        section_mechanisms = {
            "id": "mechanisms",
            "title": "How the system actually works",
            "persona_a": {
                "name": nameA,
                "core_mechanism": mech_a.get("core_mechanism", "") if mech_a else "",
            },
            "persona_b": {
                "name": nameB,
                "core_mechanism": mech_b.get("core_mechanism", "") if mech_b else "",
            },
        }
        sections.append(section_mechanisms)

    # --- 2c. Charge × Resilience Diagnostic (NEW) ---
    charge_val = I.get("charge", 50)
    resilience_val = I.get("resilience", 50)
    
    if charge_val >= 60 and resilience_val >= 60:
        cr_label = "High Charge, High Resilience"
        cr_desc = f"Electric energy inside a strong container. {nameA} and {nameB} generate real heat — and the structure holds it. This is rare. The risk is assuming the container is invincible."
        cr_move = "Test the limits deliberately, not accidentally. Introduce controlled intensity."
    elif charge_val >= 60 and resilience_val < 45:
        cr_label = "High Charge, Low Resilience"
        cr_desc = f"The ignition between {nameA} and {nameB} is real — but the structure can't hold it yet. Intensity will either forge the bond or shatter it."
        cr_move = "Build the container before testing the voltage. Ground rules first, fire second."
    elif charge_val < 35 and resilience_val >= 60:
        cr_label = "Low Charge, High Resilience"
        cr_desc = f"Strong container, low spark. {nameA} and {nameB} have the structure for something deep — but need to light it. Comfort without charge becomes stagnation."
        cr_move = "Introduce disruption. Plan something neither of you would normally do."
    elif charge_val < 35 and resilience_val < 45:
        cr_label = "Low Charge, Low Resilience"
        cr_desc = f"Low energy and fragile structure. This needs intentional investment from both sides, or it fades without either person noticing."
        cr_move = "Decide if this is worth building. If yes, start with small, consistent signals."
    else:
        cr_label = "Moderate Charge, Moderate Resilience"
        cr_desc = f"Neither explosive nor fragile. The dynamic between {nameA} and {nameB} has room to grow in either direction. What you invest determines what it becomes."
        cr_move = "Stay attentive. This is the zone where small choices compound."

    section_charge_resilience = {
        "id": "charge_resilience",
        "title": "Charge × Resilience",
        "label": cr_label,
        "charge": round(charge_val, 1),
        "resilience": round(resilience_val, 1),
        "description": cr_desc,
        "best_move": cr_move,
    }
    sections.append(section_charge_resilience)

    # --- 3. Friction Pattern ---
    fp_intro_opts = _LIB["friction_pattern"]["intro"]
    fp_intro = _pick_one(fp_intro_opts, _make_seed(seed_base, "friction_intro"))
    loop_steps = _LIB["loops"]["steps"].get(loop_type, [])
    loop_tagline = _LIB["loops"]["taglines"].get(loop_type, "")

    section_friction = {
        "id": "friction_pattern",
        "title": "The loop you'll accidentally repeat",
        "intro": fp_intro.replace("{A}", nameA).replace("{B}", nameB),
        "loop_type": loop_type,
        "steps": [s.replace("{A}", nameA).replace("{B}", nameB) for s in loop_steps],
        "tagline": loop_tagline.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_friction)

    # --- 4. Attraction ---
    at_intro = _pick_one(_LIB["attraction"]["intro"], _make_seed(seed_base, "attraction_intro"))
    at_bullet_keys = _attraction_bullet_keys(loop_type, I["structural_similarity"])
    at_bullets = []
    for bk in at_bullet_keys:
        bl = _LIB["attraction"]["bullets"].get(bk, [])
        at_bullets.extend(bl)
    at_capstone = _pick_one(_LIB["attraction"].get("capstone", [""]), _make_seed(seed_base, "attraction_capstone"))
    mag_bucket = "high" if I["attraction"] >= 70 else ("medium" if I["attraction"] >= 55 else "low")
    mag_bullets = _LIB["attraction"]["magnetism_bullets"].get(mag_bucket, [])
    at_warning = _pick_one(_LIB["attraction"]["warning"], _make_seed(seed_base, "attraction_warning"))

    section_attraction = {
        "id": "attraction",
        "title": "What the attraction is actually about",
        "intro": at_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in at_bullets],
        "capstone": at_capstone.replace("{A}", nameA).replace("{B}", nameB) if at_capstone else "",
        "magnetism_bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in mag_bullets],
        "warning": at_warning.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_attraction)

    # --- 5. Scores (with Charge + Resilience) ---
    section_scores = {
        "id": "scores",
        "title": "Quick read",
        "security": _label_security(security),
        "tension": _label_tension(I["attraction"]),
        "long_term": _label_long_term(lt_score),
        "recovery": _label_recovery(I["repair"]),
        "charge": "High" if charge_val >= 65 else "Moderate" if charge_val >= 40 else "Low",
        "resilience": "High" if resilience_val >= 65 else "Moderate" if resilience_val >= 40 else "Low",
        "raw": {
            "security": round(security, 1),
            "long_term": round(lt_score, 1),
            "charge": round(charge_val, 1),
            "resilience": round(resilience_val, 1),
        }
    }
    sections.append(section_scores)

    # --- 6. Make It Work ---
    miw_intro = _pick_one(_LIB["make_it_work"]["intro"], _make_seed(seed_base, "miw_intro"))
    miw_bullets = _LIB["make_it_work"]["bullets"].get(loop_type, _LIB["make_it_work"]["bullets"].get("low_signal", []))
    miw_capstone = _pick_one(_LIB["make_it_work"]["capstone"], _make_seed(seed_base, "miw_capstone"))

    section_work = {
        "id": "make_it_work",
        "title": "If you want it to work, do this",
        "intro": miw_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in miw_bullets],
        "capstone": miw_capstone.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_work)

    # --- 7. Breaks It ---
    bi_intro = _pick_one(_LIB["breaks_it"]["intro"], _make_seed(seed_base, "bi_intro"))
    bi_bullets = _LIB["breaks_it"]["bullets"].get(loop_type, _LIB["breaks_it"]["bullets"].get("low_signal", []))
    bi_capstone_opts = _LIB["breaks_it"]["capstone"].get(loop_type, _LIB["breaks_it"]["capstone"].get("low_signal", [""]))
    if isinstance(bi_capstone_opts, list):
        bi_capstone = _pick_one(bi_capstone_opts, _make_seed(seed_base, "bi_capstone"))
    else:
        bi_capstone = bi_capstone_opts

    section_break = {
        "id": "breaks_it",
        "title": "The fastest way this dies",
        "intro": bi_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in bi_bullets],
        "capstone": bi_capstone.replace("{A}", nameA).replace("{B}", nameB) if bi_capstone else "",
    }
    sections.append(section_break)

    # --- 8. Uneven Ground ---
    # Determine power dynamic key from traits
    ctrl_a = traits_a["ControlThroughStructure"]
    ctrl_b = traits_b["ControlThroughStructure"]
    space_a = traits_a["ControlThroughSpace"]
    space_b = traits_b["ControlThroughSpace"]

    pd_key = "mutual_stability"
    if abs(ctrl_a - space_b) >= 20 or abs(ctrl_b - space_a) >= 20:
        pd_key = "structure_vs_space"
    elif max(ctrl_a, ctrl_b) >= 60 and max(space_a, space_b) >= 60:
        pd_key = "control_vs_escape"
    elif abs(traits_a["CommunicationClarity"] - traits_b["CommunicationClarity"]) >= 20:
        pd_key = "direct_vs_avoidant"
    elif I["structural_similarity"] <= 50:
        pd_key = "mutual_drift"

    pd_lines = _LIB.get("power_dynamic", {}).get("lines", {}).get(pd_key, [])
    pd_unstruct_intro_opts = _LIB.get("power_dynamic", {}).get("if_unstructured_intro", [])
    pd_unstruct_intro = _pick_one(pd_unstruct_intro_opts, _make_seed(seed_base, "pd_intro")) if pd_unstruct_intro_opts else ""

    # Pick unstructured bullets key
    pd_ub_keys = list(_LIB.get("power_dynamic", {}).get("if_unstructured_bullets", {}).keys())
    pd_ub_key = pd_ub_keys[0] if pd_ub_keys else ""
    if pd_key in ("structure_vs_space", "control_vs_escape"):
        pd_ub_key = "control_escape"
    elif pd_key == "direct_vs_avoidant":
        pd_ub_key = "structure_flow"
    elif pd_key == "mutual_drift":
        pd_ub_key = "drift"
    elif I["structural_similarity"] >= 70:
        pd_ub_key = "mirror"
    pd_unstruct_bullets = _LIB.get("power_dynamic", {}).get("if_unstructured_bullets", {}).get(pd_ub_key, [])

    section_power = {
        "id": "power_dynamic",
        "title": "Who ends up carrying it",
        "lines": [l.replace("{A}", nameA).replace("{B}", nameB) for l in pd_lines] if isinstance(pd_lines, list) else [],
        "if_unstructured_intro": pd_unstruct_intro.replace("{A}", nameA).replace("{B}", nameB) if pd_unstruct_intro else "",
        "if_unstructured_bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in pd_unstruct_bullets] if isinstance(pd_unstruct_bullets, list) else [],
    }
    sections.append(section_power)

    # --- 9. Honest Read (enriched with Charge × Resilience) ---
    hr_intro_opts = _LIB.get("honest_read", {}).get("intro", [])
    hr_intro = _pick_one(hr_intro_opts, _make_seed(seed_base, "hr_intro")) if hr_intro_opts else ""

    hr_bullet_key = "drift"
    if charge_val >= 60 and resilience_val < 45:
        hr_bullet_key = "charged_unstable"
    elif charge_val >= 55 and I["friction"] >= 55:
        hr_bullet_key = "charged_unstable"
    elif I["stability"] >= 65 and charge_val <= 35:
        hr_bullet_key = "stable_low_spark"
    elif security >= 75 and I["friction"] <= 45:
        hr_bullet_key = "high_harmony"
    elif I["power_imbalance"] >= 55:
        hr_bullet_key = "power_strain"

    hr_bullets = _LIB.get("honest_read", {}).get("bullets", {}).get(hr_bullet_key, [])
    hr_closer_opts = _LIB.get("honest_read", {}).get("closer", [])
    hr_closer = _pick_one(hr_closer_opts, _make_seed(seed_base, "hr_closer")) if hr_closer_opts else ""

    section_honest = {
        "id": "honest_read",
        "title": "The honest read",
        "intro": hr_intro.replace("{A}", nameA).replace("{B}", nameB) if hr_intro else "",
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in hr_bullets] if isinstance(hr_bullets, list) else [],
        "closer": hr_closer.replace("{A}", nameA).replace("{B}", nameB) if hr_closer else "",
    }
    sections.append(section_honest)

    # --- 10. One-Line Truth ---
    olt_key = polarity if polarity != "low_signal_drift" else "low_signal"
    olt_lines = _LIB.get("one_line_truth", {}).get("lines", {}).get(olt_key, [])
    olt = _pick_one(olt_lines, _make_seed(seed_base, "one_line_truth")) if olt_lines else ""

    section_truth = {
        "id": "one_line_truth",
        "title": "One-line truth",
        "line": olt.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_truth)

    # ═══ BUILD MARKDOWN ═══
    md_lines = []
    # Title
    md_lines.append(f"# {nameA} x {nameB}")
    md_lines.append("")
    md_lines.append("Core Mechanics + Psychological Profile + Attachment Map")
    md_lines.append("")
    md_lines.append("---")
    md_lines.append("")

    for sec in sections:
        md_lines.append(f"## {sec['title']}")
        md_lines.append("")

        if sec["id"] == "core_polarity":
            for l in sec["lines"]:
                md_lines.append(l)
            md_lines.append("")
            if sec["capstone"]:
                md_lines.append(f"*{sec['capstone']}*")
            md_lines.append("")

        elif sec["id"] == "psych_core":
            for who_key in ["persona_a", "persona_b"]:
                p = sec[who_key]
                md_lines.append(f"### {p['name']}")
                md_lines.append("")
                for b in p.get("bonding_lines", []):
                    md_lines.append(f"- {b}")
                md_lines.append("")
                if p.get("stress_lines"):
                    md_lines.append("Under stress:")
                    for sl in p["stress_lines"]:
                        md_lines.append(f"- {sl}")
                md_lines.append("")
                if p.get("attachment_line"):
                    md_lines.append(f"*{p['attachment_line']}*")
                md_lines.append("")

        elif sec["id"] == "friction_pattern":
            md_lines.append(sec["intro"])
            md_lines.append("")
            for i, step in enumerate(sec["steps"], 1):
                md_lines.append(f"{i}. {step}")
            md_lines.append("")
            if sec["tagline"]:
                md_lines.append(f"*{sec['tagline']}*")
            md_lines.append("")

        elif sec["id"] == "attraction":
            md_lines.append(sec["intro"])
            md_lines.append("")
            for b in sec["bullets"]:
                md_lines.append(f"- {b}")
            if sec["capstone"]:
                md_lines.append("")
                md_lines.append(sec["capstone"])
            md_lines.append("")
            if sec["magnetism_bullets"]:
                for mb in sec["magnetism_bullets"]:
                    md_lines.append(f"- {mb}")
            if sec["warning"]:
                md_lines.append("")
                md_lines.append(f"**{sec['warning']}**")
            md_lines.append("")

        elif sec["id"] == "scores":
            md_lines.append(f"- Emotional Security: **{sec['security']}**")
            md_lines.append(f"- Sexual Tension: **{sec['tension']}**")
            md_lines.append(f"- Long-term Stability: **{sec['long_term']}**")
            md_lines.append(f"- Conflict Recovery Speed: **{sec['recovery']}**")
            md_lines.append("")

        elif sec["id"] in ("make_it_work", "breaks_it"):
            if sec.get("intro"):
                md_lines.append(sec["intro"])
                md_lines.append("")
            for b in sec.get("bullets", []):
                md_lines.append(f"- {b}")
            if sec.get("capstone"):
                md_lines.append("")
                md_lines.append(f"*{sec['capstone']}*")
            md_lines.append("")

        elif sec["id"] == "power_dynamic":
            for l in sec.get("lines", []):
                md_lines.append(l)
            if sec.get("if_unstructured_intro"):
                md_lines.append("")
                md_lines.append(sec["if_unstructured_intro"])
                for b in sec.get("if_unstructured_bullets", []):
                    md_lines.append(f"- {b}")
            md_lines.append("")

        elif sec["id"] == "honest_read":
            if sec.get("intro"):
                md_lines.append(sec["intro"])
                md_lines.append("")
            for b in sec.get("bullets", []):
                md_lines.append(f"- {b}")
            if sec.get("closer"):
                md_lines.append("")
                md_lines.append(f"*{sec['closer']}*")
            md_lines.append("")

        elif sec["id"] == "one_line_truth":
            if sec.get("line"):
                md_lines.append(f"> {sec['line']}")
            md_lines.append("")

        md_lines.append("---")
        md_lines.append("")

    report_md = "\n".join(md_lines)

    # ═══ REPORT JSON ═══
    report_json = {
        "interpretation_version": INTERPRETATION_VERSION,
        "user_a": person_a["user_id"],
        "user_b": person_b["user_id"],
        "match_type": match_type,
        "traits_a": {k: round(v, 2) for k, v in traits_a.items()},
        "traits_b": {k: round(v, 2) for k, v in traits_b.items()},
        "attachment_a": attach_a,
        "attachment_b": attach_b,
        "loop_type": loop_type,
        "polarity_key": polarity,
        "sections": sections,
    }

    return {
        "report_markdown": report_md,
        "report_json": report_json,
    }
