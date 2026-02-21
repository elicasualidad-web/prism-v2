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

    # First-match wins
    if intimacy_gap >= 20 and autonomy_gap >= 20 and I["friction"] >= 55 and I["repair"] <= 60:
        return {"type": "pursuer_withdrawer", "ctx": ctx}
    if I["friction"] >= 70 and I["repair"] <= 55:
        return {"type": "volatility", "ctx": ctx}

    security = 0.60 * I["stability"] + 0.40 * I["repair"]
    if I["attraction"] >= 70 and security <= 60 and I["structural_similarity"] <= 60:
        return {"type": "hot_cold", "ctx": ctx}
    if I["power_imbalance"] >= 60 and I["friction"] >= 55:
        return {"type": "power_strain", "ctx": ctx}
    if security >= 70 and I["attraction"] <= 55:
        return {"type": "over_structured", "ctx": ctx}
    if security >= 75 and I["friction"] <= 45 and I["repair"] >= 65:
        return {"type": "high_harmony", "ctx": ctx}
    if I["structural_similarity"] >= 80 and I["friction"] >= 60:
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


# ─── PERSONA BLOCK ───

TRAIT_KEYS = [
    "BondingDepth", "ExclusivityNeed", "EmotionalSensitivity", "EmotionalMemory",
    "ConfrontationDrive", "AvoidanceDrive", "AutonomyNeed",
    "CommunicationClarity", "RepairCapacity", "IntensityCharge",
]

TRAIT_LIB_MAP = {
    "BondingDepth": "bonding_depth",
    "ExclusivityNeed": "exclusivity_need",
    "EmotionalSensitivity": "emotional_sensitivity",
    "EmotionalMemory": "emotional_memory",
    "ConfrontationDrive": "confrontation_drive",
    "AvoidanceDrive": "avoidance_drive",
    "AutonomyNeed": "autonomy_need",
    "CommunicationClarity": "communication_clarity",
    "RepairCapacity": "repair_capacity",
    "IntensityCharge": "intensity_charge",
}

# Contradiction pairs — if trait X is high, don't include trait Y low
CONTRADICTIONS = {
    ("CommunicationClarity", "high"): [("CommunicationClarity", "low")],
    ("CommunicationClarity", "low"): [("CommunicationClarity", "high")],
    ("AvoidanceDrive", "high"): [("BondingDepth", "high")],
    ("ConfrontationDrive", "high"): [("AvoidanceDrive", "high")],
}


def _build_persona_bullets(traits: dict, user_id: str, seed_base: str) -> list:
    """Pick 5 persona bullets: top 3 high traits + 2 medium traits."""
    scored = [(k, traits[k], _bucket(traits[k])) for k in TRAIT_KEYS]
    highs = [(k, v, b) for k, v, b in scored if b == "high"]
    mediums = [(k, v, b) for k, v, b in scored if b == "medium"]

    # Sort by value desc for determinism
    highs.sort(key=lambda x: -x[1])
    mediums.sort(key=lambda x: -x[1])

    selected = highs[:3]
    remaining = 5 - len(selected)
    selected += mediums[:remaining]

    # If still not 5, fill with lows
    if len(selected) < 5:
        lows = [(k, v, b) for k, v, b in scored if b == "low"]
        lows.sort(key=lambda x: -x[1])
        selected += lows[:5 - len(selected)]

    # Build selected set for contradiction check
    selected_set = {(k, b) for k, _, b in selected}

    bullets = []
    for trait_key, val, bkt in selected[:5]:
        # Contradiction check
        contras = CONTRADICTIONS.get((trait_key, bkt), [])
        skip = any(c in selected_set for c in contras)
        if skip:
            continue

        lib_key = f"{TRAIT_LIB_MAP[trait_key]}_{bkt}"
        options = _LIB.get("persona", {}).get("bullets", {}).get(lib_key, [])
        if options:
            seed = _make_seed(seed_base, user_id, "persona", lib_key)
            bullets.append(_pick_one(options, seed))

    return bullets[:5]


def _build_threat_bullets(attachment: str, seed_base: str) -> list:
    """Select threat bullets by attachment type."""
    sets = _RULES.get("persona", {}).get("threat_bullets_by_attachment", {}).get(attachment, [])
    if not sets:
        return []
    seed = _make_seed(seed_base, "threat", attachment)
    chosen_set = _pick_one(sets, seed)
    bullets = _LIB.get("persona", {}).get("when_threatened_bullets", {}).get(chosen_set, [])
    return bullets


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
        "title": "Core Polarity",
        "lines": [l.replace("{A}", nameA).replace("{B}", nameB) for l in pol_lines],
        "capstone": capstone.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_core)

    # --- 2. Psychological Core (Persona A + B) ---
    bullets_a = _build_persona_bullets(traits_a, person_a["user_id"], seed_base)
    bullets_b = _build_persona_bullets(traits_b, person_b["user_id"], seed_base)
    threat_a = _build_threat_bullets(attach_a, seed_base + ":" + person_a["user_id"])
    threat_b = _build_threat_bullets(attach_b, seed_base + ":" + person_b["user_id"])

    section_psych = {
        "id": "psych_core",
        "title": "Psychological Core",
        "persona_a": {
            "name": nameA,
            "bullets": bullets_a,
            "attachment": attach_a,
            "attachment_description": ATTACHMENT_DISPLAY.get(attach_a, ""),
            "threat_bullets": threat_a,
        },
        "persona_b": {
            "name": nameB,
            "bullets": bullets_b,
            "attachment": attach_b,
            "attachment_description": ATTACHMENT_DISPLAY.get(attach_b, ""),
            "threat_bullets": threat_b,
        },
    }
    sections.append(section_psych)

    # --- 3. Friction Pattern ---
    fp_intro_opts = _LIB["friction_pattern"]["intro"]
    fp_intro = _pick_one(fp_intro_opts, _make_seed(seed_base, "friction_intro"))
    loop_steps = _LIB["loops"]["steps"].get(loop_type, [])
    loop_tagline = _LIB["loops"]["taglines"].get(loop_type, "")

    section_friction = {
        "id": "friction_pattern",
        "title": "Core Friction Pattern",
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
        "title": "Where Attraction Comes From",
        "intro": at_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in at_bullets],
        "capstone": at_capstone.replace("{A}", nameA).replace("{B}", nameB) if at_capstone else "",
        "magnetism_bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in mag_bullets],
        "warning": at_warning.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_attraction)

    # --- 5. Scores ---
    section_scores = {
        "id": "scores",
        "title": "Attachment Compatibility Score",
        "security": _label_security(security),
        "tension": _label_tension(I["attraction"]),
        "long_term": _label_long_term(lt_score),
        "recovery": _label_recovery(I["repair"]),
        "raw": {
            "security": round(security, 1),
            "long_term": round(lt_score, 1),
        }
    }
    sections.append(section_scores)

    # --- 6. Make It Work ---
    miw_intro = _pick_one(_LIB["make_it_work"]["intro"], _make_seed(seed_base, "miw_intro"))
    miw_bullets = _LIB["make_it_work"]["bullets"].get(loop_type, _LIB["make_it_work"]["bullets"].get("low_signal", []))
    miw_capstone = _pick_one(_LIB["make_it_work"]["capstone"], _make_seed(seed_base, "miw_capstone"))

    section_work = {
        "id": "make_it_work",
        "title": "What Makes It Work",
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
        "title": "What Breaks It",
        "intro": bi_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in bi_bullets],
        "capstone": bi_capstone.replace("{A}", nameA).replace("{B}", nameB) if bi_capstone else "",
    }
    sections.append(section_break)

    # --- 8. Power Dynamic ---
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
        "title": "Power Dynamic",
        "lines": [l.replace("{A}", nameA).replace("{B}", nameB) for l in pd_lines] if isinstance(pd_lines, list) else [],
        "if_unstructured_intro": pd_unstruct_intro.replace("{A}", nameA).replace("{B}", nameB) if pd_unstruct_intro else "",
        "if_unstructured_bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in pd_unstruct_bullets] if isinstance(pd_unstruct_bullets, list) else [],
    }
    sections.append(section_power)

    # --- 9. Honest Read ---
    hr_intro_opts = _LIB.get("honest_read", {}).get("intro", [])
    hr_intro = _pick_one(hr_intro_opts, _make_seed(seed_base, "hr_intro")) if hr_intro_opts else ""

    # Determine honest read bullet key
    hr_bullet_key = "drift"
    if I["friction"] >= 55 and I["attraction"] >= 65:
        hr_bullet_key = "charged_unstable"
    elif I["stability"] >= 65 and I["attraction"] <= 55:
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
        "title": "Brutally Honest Read",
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
        "title": "One-Line Truth",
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
                for b in p["bullets"]:
                    md_lines.append(f"- {b}")
                md_lines.append("")
                md_lines.append(f"**Attachment tendency:** {p['attachment_description']}")
                md_lines.append("")
                if p["threat_bullets"]:
                    md_lines.append("**When threatened:**")
                    for tb in p["threat_bullets"]:
                        md_lines.append(f"- {tb}")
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
