"""
Jyotish Synastry Reading Engine
Generates a classical Vedic astrology compatibility reading from two charts.
Style: psychological, karmic, short declarative sentences.
"""

from jyotish_reading import (
    SIGN_NAMES, SUN_SIGN, MOON_SIGN, NAKSHATRAS, DOMINANT_PLANET,
    get_nakshatra_index, get_dominant_from_forces
)

# ── Planetary Pair Archetypes ───────────────────────────────────────────────────
PLANETARY_PAIR = {
    ("Saturn", "Rahu"):   { "axis": "Structure ↔ Freedom",   "teacher": "Saturn", "mover": "Rahu",  "gift": "grounding meets reinvention", "risk": "control meets restlessness" },
    ("Rahu", "Saturn"):   { "axis": "Freedom ↔ Structure",   "teacher": "Saturn", "mover": "Rahu",  "gift": "reinvention meets grounding", "risk": "restlessness meets control" },
    ("Sun",  "Moon"):     { "axis": "Purpose ↔ Feeling",     "teacher": "Sun",    "mover": "Moon",  "gift": "clarity meets sensitivity",   "risk": "authority meets emotional fluctuation" },
    ("Moon", "Sun"):      { "axis": "Feeling ↔ Purpose",     "teacher": "Sun",    "mover": "Moon",  "gift": "sensitivity meets direction",  "risk": "emotional need meets fixed purpose" },
    ("Saturn", "Venus"):  { "axis": "Endurance ↔ Harmony",   "teacher": "Saturn", "mover": "Venus", "gift": "structure meets beauty",       "risk": "discipline meets softness" },
    ("Venus",  "Saturn"): { "axis": "Harmony ↔ Endurance",   "teacher": "Saturn", "mover": "Venus", "gift": "beauty meets endurance",       "risk": "softness meets rigidity" },
    ("Jupiter","Rahu"):   { "axis": "Wisdom ↔ Ambition",     "teacher": "Jupiter","mover": "Rahu",  "gift": "meaning meets drive",          "risk": "tradition meets disruption" },
    ("Rahu", "Jupiter"):  { "axis": "Ambition ↔ Wisdom",     "teacher": "Jupiter","mover": "Rahu",  "gift": "drive meets wisdom",           "risk": "disruption meets tradition" },
    ("Mars",  "Mercury"): { "axis": "Action ↔ Analysis",     "teacher": "Mars",   "mover": "Mercury","gift": "force meets precision",        "risk": "impulse meets overthinking" },
    ("Mercury","Mars"):   { "axis": "Analysis ↔ Action",     "teacher": "Mars",   "mover": "Mercury","gift": "precision meets force",        "risk": "overthinking meets impulse" },
    ("Sun",  "Saturn"):   { "axis": "Authority ↔ Discipline","teacher": "Saturn", "mover": "Sun",   "gift": "vision meets endurance",       "risk": "ego meets restriction" },
    ("Saturn","Sun"):     { "axis": "Discipline ↔ Authority","teacher": "Saturn", "mover": "Sun",   "gift": "endurance meets vision",       "risk": "restriction meets pride" },
    ("Moon", "Rahu"):     { "axis": "Feeling ↔ Disruption",  "teacher": "Rahu",   "mover": "Moon",  "gift": "sensitivity meets innovation", "risk": "emotional need meets instability" },
    ("Rahu", "Moon"):     { "axis": "Disruption ↔ Feeling",  "teacher": "Rahu",   "mover": "Moon",  "gift": "innovation meets sensitivity", "risk": "instability meets emotional need" },
    ("Venus", "Rahu"):    { "axis": "Harmony ↔ Freedom",     "teacher": "Rahu",   "mover": "Venus", "gift": "beauty meets liberation",      "risk": "harmony meets chaos" },
    ("Rahu",  "Venus"):   { "axis": "Freedom ↔ Harmony",     "teacher": "Rahu",   "mover": "Venus", "gift": "liberation meets beauty",      "risk": "chaos meets harmony" },
}

def _get_planetary_pair(dom_a, dom_b):
    return PLANETARY_PAIR.get((dom_a, dom_b)) or {
        "axis": f"{dom_a} ↔ {dom_b}",
        "teacher": dom_a, "mover": dom_b,
        "gift": "different energies that can complement",
        "risk": "different energies that can clash if unrespected"
    }

# ── Moon Sign Pair Dynamics ─────────────────────────────────────────────────────
def _moon_pair_dynamic(moon_a, moon_b):
    if moon_a == moon_b:
        return {
            "shared": True,
            "description": f"Both carry {moon_a} Moon influence. This creates powerful emotional resonance — a shared baseline of what 'normal' feels like.",
            "risk": "The same blind spots may amplify. Neither automatically corrects the other's emotional pattern.",
            "gift": "Instant emotional recognition. Less translation needed.",
        }
    # Element pairing
    elem_a = SUN_SIGN.get(moon_a, {}).get("element", "")
    elem_b = SUN_SIGN.get(moon_b, {}).get("element", "")
    pairs = {
        ("Air",   "Water"): "Air seeks lightness. Water seeks depth. Communication can bridge this — or widen it.",
        ("Fire",  "Air"):   "Fire acts. Air deliberates. This creates momentum if timed well, friction if out of sync.",
        ("Fire",  "Water"): "Fire asserts. Water absorbs. The intensity can feel nourishing or overwhelming depending on direction.",
        ("Earth", "Air"):   "Earth grounds. Air circulates. Stability meets variety — each needs what the other holds.",
        ("Earth", "Water"): "Earth holds. Water flows. This can create deep nourishment or emotional stagnation.",
        ("Earth", "Fire"):  "Earth endures. Fire transforms. A slow system meets a fast one.",
        ("Water", "Air"):   "Water needs depth. Air needs movement. Connection requires deliberate translation.",
        ("Air",   "Fire"):  "Air fans fire. Fire gives air direction. This pair can ignite each other.",
        ("Water", "Fire"):  "Water softens. Fire sharpens. Each can heal or wound the other.",
        ("Air",   "Earth"): "Air moves. Earth stays. Both are needed — but the pace must be negotiated.",
    }
    desc = pairs.get((elem_a, elem_b)) or pairs.get((elem_b, elem_a)) or "Different emotional baselines. Understanding requires explicit communication."
    return {
        "shared": False,
        "description": desc,
        "gift": f"{moon_a} Moon and {moon_b} Moon bring different emotional textures to the same space.",
        "risk": "What feels 'normal' emotionally will differ. Neither is wrong — both need naming.",
    }

# ── Nakshatra Pair ──────────────────────────────────────────────────────────────
def _nakshatra_pair(nk_a, nk_b, name_a, name_b):
    ruler_a = nk_a["ruler"]
    ruler_b = nk_b["ruler"]

    if nk_a["name"] == nk_b["name"]:
        return {
            "dynamic": "Same Nakshatra",
            "description": f"Both carry {nk_a['name']} energy. This creates immediate kinship — but also shared vulnerabilities.",
            "core_tension": f"{nk_a['core_sentence']} — both said simultaneously.",
            "gift": "Instant recognition of each other's core need.",
            "risk": f"Shared shadow: {nk_a['shadow'][0]}",
        }

    tension_map = {
        ("Rahu", "Saturn"): f"{name_a}'s {nk_a['name']} needs: {nk_a['core_sentence']}\n{name_b}'s {nk_b['name']} needs: {nk_b['core_sentence']}\n\nWhen structure becomes pressure,\n{nk_a['name']} withdraws.\nWhen withdrawal appears,\nSaturn tightens.",
        ("Saturn", "Rahu"): f"{name_a}'s {nk_a['name']} holds the line.\n{name_b}'s {nk_b['name']} needs room to move.\n\nThis is the teacher–wind dynamic.\n{name_a} grounds.\n{name_b} circulates.",
        ("Ketu", "Rahu"):   f"Ketu and Rahu axis — karmic polarity.\n{name_a} tends toward detachment.\n{name_b} tends toward obsession.\nOne lets go. The other grasps.",
    }

    key = (ruler_a, ruler_b)
    tension = tension_map.get(key, f"{name_a}'s {nk_a['name']} ({ruler_a}): {nk_a['core_sentence']}\n{name_b}'s {nk_b['name']} ({ruler_b}): {nk_b['core_sentence']}")

    return {
        "dynamic": f"{nk_a['name']} vs {nk_b['name']}",
        "description": tension,
        "gift": f"Different survival strategies that can become complementary.",
        "risk": f"Neither's core need automatically visible to the other.",
    }


def render_jyotish_synastry(chart_a, chart_b, forces_a, forces_b, name_a, name_b, lang="en"):
    """
    Generate a Jyotish synastry reading for two people.
    """
    first_a = name_a.split()[0] if name_a else "Person A"
    first_b = name_b.split()[0] if name_b else "Person B"

    d1_a = chart_a.get("D1", {})
    d1_b = chart_b.get("D1", {})

    sun_idx_a   = d1_a.get("Sun",  {}).get("sign", 0)
    moon_idx_a  = d1_a.get("Moon", {}).get("sign", 6)
    moon_lon_a  = d1_a.get("Moon", {}).get("longitude", 180)
    sun_idx_b   = d1_b.get("Sun",  {}).get("sign", 2)
    moon_idx_b  = d1_b.get("Moon", {}).get("sign", 6)
    moon_lon_b  = d1_b.get("Moon", {}).get("longitude", 200)

    sun_a   = SIGN_NAMES[sun_idx_a % 12]
    moon_a  = SIGN_NAMES[moon_idx_a % 12]
    sun_b   = SIGN_NAMES[sun_idx_b % 12]
    moon_b  = SIGN_NAMES[moon_idx_b % 12]
    nk_a    = NAKSHATRAS.get(get_nakshatra_index(moon_lon_a), NAKSHATRAS[14])
    nk_b    = NAKSHATRAS.get(get_nakshatra_index(moon_lon_b), NAKSHATRAS[14])
    dom_a   = get_dominant_from_forces(forces_a)
    dom_b   = get_dominant_from_forces(forces_b)

    sun_data_a  = SUN_SIGN.get(sun_a,  SUN_SIGN["Aries"])
    sun_data_b  = SUN_SIGN.get(sun_b,  SUN_SIGN["Gemini"])
    dom_data_a  = DOMINANT_PLANET.get(dom_a, DOMINANT_PLANET["Saturn"])
    dom_data_b  = DOMINANT_PLANET.get(dom_b, DOMINANT_PLANET["Rahu"])
    planet_pair = _get_planetary_pair(dom_a, dom_b)
    moon_pair   = _moon_pair_dynamic(moon_a, moon_b)
    nk_pair     = _nakshatra_pair(nk_a, nk_b, first_a, first_b)

    # ── Section 1: Core Synastry Signature ──────────────────────────────────────
    core_sig = {
        "title": "Core Synastry Signature",
        "person_a": { "name": first_a, "tone": f"{dom_a} tone ({dom_data_a['tone']})", "sun": sun_a, "moon": moon_a, "nakshatra": nk_a["name"] },
        "person_b": { "name": first_b, "tone": f"{dom_b} tone ({dom_data_b['tone']})", "sun": sun_b, "moon": moon_b, "nakshatra": nk_b["name"] },
        "core_axis": planet_pair["axis"],
        "pairing_type": "philosophical pairing" if dom_a in ("Saturn", "Sun") or dom_b in ("Saturn", "Sun") else "dynamic pairing",
        "opening": "This is not a soft pairing.\nIt is a pairing of distinct forces.",
    }

    # ── Section 2: Identity Layer (Sun–Sun) ─────────────────────────────────────
    identity_section = {
        "title": "Identity Layer — Solar Dynamics",
        "person_a_solar": { "name": first_a, "sign": sun_a, "carries": sun_data_a["traits"][:3], "element": sun_data_a.get("element", "") },
        "person_b_solar": { "name": first_b, "sign": sun_b, "carries": sun_data_b["traits"][:3], "element": sun_data_b.get("element", "") },
        "dynamic_aligned": f"{first_a} brings: {sun_data_a['identity_tied_to']}.\n{first_b} brings: {sun_data_b['identity_tied_to']}.\n\nWhen aligned: different strengths serve a shared direction.",
        "dynamic_misaligned": f"When misaligned:\n{first_a} may feel {sun_data_b['struggles'][0].lower()} as a threat.\n{first_b} may feel {sun_data_a['struggles'][0].lower()} as restriction.",
    }

    # ── Section 3: Moon Layer ───────────────────────────────────────────────────
    moon_section = {
        "title": "Moon Layer — Emotional Core",
        "shared": moon_pair["shared"],
        "description": moon_pair["description"],
        "gift": moon_pair["gift"],
        "risk": moon_pair["risk"],
        "person_a_style": { "name": first_a, "moon": moon_a, "conflict_style": MOON_SIGN.get(moon_a, {}).get("conflict_style", "") },
        "person_b_style": { "name": first_b, "moon": moon_b, "conflict_style": MOON_SIGN.get(moon_b, {}).get("conflict_style", "") },
        "synthesis": f"{first_a}: {MOON_SIGN.get(moon_a, {}).get('conflict_style', 'processes inward')}.\n{first_b}: {MOON_SIGN.get(moon_b, {}).get('conflict_style', 'processes outward')}.\n\nSame goal — different strategy." if not moon_pair["shared"] else f"Shared Moon in {moon_a}. Both feel it the same way. This is rare and significant.",
    }

    # ── Section 4: Nakshatra Dynamic ────────────────────────────────────────────
    nakshatra_section = {
        "title": f"Nakshatra Dynamic — {nk_pair['dynamic']}",
        "description": nk_pair["description"],
        "gift": nk_pair["gift"],
        "risk": nk_pair["risk"],
    }

    # ── Section 5: Planetary Axis ────────────────────────────────────────────────
    axis_section = {
        "title": f"Planetary Axis — {planet_pair['axis']}",
        "person_a_planet": { "name": first_a, "dominant": dom_a, "brings": dom_data_a["gives"][:3] },
        "person_b_planet": { "name": first_b, "dominant": dom_b, "brings": dom_data_b["gives"][:3] },
        "gift": f"This is the {planet_pair['gift']}.\nIf respected: {dom_a} and {dom_b} become complementary.",
        "risk": f"If threatened: {planet_pair['risk']}.",
        "metaphor": f"{first_a} holds direction.\n{first_b} tests direction." if dom_data_a["tone"].startswith("authority") else f"{first_a} grounds.\n{first_b} circulates.",
    }

    # ── Section 6: Psychological Architecture ───────────────────────────────────
    psych_section = {
        "title": "Psychological Architecture of the Pair",
        "person_a": { "name": first_a, "style": sun_data_a["traits"][0], "blind_spot": sun_data_a["struggles"][0] },
        "person_b": { "name": first_b, "style": sun_data_b["traits"][0], "blind_spot": sun_data_b["struggles"][0] },
        "core_risk": f"Their nervous systems regulate differently.\n\n{first_a} responds to pressure with: {dom_data_a['challenges'][0].split(',')[0]}.\n{first_b} responds to pressure with: {dom_data_b['challenges'][0].split(',')[0]}.",
        "loop": f"{first_a} pushes clarity.\n{first_b} feels compressed.\n{first_b} drifts.\n{first_a} feels instability.\n\nNeither is wrong.\nBut this loop must be named.",
    }

    # ── Section 7: Shadow Interaction ───────────────────────────────────────────
    shadow_section = {
        "title": "Shadow Interaction",
        "person_a_shadow": { "name": first_a, "pattern": dom_data_a["challenges"][0] },
        "person_b_shadow": { "name": first_b, "pattern": dom_data_b["challenges"][0] },
        "combined_shadow": "Not explosion.\nDistance.",
        "warning": f"When unintegrated:\n{first_a} may {dom_data_a['challenges'][0].lower()}.\n{first_b} may {dom_data_b['challenges'][0].lower()}.\n\nThis produces silent withdrawal, not visible conflict.",
    }

    # ── Section 8: Highest Expression ────────────────────────────────────────────
    highest_section = {
        "title": "Highest Expression of This Pair",
        "person_a_integrated": { "name": first_a, "becomes": dom_data_a["gives"][:2] },
        "person_b_integrated": { "name": first_b, "becomes": dom_data_b["gives"][:2] },
        "together": f"Together they can:\n— Anchor and expand\n— Design and distribute\n— Hold ground and open windows",
        "condition": f"But only if:\n{first_a} respects {nk_b['core_sentence'].rstrip('.')[:30].lower()}.\n{first_b} respects {nk_a['core_sentence'].rstrip('.')[:30].lower()}.",
    }

    # ── Section 9: Work & Domain ──────────────────────────────────────────────────
    work_section = {
        "title": "Work & Domain Compatibility",
        "works_best_when": [
            f"{first_a} holds: {sun_data_a['identity_tied_to']}",
            f"{first_b} holds: {sun_data_b['identity_tied_to']}",
            "Authority lines are explicit and respected",
        ],
        "fails_when": [
            "Roles overlap without agreement",
            f"{first_a} expects {dom_data_b['tone'].split(' and ')[0]} style from {first_b}",
            f"{first_b} is expected to endure {dom_data_a['challenges'][0].lower()}",
        ],
    }

    # ── Section 10: Nervous System ────────────────────────────────────────────────
    nervous_section = {
        "title": "Nervous System Compatibility",
        "person_a": { "name": first_a, "response": f"responds to chaos by {dom_data_a['challenges'][0].split(',')[0].lower()}" },
        "person_b": { "name": first_b, "response": f"responds to pressure by {dom_data_b['challenges'][0].split(',')[0].lower()}" },
        "loop": f"If {first_a} {dom_data_a['challenges'][0].split(',')[0].lower()},\n{first_b} disengages.\n\nIf {first_b} disengages,\n{first_a} {dom_data_a['challenges'][0].split(',')[0].lower()} more.\n\nAwareness of this loop is crucial.",
    }

    # ── Section 11: Karmic Sentence ────────────────────────────────────────────────
    karmic_sentence = {
        "title": "Karmic Sentence of the Pair",
        "sentence": f"{first_a} must learn flexibility without losing structure.\n{first_b} must learn clarity without escaping pressure.\n\nIf both grow:\nThis becomes mutual refinement.\n\nIf neither adjusts:\nIt becomes parallel drifting.",
    }

    # ── Section 12: Contrast Summary ──────────────────────────────────────────────
    contrast = {
        "title": "Contrast Summary",
        "lines": [
            f"{first_a} holds ground.",
            f"{first_b} needs air.",
            "",
            f"{first_a} builds the house.",
            f"{first_b} opens the windows.",
            "",
            "If windows are locked,\nair suffocates.",
            "",
            "If foundation is removed,\nstructure collapses.",
            "",
            "Balance determines longevity.",
        ],
    }

    return {
        "type": "jyotish_synastry",
        "name_a": first_a,
        "name_b": first_b,
        "core_axis": planet_pair["axis"],
        "sections": [
            core_sig,
            identity_section,
            moon_section,
            nakshatra_section,
            axis_section,
            psych_section,
            shadow_section,
            highest_section,
            work_section,
            nervous_section,
            karmic_sentence,
            contrast,
        ]
    }
