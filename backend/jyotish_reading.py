"""
Jyotish Individual Reading Engine
Generates a classical Vedic astrology reading from chart data.
Style: psychological, karmic, short declarative sentences.
"""

# ── Sign Names ──────────────────────────────────────────────────────────────────
SIGN_NAMES = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
]
SIGN_NAMES_SANSKRIT = [
    "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
    "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"
]

# ── Sun Sign Data ───────────────────────────────────────────────────────────────
SUN_SIGN = {
    "Aries":       { "element": "Fire",  "mode": "cardinal", "ruler": "Mars",
        "core": "Fire. Movement. Self-assertion.",
        "identity_tied_to": "initiation",
        "traits": ["Strong impulse to act before others organize", "Identity built through courage and independence", "Discomfort with waiting or being controlled", "Need to be the one who begins"],
        "needs": ["freedom to initiate", "recognition of courage", "space to lead without justification"],
        "struggles": ["sitting still", "following without question", "sustained endurance in structure"],
    },
    "Taurus":      { "element": "Earth", "mode": "fixed",    "ruler": "Venus",
        "core": "Earth. Endurance. Possession.",
        "identity_tied_to": "security and beauty",
        "traits": ["Builds slow and deep", "Identity tied to what is tangible and lasting", "Strong sensory orientation", "Discomfort with sudden change or instability"],
        "needs": ["material stability", "sensory pleasure", "loyalty without condition"],
        "struggles": ["releasing what no longer serves", "adapting quickly", "trusting the intangible"],
    },
    "Gemini":      { "element": "Air",   "mode": "mutable",  "ruler": "Mercury",
        "core": "Air. Inquiry. Communication.",
        "identity_tied_to": "versatility and mental agility",
        "traits": ["Moves between worlds with ease", "Strong curiosity and verbal intelligence", "Need for variety and stimulation", "Discomfort with rigidity or repetition"],
        "needs": ["mental stimulation", "variety", "the freedom to explore ideas without conclusion"],
        "struggles": ["sustained commitment to one path", "emotional depth under pressure", "stillness"],
    },
    "Cancer":      { "element": "Water", "mode": "cardinal", "ruler": "Moon",
        "core": "Water. Protection. Nourishment.",
        "identity_tied_to": "belonging and family",
        "traits": ["Carries deep roots", "Strong emotional memory", "Protective instinct toward those they love", "Vulnerability beneath the surface"],
        "needs": ["emotional safety", "loyalty", "a home to return to"],
        "struggles": ["releasing old wounds", "trusting new environments", "boundary clarity"],
    },
    "Leo":         { "element": "Fire",  "mode": "fixed",    "ruler": "Sun",
        "core": "Fire. Presence. Leadership.",
        "identity_tied_to": "being seen and valued",
        "traits": ["Natural warmth and charisma", "Desire to lead and inspire", "Sensitivity beneath confidence", "Needs to feel appreciated"],
        "needs": ["recognition", "creative expression", "loyalty from those they invest in"],
        "struggles": ["criticism without context", "feeling unseen", "sharing authority"],
    },
    "Virgo":       { "element": "Earth", "mode": "mutable",  "ruler": "Mercury",
        "core": "Earth. Analysis. Service.",
        "identity_tied_to": "usefulness and precision",
        "traits": ["Refines and improves", "Strong self-criticism alongside external standards", "Desire to solve real problems", "Discomfort with inefficiency or chaos"],
        "needs": ["clarity of purpose", "order", "recognition for detail that others miss"],
        "struggles": ["accepting imperfection", "relaxing without productivity", "softening standards"],
    },
    "Libra":       { "element": "Air",   "mode": "cardinal", "ruler": "Venus",
        "core": "Air. Balance. Diplomacy.",
        "identity_tied_to": "fairness and harmony",
        "traits": ["Mediates and harmonizes", "Strong sensitivity to conflict and imbalance", "Desire for beautiful, respectful interaction", "Avoidance of emotional extremes"],
        "needs": ["calm, respectful exchange", "fairness in all directions", "no one dominating the space"],
        "struggles": ["confronting imbalance directly", "making decisions without consensus", "holding position under pressure"],
    },
    "Scorpio":     { "element": "Water", "mode": "fixed",    "ruler": "Mars",
        "core": "Water. Depth. Transformation.",
        "identity_tied_to": "power and truth",
        "traits": ["Investigates what others avoid", "Strong instinct for the hidden", "Loyalty that runs deep once given", "Low tolerance for dishonesty or surface exchange"],
        "needs": ["depth over comfort", "honesty over diplomacy", "complete trust or complete distance"],
        "struggles": ["releasing control", "forgiving betrayal", "lightness without suspicion"],
    },
    "Sagittarius": { "element": "Fire",  "mode": "mutable",  "ruler": "Jupiter",
        "core": "Fire. Expansion. Truth-seeking.",
        "identity_tied_to": "freedom and meaning",
        "traits": ["Seeks philosophical truth", "Strong optimism and forward movement", "Resistance to dogma or artificial limits", "Need to feel the horizon is open"],
        "needs": ["philosophical freedom", "movement", "experiences that expand understanding"],
        "struggles": ["sustained attention to detail", "commitment when the path narrows", "staying when boredom arrives"],
    },
    "Capricorn":   { "element": "Earth", "mode": "cardinal", "ruler": "Saturn",
        "core": "Earth. Ambition. Discipline.",
        "identity_tied_to": "achievement and earned authority",
        "traits": ["Builds through time without shortcuts", "Strong work ethic and self-reliance", "Discomfort with dependency or wasted effort", "Identity shaped by what is built, not given"],
        "needs": ["structure with purpose", "earned recognition", "time to prove through action"],
        "struggles": ["trusting softness", "delegating without anxiety", "rest without guilt"],
    },
    "Aquarius":    { "element": "Air",   "mode": "fixed",    "ruler": "Saturn",
        "core": "Air. Detachment. Innovation.",
        "identity_tied_to": "uniqueness and collective vision",
        "traits": ["Serves the pattern, not the individual", "Strong independent thinking", "Discomfort with conformity or emotional demand", "Vision that runs ahead of the moment"],
        "needs": ["intellectual freedom", "non-possessive connection", "space to be unusual"],
        "struggles": ["sustained emotional availability", "intimacy that requires vulnerability", "adjusting vision to present reality"],
    },
    "Pisces":      { "element": "Water", "mode": "mutable",  "ruler": "Jupiter",
        "core": "Water. Surrender. Spiritual openness.",
        "identity_tied_to": "transcendence and compassion",
        "traits": ["Dissolves boundaries between self and other", "Strong empathic sensitivity", "Difficulty sustaining structure without support", "Deep access to the unseen"],
        "needs": ["spiritual meaning", "gentle environments", "permission to be fluid"],
        "struggles": ["clear boundary-setting", "sustained ambition in the material world", "discerning where self ends and others begin"],
    },
}

# ── Moon Sign Data ──────────────────────────────────────────────────────────────
MOON_SIGN = {
    "Aries":       { "emotional_core": "impulse and independence", "feels_best_when": ["moving toward something", "in action rather than analysis", "given space to react directly"], "conflict_style": "confronts and moves on", "shadow": "emotional impulsiveness and short memory" },
    "Taurus":      { "emotional_core": "security and groundedness", "feels_best_when": ["environment is stable", "sensory needs are met", "loyalty is clear"], "conflict_style": "endures then disengages", "shadow": "rigidity and emotional possessiveness" },
    "Gemini":      { "emotional_core": "communication and variety", "feels_best_when": ["conversation is open", "stimulation is available", "no one is controlling the atmosphere"], "conflict_style": "intellectualizes to avoid depth", "shadow": "inconsistency and emotional restlessness" },
    "Cancer":      { "emotional_core": "safety and deep belonging", "feels_best_when": ["home is intact", "trust is established", "emotional expression is welcome"], "conflict_style": "retreats and protects", "shadow": "clinging and emotional memory loops" },
    "Leo":         { "emotional_core": "appreciation and warmth", "feels_best_when": ["recognized for contribution", "surrounded by loyalty", "creative expression is possible"], "conflict_style": "pride before repair", "shadow": "emotional drama when unseen" },
    "Virgo":       { "emotional_core": "order and purpose", "feels_best_when": ["environment is functional", "there is clear contribution", "nothing is wasted"], "conflict_style": "analytical response to emotional pain", "shadow": "self-criticism that becomes others-criticism" },
    "Libra":       { "emotional_core": "harmony and fairness", "feels_best_when": ["relationships are calm", "communication is respectful", "no one dominates the emotional space"], "conflict_style": "avoids escalation, seeks diplomacy", "shadow": "people-pleasing disguised as fairness" },
    "Scorpio":     { "emotional_core": "depth and truth", "feels_best_when": ["connection is real, not performed", "trust has been tested and survived", "intensity is allowed"], "conflict_style": "silence or complete confrontation", "shadow": "emotional control masking vulnerability" },
    "Sagittarius": { "emotional_core": "freedom and meaning", "feels_best_when": ["horizon is open", "no obligation feels imposed", "philosophical truth is available"], "conflict_style": "avoidance through movement", "shadow": "emotional irresponsibility under pressure" },
    "Capricorn":   { "emotional_core": "reliability and earned security", "feels_best_when": ["effort is rewarded", "no dependency is required", "structure holds"], "conflict_style": "withdraws and endures", "shadow": "emotional coldness as self-protection" },
    "Aquarius":    { "emotional_core": "detachment and shared vision", "feels_best_when": ["connection is non-possessive", "intellectual exchange is available", "uniqueness is respected"], "conflict_style": "detaches and analyzes", "shadow": "emotional unavailability disguised as freedom" },
    "Pisces":      { "emotional_core": "compassion and surrender", "feels_best_when": ["environment is gentle", "no harshness is present", "spiritual meaning is available"], "conflict_style": "absorbs and dissolves", "shadow": "boundary collapse under emotional pressure" },
}

# ── Nakshatra Data (27) ─────────────────────────────────────────────────────────
NAKSHATRAS = {
    0:  { "name": "Ashwini",          "ruler": "Ketu",    "core_sentence": "I move before others think.",               "traits": ["speed", "healing instinct", "independence", "initiation", "restlessness"],    "shadow": ["impulsiveness", "instability", "inability to slow down"] },
    1:  { "name": "Bharani",          "ruler": "Venus",   "core_sentence": "I carry what others cannot.",               "traits": ["endurance", "raw creativity", "erotic vitality", "transformation through intensity"], "shadow": ["excess", "self-destruction", "inability to release burden"] },
    2:  { "name": "Krittika",         "ruler": "Sun",     "core_sentence": "I cut through to the truth.",               "traits": ["sharpness", "clarity", "authority", "purification", "high standards"],       "shadow": ["harshness", "burning relationships", "perfectionism as wound"] },
    3:  { "name": "Rohini",           "ruler": "Moon",    "core_sentence": "I root deeply and grow.",                   "traits": ["sensuality", "creativity", "beauty", "nourishment", "magnetic presence"],   "shadow": ["possessiveness", "over-attachment", "stubbornness"] },
    4:  { "name": "Mrigashira",       "ruler": "Mars",    "core_sentence": "I search for what moves me.",               "traits": ["curiosity", "sensitivity", "restlessness", "seeking", "gentleness"],         "shadow": ["chronic dissatisfaction", "fear of commitment", "anxiety"] },
    5:  { "name": "Ardra",            "ruler": "Rahu",    "core_sentence": "I break what no longer serves.",            "traits": ["intensity", "transformation through storm", "intelligence", "reinvention"],   "shadow": ["destruction without rebuilding", "emotional turbulence", "suffering as identity"] },
    6:  { "name": "Punarvasu",        "ruler": "Jupiter", "core_sentence": "I return to restore.",                      "traits": ["resilience", "return after loss", "wisdom", "optimism", "renewal"],           "shadow": ["repeating patterns", "difficulty with finality", "scattered expansion"] },
    7:  { "name": "Pushya",           "ruler": "Saturn",  "core_sentence": "I nourish through discipline.",             "traits": ["care", "patience", "structure", "reliability", "spiritual groundedness"],    "shadow": ["over-control", "emotional withdrawal", "rigidity in nurturing"] },
    8:  { "name": "Ashlesha",         "ruler": "Mercury", "core_sentence": "I understand the hidden.",                  "traits": ["penetrating intelligence", "intuition", "strategic thinking", "secrecy"],    "shadow": ["manipulation", "emotional coldness", "hidden agenda"] },
    9:  { "name": "Magha",            "ruler": "Ketu",    "core_sentence": "I carry the weight of lineage.",            "traits": ["authority", "ancestral strength", "pride", "leadership", "tradition"],       "shadow": ["pride as armor", "difficulty with equality", "entitlement"] },
    10: { "name": "Purva Phalguni",   "ruler": "Venus",   "core_sentence": "I enjoy what I have created.",             "traits": ["pleasure", "creativity", "relational charm", "rest", "generosity"],          "shadow": ["indulgence", "avoidance of difficulty", "relationship dependency"] },
    11: { "name": "Uttara Phalguni",  "ruler": "Sun",     "core_sentence": "I build for those who come after.",         "traits": ["reliability", "service", "partnership loyalty", "social duty", "patience"], "shadow": ["self-sacrifice without boundary", "suppressed personal needs"] },
    12: { "name": "Hasta",            "ruler": "Moon",    "core_sentence": "I shape what others only see.",             "traits": ["skill", "craftsmanship", "adaptability", "humor", "precision"],              "shadow": ["cleverness hiding vulnerability", "over-busy hands avoiding stillness"] },
    13: { "name": "Chitra",           "ruler": "Mars",    "core_sentence": "I design what has never existed.",          "traits": ["aesthetic intelligence", "ambition", "innovation", "beauty creation"],       "shadow": ["perfectionism", "vanity", "creative ego as identity"] },
    14: { "name": "Swati",            "ruler": "Rahu",    "core_sentence": "I need space to be myself.",                "traits": ["independence", "adaptability", "air energy", "survival instinct", "resilience"], "shadow": ["inability to commit", "floating without anchor", "restlessness as avoidance"] },
    15: { "name": "Vishakha",         "ruler": "Jupiter", "core_sentence": "I move toward what I believe.",            "traits": ["determination", "dual nature", "goal orientation", "spiritual ambition"],    "shadow": ["fanaticism", "envy of others' success", "focus that burns bridges"] },
    16: { "name": "Anuradha",         "ruler": "Saturn",  "core_sentence": "I stay even when it costs me.",            "traits": ["loyalty", "friendship depth", "endurance in love", "organizational skill"], "shadow": ["clinging to difficult bonds", "martyrdom", "emotional suppression"] },
    17: { "name": "Jyeshtha",         "ruler": "Mercury", "core_sentence": "I protect what I have earned.",            "traits": ["authority", "protection", "intelligence", "seniority", "self-reliance"],     "shadow": ["control masked as protection", "jealousy", "over-responsibility"] },
    18: { "name": "Mula",             "ruler": "Ketu",    "core_sentence": "I seek the root of everything.",           "traits": ["investigation", "going to the origin", "dissolution of illusion", "spiritual force"], "shadow": ["destruction of own foundation", "difficulty with material stability"] },
    19: { "name": "Purva Ashadha",    "ruler": "Venus",   "core_sentence": "I declare before I am ready.",             "traits": ["invincibility feeling", "enthusiasm", "purification", "forward movement"],  "shadow": ["overconfidence", "premature declaration", "inability to admit defeat"] },
    20: { "name": "Uttara Ashadha",   "ruler": "Sun",     "core_sentence": "I earn what cannot be taken away.",        "traits": ["final victory", "integrity", "endurance", "universal principles"],           "shadow": ["rigidity", "perfectionism", "difficulty bending even when needed"] },
    21: { "name": "Shravana",         "ruler": "Moon",    "core_sentence": "I listen before I speak.",                 "traits": ["deep listening", "learning through observation", "connection across distance"], "shadow": ["over-gathering information before acting", "indecision from too much input"] },
    22: { "name": "Dhanishtha",       "ruler": "Mars",    "core_sentence": "I move with the rhythm.",                  "traits": ["wealth creation", "musical intelligence", "ambition", "group harmony"],     "shadow": ["arrogance", "acquisition without satisfaction", "restlessness in stillness"] },
    23: { "name": "Shatabhisha",      "ruler": "Rahu",    "core_sentence": "I stand alone to heal.",                   "traits": ["solitude", "healing", "mystical intelligence", "independence", "innovation"], "shadow": ["isolation as permanent state", "secretiveness", "difficulty asking for help"] },
    24: { "name": "Purva Bhadrapada", "ruler": "Jupiter", "core_sentence": "I burn what holds me back.",               "traits": ["intensity", "spiritual fire", "transformation", "two-natured"],               "shadow": ["extremism", "burning beyond what needed burning", "inability to moderate"] },
    25: { "name": "Uttara Bhadrapada","ruler": "Saturn",  "core_sentence": "I endure to earn depth.",                  "traits": ["depth", "wisdom through endurance", "spiritual grounding", "service"],        "shadow": ["over-patience", "staying too long", "karmic weight as identity"] },
    26: { "name": "Revati",           "ruler": "Mercury", "core_sentence": "I complete the journey.",                  "traits": ["completion", "nourishment", "empathy", "spiritual sensitivity", "closure"],  "shadow": ["difficulty beginning again", "lingering in endings", "over-sensitivity"] },
}

# ── Dominant Planet Archetypes ──────────────────────────────────────────────────
DOMINANT_PLANET = {
    "Sun":     { "tone": "authority and solar purpose",     "gives": ["directness", "leadership presence", "identity through action", "need to be seen as reliable"], "challenges": ["ego as shield", "difficulty with equal footing", "pride under pressure"] },
    "Moon":    { "tone": "sensitivity and relational attunement", "gives": ["emotional intelligence", "nurturing impulse", "strong memory", "deep bonding capacity"], "challenges": ["mood instability", "over-absorption of others' states", "boundary erosion"] },
    "Mars":    { "tone": "drive and direct assertion",      "gives": ["courage", "decisiveness", "high physical energy", "protective instinct"], "challenges": ["impatience", "confrontation before reflection", "urgency as default mode"] },
    "Mercury": { "tone": "analysis and communication",      "gives": ["quick thinking", "verbal precision", "adaptability", "system-building intelligence"], "challenges": ["overthinking", "intellectualizing emotion", "inconsistency when stimulation drops"] },
    "Jupiter": { "tone": "expansion and wisdom",            "gives": ["philosophical orientation", "teaching capacity", "optimism", "ethical grounding"], "challenges": ["over-expansion", "avoiding difficulty through optimism", "assuming growth is guaranteed"] },
    "Venus":   { "tone": "harmony and relational beauty",   "gives": ["aesthetic sense", "diplomatic skill", "deep desire for connection", "loyalty in love"], "challenges": ["people-pleasing", "avoidance of conflict to preserve peace", "identity through others"] },
    "Saturn":  { "tone": "discipline and structural endurance", "gives": ["patience", "long-term thinking", "high standards", "ability to endure difficulty"], "challenges": ["rigidity", "emotional coldness as control", "delayed self-permission to rest"] },
    "Rahu":    { "tone": "ambition and unconventional movement", "gives": ["non-linear intelligence", "courage to leave", "attraction to the new and unusual", "reinvention capacity"], "challenges": ["restlessness without landing", "obsession", "instability in what cannot be possessed"] },
    "Ketu":    { "tone": "detachment and spiritual depth",   "gives": ["wisdom from past mastery", "non-attachment", "spiritual insight", "ability to release"], "challenges": ["difficulty sustaining material ambition", "withdrawal from ordinary life", "passivity as spiritual mask"] },
}

# ── Psychological Tension Templates ─────────────────────────────────────────────
def _get_tension_description(sun_sign, moon_sign, nakshatra_name):
    """Generate the core psychological tension for the person."""
    sun = SUN_SIGN.get(sun_sign, {})
    moon = MOON_SIGN.get(moon_sign, {})
    nk = None
    for idx, n in NAKSHATRAS.items():
        if n["name"] == nakshatra_name:
            nk = n
            break

    sun_element = sun.get("element", "")
    moon_element = moon.get("element", "")
    moon_core = moon.get("emotional_core", "").split(" and ")
    sun_core = sun.get("identity_tied_to", "")

    tensions = []

    if sun_element == "Air" and moon_element == "Water":
        tensions.append(f"{sun_sign} wants movement.\n{moon_sign} wants depth.\nThe mind seeks stimulation while the heart seeks safety.")
    elif sun_element == "Fire" and moon_element == "Air":
        tensions.append(f"{sun_sign} wants to act.\n{moon_sign} wants to weigh.\nThe drive to begin meets the need to balance.")
    elif sun_element == "Earth" and moon_element == "Air":
        tensions.append(f"{sun_sign} builds slowly.\n{moon_sign} moves quickly.\nThe instinct to secure meets the need for variety.")
    elif sun_element == "Fire" and moon_element == "Water":
        tensions.append(f"{sun_sign} asserts.\n{moon_sign} absorbs.\nThe impulse to declare meets the need for harmony.")
    elif sun_sign == moon_sign:
        tensions.append(f"Sun and Moon share the same sign.\nThis concentrates the energy — fewer internal contradictions, but also less built-in self-correction.")
    else:
        tensions.append(f"{sun_sign} Sun and {moon_sign} Moon create a native who leads with one face and feels with another.")

    if nk:
        tensions.append(f"\n{nk['name']} Nakshatra adds: {nk['core_sentence']}")

    return "\n".join(tensions)


def get_nakshatra_index(moon_longitude):
    """Returns nakshatra index 0-26 from sidereal moon longitude."""
    return int((moon_longitude % 360) / (360 / 27))


def get_dominant_from_forces(forces):
    """Returns the planet name with the highest force score."""
    if not forces:
        return "Venus"
    return max(forces.items(), key=lambda x: x[1])[0]


def render_jyotish_reading(chart, forces, name, lang="en"):
    """
    Generate a Jyotish individual reading from chart data.
    chart: dict with 'D1' (planet positions), 'lagna_sign' (0-indexed)
    forces: dict {planet_name: score_0_100}
    name: person's first name
    """
    first = name.split()[0] if name else "You"

    # Extract core data
    d1 = chart.get("D1", {})
    lagna_idx = chart.get("lagna_sign", 0)

    sun_sign_idx  = d1.get("Sun",  {}).get("sign", 0)
    moon_sign_idx = d1.get("Moon", {}).get("sign", 6)
    moon_lon      = d1.get("Moon", {}).get("longitude", 180)
    nakshatra_idx = get_nakshatra_index(moon_lon)

    sun_sign  = SIGN_NAMES[sun_sign_idx % 12]
    moon_sign = SIGN_NAMES[moon_sign_idx % 12]
    lagna_sign = SIGN_NAMES[lagna_idx % 12]
    nakshatra = NAKSHATRAS.get(nakshatra_idx, NAKSHATRAS[14])
    dominant  = get_dominant_from_forces(forces)

    sun_data    = SUN_SIGN.get(sun_sign, SUN_SIGN["Gemini"])
    moon_data   = MOON_SIGN.get(moon_sign, MOON_SIGN["Libra"])
    dom_data    = DOMINANT_PLANET.get(dominant, DOMINANT_PLANET["Venus"])
    lagna_data  = SUN_SIGN.get(lagna_sign, {})

    # ── Section 1: Birth Signature ──────────────────────────────────────────────
    birth_signature = {
        "title": "Birth Signature",
        "sun": f"{sun_sign} ({SIGN_NAMES_SANSKRIT[sun_sign_idx % 12]})",
        "moon": f"{moon_sign} ({SIGN_NAMES_SANSKRIT[moon_sign_idx % 12]})",
        "nakshatra": nakshatra["name"],
        "dominant_planets": [dominant],
        "lagna": lagna_sign,
        "chart_theme": f"{sun_data.get('element', '')} ↔ {moon_data.get('emotional_core', '').split(' and ')[0]}",
        "note": f"What is stable in {first}'s chart:",
    }

    # ── Section 2: Sun Placement ────────────────────────────────────────────────
    sun_section = {
        "title": f"Sun in {sun_sign} — Core Identity",
        "core": sun_data["core"],
        "identity_tied_to": sun_data["identity_tied_to"],
        "traits": sun_data["traits"],
        "needs": sun_data["needs"],
        "struggles": sun_data["struggles"],
        "synthesis": f"{first}'s Sun in {sun_sign} means identity is built through {sun_data['identity_tied_to']}.\nWhen this is blocked, restlessness follows — not weakness."
    }

    # ── Section 3: Moon Placement ───────────────────────────────────────────────
    moon_section = {
        "title": f"Moon in {moon_sign} — Emotional Core",
        "emotional_core": moon_data["emotional_core"],
        "feels_best_when": moon_data["feels_best_when"],
        "conflict_style": moon_data["conflict_style"],
        "shadow": moon_data["shadow"],
        "synthesis": f"Conflict affects {first} more deeply than is visible.\n{first.capitalize()}'s Moon in {moon_sign}: {moon_data['emotional_core']} is the baseline need."
    }

    # ── Section 4: Nakshatra ────────────────────────────────────────────────────
    nakshatra_section = {
        "title": f"Nakshatra: {nakshatra['name']}",
        "ruler": nakshatra["ruler"],
        "core_sentence": nakshatra["core_sentence"],
        "traits": nakshatra["traits"],
        "shadow": nakshatra["shadow"],
        "synthesis": f"Because {nakshatra['name']} is ruled by {nakshatra['ruler']}, {nakshatra['ruler']} strongly shapes the life path.\n{nakshatra['core_sentence']}"
    }

    # ── Section 5: Dominant Planet ──────────────────────────────────────────────
    dominant_section = {
        "title": f"{dominant} Influence (Dominant)",
        "tone": dom_data["tone"],
        "gives": dom_data["gives"],
        "challenges": dom_data["challenges"],
        "synthesis": f"{dominant} as the dominant force gives {first} {dom_data['tone']}.\nThis shapes both the path forward and the primary friction."
    }

    # ── Section 6: Ascendant ────────────────────────────────────────────────────
    asc_section = {
        "title": f"Ascendant: {lagna_sign}",
        "outer_expression": lagna_data.get("core", f"{lagna_sign} energy shapes the outer presence."),
        "identity_tied_to": lagna_data.get("identity_tied_to", "the rising sign's expression"),
        "traits": lagna_data.get("traits", [])[:3],
    }

    # ── Section 7: Psychological Architecture ──────────────────────────────────
    tension = _get_tension_description(sun_sign, moon_sign, nakshatra["name"])
    psych_section = {
        "title": "Psychological Architecture",
        "tension": tension,
        "behavioral_result": [
            f"Friendly, adaptable exterior",
            f"Internal resistance to what feels imposed",
            f"Discomfort with {moon_data['shadow'].split(' and ')[0]}",
            f"Quiet withdrawal rather than confrontation",
        ],
        "signature_behavior": f"{first} rarely explodes —\n{first.lower()} drifts away.",
    }

    # ── Section 8: Shadow ───────────────────────────────────────────────────────
    shadow_items = []
    shadow_items.extend([f"{t.capitalize()} under pressure" for t in nakshatra["shadow"][:2]])
    shadow_items.append(f"Emotional pattern: {moon_data['shadow']}")
    shadow_items.append(f"Identity tension: when {sun_data['identity_tied_to']} is blocked, withdrawal follows")
    shadow_section = {
        "title": "Shadow Manifestations",
        "items": shadow_items,
        "core_shadow": f"{first}'s shadow is distance instead of clarity.",
    }

    # ── Section 9: Highest Expression ──────────────────────────────────────────
    highest_items = [f"{t.capitalize()} used with intention" for t in nakshatra["traits"][:3]]
    highest_items.append(f"The {moon_sign} Moon's need for {moon_data['emotional_core'].split(' and ')[0]} — honored rather than denied")
    highest_items.append(f"{dominant} energy directed toward sustainable purpose")
    highest_section = {
        "title": "Highest Expression",
        "items": highest_items,
        "closing": f"At {first}'s best: free enough to choose, grounded enough to commit — because it is chosen, not forced.",
    }

    # ── Section 10: Work & Karma ────────────────────────────────────────────────
    work_section = {
        "title": "Work & Life Karma",
        "thrives_in": sun_data.get("needs", [])[:2] + [f"environments where {dominant.lower()} energy is channeled"],
        "struggles_in": sun_data.get("struggles", [])[:2] + ["roles that feel spiritually misaligned"],
        "money_pattern": f"Resources follow alignment.\nWhen {first} works from {sun_data['identity_tied_to']}, results accumulate.\nWhen {first} stays 'for peace' instead of purpose, the system stalls.",
    }

    # ── Section 11: Karmic Sentence ─────────────────────────────────────────────
    karmic_sentence = {
        "title": "Karmic Life Sentence",
        "sentence": f"{first} was born to embody {nakshatra['core_sentence'].lower().rstrip('.')}.\nThe growth comes when {nakshatra['shadow'][0].lower()} is replaced by direct clarity.",
    }

    return {
        "type": "jyotish_individual",
        "name": first,
        "birth_signature": birth_signature,
        "sections": [
            sun_section,
            moon_section,
            nakshatra_section,
            dominant_section,
            asc_section,
            psych_section,
            shadow_section,
            highest_section,
            work_section,
            karmic_sentence,
        ]
    }
