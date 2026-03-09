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

# Import v2 interpretation layer
try:
    from interpretation_v2 import (
        generate_interpretation_v2,
        generate_pair_comparison,
        get_dominant_forces,
        get_dominant_behavioral
    )
    INTERPRETATION_V2_AVAILABLE = True
except ImportError:
    INTERPRETATION_V2_AVAILABLE = False

# Load JSON assets — use humanized voice pack
_dir = Path(__file__).parent / "prism_interpretation_v1"
with open(_dir / "library_human.json") as f:
    _LIB = json.load(f)["library"]
with open(_dir / "rules_human.json") as f:
    _RULES = json.load(f)["rules"]
with open(_dir / "templates_human.json") as f:
    _TMPL = json.load(f)["templates"]

# Load library translations
_lib_translations = {}
_lib_trans_path = _dir / "library_translations.json"
if _lib_trans_path.exists():
    with open(_lib_trans_path, encoding="utf-8") as f:
        _lib_translations = json.load(f)

# ═══ ENHANCEMENTS v1.1 ═══
# Load enhancement content
_enhancements_path = _dir / "enhancements_v1.1.json"
_ENHANCEMENTS = {}
if _enhancements_path.exists():
    with open(_enhancements_path, encoding="utf-8") as f:
        _ENHANCEMENTS = json.load(f)


def _get_lib(lang: str = "en") -> dict:
    """Return library merged with language translations. Falls back to English."""
    if lang == "en" or lang not in _lib_translations:
        return _LIB
    import copy
    trans = _lib_translations[lang]
    lib = copy.deepcopy(_LIB)
    for section_key, section_val in trans.items():
        if section_key in ("charge_resilience", "scores"):
            continue  # handled separately
        if section_key in lib and isinstance(section_val, dict):
            lib[section_key].update(section_val)
    return lib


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


# ═══ ENHANCEMENT FUNCTIONS v1.1 ═══

def _get_confidence_qualifier(score: float) -> str:
    """Return confidence label for a compatibility index score."""
    if not _ENHANCEMENTS:
        return ""
    thresholds = _ENHANCEMENTS.get("confidence_qualifiers", {}).get("thresholds", {})
    if score >= thresholds.get("high", {}).get("min", 70):
        return thresholds["high"]["label"]
    elif score >= thresholds.get("medium", {}).get("min", 40):
        return thresholds["medium"]["label"]
    else:
        return thresholds.get("low", {}).get("label", "")


def _get_catch_it_early_moment(loop_type: str, pattern: str = "withdrawal") -> str:
    """Return specific timing cue for addressing tension."""
    if not _ENHANCEMENTS:
        return ""
    moments = _ENHANCEMENTS.get("catch_it_early_moments", {}).get("patterns", {}).get(pattern, [])
    if moments:
        return _pick_one(moments, f"{loop_type}:{pattern}")
    return ""


def _get_you_both_comparison(forces_a: dict, forces_b: dict) -> str:
    """Generate one-line similarity/difference pattern."""
    if not _ENHANCEMENTS:
        return ""
    examples = _ENHANCEMENTS.get("you_both_comparisons", {}).get("examples", {})
    
    mars_a, mars_b = forces_a.get("Mars", 50), forces_b.get("Mars", 50)
    moon_a, moon_b = forces_a.get("Moon", 50), forces_b.get("Moon", 50)
    
    if abs(mars_a - mars_b) < 10 and mars_a > 60:
        return examples.get("high_high", "You both run high intensity.")
    elif abs(mars_a - mars_b) > 20:
        return examples.get("high_low", "Different speeds — that's where friction lives.")
    elif abs(moon_a - moon_b) < 10 and moon_a > 60:
        return examples.get("similar_moons", "You both feel deeply, but express it differently.")
    
    return ""


def _get_temporal_framing(context: str = "current") -> str:
    """Return temporal prefix for insights."""
    if not _ENHANCEMENTS:
        return ""
    prefixes = _ENHANCEMENTS.get("temporal_framing", {}).get("prefixes", {}).get(context, [])
    if prefixes:
        return _pick_one(prefixes, context)
    return ""


def _get_expanded_capstone(match_type: str, seed: str = "") -> str:
    """Return expanded capstone variant for match type."""
    if not _ENHANCEMENTS:
        return ""
    capstones = _ENHANCEMENTS.get("expanded_capstones", {}).get("match_types", {}).get(match_type, [])
    if capstones:
        return _pick_one(capstones, seed or match_type)
    return ""


def _get_combo_aware_trait(bonding_depth: float, exclusivity_need: float,
                          moon: float = None, saturn: float = None) -> str:
    """Return combo-aware trait description."""
    if not _ENHANCEMENTS:
        return ""
    combos = _ENHANCEMENTS.get("combo_aware_traits", {}).get("combinations", {})
    
    if bonding_depth >= 65 and exclusivity_need <= 45:
        lines = combos.get("high_bonding_low_exclusivity", [])
        if lines:
            return _pick_one(lines, f"{bonding_depth}:{exclusivity_need}")
    
    if bonding_depth >= 65 and exclusivity_need >= 65:
        lines = combos.get("high_bonding_high_exclusivity", [])
        if lines:
            return _pick_one(lines, f"{bonding_depth}:{exclusivity_need}")
    
    if moon and saturn:
        if moon >= 65 and saturn <= 45:
            lines = combos.get("high_moon_low_saturn", [])
            if lines:
                return _pick_one(lines, f"{moon}:{saturn}")
        elif moon <= 45 and saturn >= 65:
            lines = combos.get("low_moon_high_saturn", [])
            if lines:
                return _pick_one(lines, f"{moon}:{saturn}")
    
    return ""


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
# 3 tone modes: soft (gentle mirror), direct (friend who sees clearly), brutal (no filter)

SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
              "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]

# Each entry: { sign_index: (soft, direct, brutal) }
PLANET_SIGN_MECHANISMS = {
    "Sun": {
        0: ("tends to move toward things directly", "goes straight at things — doesn't wait for permission", "charges in without thinking — impatience is the default"),
        1: ("takes a steady, unhurried approach", "takes their time and doesn't rush for anyone", "stubborn as hell — won't move until they decide to"),
        2: ("adapts easily to different people and contexts", "shifts depending on who they're with — adaptable, sometimes too much", "changes shape to fit the room — hard to know which version is real"),
        3: ("leads from an emotional, intuitive place", "leads with how things feel, not how they look", "makes everything about feelings — even when logic would help"),
        4: ("has a natural warmth and presence", "needs to be seen — not out of vanity, just wired that way", "needs the spotlight and struggles when they don't get it"),
        5: ("careful and thoughtful before acting", "processes everything before acting — sometimes too long", "overthinks everything — analysis paralysis is a pattern"),
        6: ("values harmony and balance in relationships", "wants things to be fair, even when fairness isn't the point", "avoids conflict by calling it fairness — indecisive when it matters"),
        7: ("drawn to depth and meaningful connection", "goes deep fast — skips small talk, sometimes too intense", "all or nothing — there's no casual setting"),
        8: ("thinks expansively and values meaning", "thinks in big pictures — details bore them unless they matter", "grand visions, weak follow-through — talks bigger than they build"),
        9: ("responsible and grounded in their approach", "takes responsibility seriously — sometimes too seriously", "carries everything alone and resents that nobody notices"),
        10: ("independent and original in their thinking", "does things their own way — conventional advice doesn't land", "contrarian by default — rejects help even when they need it"),
        11: ("sensitive to the world around them", "absorbs what's around them — sometimes can't tell what's theirs and what isn't", "porous boundaries — drowns in other people's problems"),
    },
    "Moon": {
        0: ("processes emotions quickly and moves forward", "feels things fast and moves on just as fast", "reactive — explodes and then acts like nothing happened"),
        1: ("needs stability and consistency to feel grounded", "needs things to stay consistent — change is harder than it looks", "rigid about comfort — any disruption feels like a threat"),
        2: ("works through feelings by talking them out", "talks through feelings to make sense of them", "won't shut up about how they feel — processing as performance"),
        3: ("deeply feeling and emotionally retentive", "holds onto everything emotionally — lets go slowly", "holds grudges disguised as memories — nothing is ever truly past"),
        4: ("needs to feel valued by the people they care about", "needs to feel like they matter to the people who matter", "needs constant validation — takes everything personally"),
        5: ("tends to analyze emotions rather than just feeling them", "tries to think their way through feelings instead of sitting in them", "intellectualizes everything to avoid actually feeling it"),
        6: ("needs relational equilibrium to feel at ease", "needs the relationship to feel balanced to feel safe", "keeps score — if it's not perfectly equal, they're anxious"),
        7: ("goes deep emotionally and stays there", "processes through intensity — goes deep, stays there", "obsessive emotionally — can't let go, won't let go"),
        8: ("needs a sense of meaning to feel emotionally settled", "needs meaning to feel settled — small talk doesn't help", "pretentious about depth — dismisses anything that feels ordinary"),
        9: ("handles emotions with structure and composure", "keeps emotions structured — falls apart quietly, not loudly", "suppresses until something breaks — then it all comes out at once"),
        10: ("observes their own feelings before responding", "steps back to observe what they're feeling before engaging", "detaches from emotions and calls it clarity"),
        11: ("absorbs the emotional atmosphere around them", "picks up everyone else's emotional weather", "emotional sponge with no filter — can't tell their feelings from yours"),
    },
    "Mercury": {
        0: ("direct and quick in communication", "says what they mean — sometimes before they've thought it through", "blurts things out and calls it honesty"),
        1: ("practical and grounded thinker", "thinks practically — abstract ideas don't land unless grounded", "slow thinker who mistakes caution for wisdom"),
        2: ("quick-minded with a lot of mental energy", "talks a lot, thinks fast, processes by bouncing ideas", "talks so much they don't hear anyone else"),
        3: ("thinks through intuition and emotional resonance", "thinks through feeling — logic comes after the gut sense", "makes decisions emotionally and justifies them later"),
        4: ("communicates with conviction and warmth", "communicates with conviction — sometimes more certainty than the situation needs", "talks like they're always right — doesn't listen well"),
        5: ("precise and analytical in thought", "breaks things into parts to understand them — precise, sometimes too precise", "picks everything apart until nothing means anything"),
        6: ("considers multiple perspectives before deciding", "weighs both sides — can get stuck in fairness instead of deciding", "so busy seeing every angle that they never pick one"),
        7: ("perceptive about what's left unsaid", "investigates what people aren't saying", "paranoid about subtext — reads into everything"),
        8: ("thinks in big frameworks and patterns", "thinks in frameworks and patterns — not great with specifics", "philosophical to the point of being impractical"),
        9: ("communicates with structure and authority", "communicates with authority — expects to be taken seriously", "talks down to people without realizing it"),
        10: ("makes unusual and original connections", "connects unusual dots — brilliant but hard to follow sometimes", "too scattered to be understood — confuses complexity with depth"),
        11: ("thinks intuitively and non-linearly", "thinks in ways that are hard to explain — non-linear, intuitive", "vague thinker who can't articulate what they actually mean"),
    },
    "Mars": {
        0: ("acts with quick energy and initiative", "acts first, thinks later — high activation speed", "impulsive — leaves damage and moves on"),
        1: ("acts with steady, persistent force", "slow to start, hard to stop once moving", "bulldozer energy — doesn't adjust, just pushes through"),
        2: ("channels energy into communication and debate", "argues with words, not actions", "fights dirty with words and calls it discussion"),
        3: ("tends toward quiet resistance rather than confrontation", "defends by going quiet — passive resistance, not confrontation", "sulks instead of fighting — weaponizes silence"),
        4: ("asserts themselves with warmth and confidence", "asserts with confidence — can feel like a lot if you're not ready", "dominates every room and thinks it's charisma"),
        5: ("channels energy into solving and improving", "channels energy into fixing, solving, improving", "can't stop fixing things — including people who didn't ask"),
        6: ("pushes for fairness in how things are handled", "pushes for fairness — fights about principle, not ego", "passive-aggressive about justice — never directly angry"),
        7: ("acts with strategic depth and intensity", "when they act, it's strategic and intense", "calculating — everything is a power move"),
        8: ("fights for beliefs and principles", "fights for what they believe in — not always practical about it", "self-righteous — thinks conviction excuses everything"),
        9: ("works with discipline and expects the same", "works hard and expects the same — disciplined but demanding", "workaholic who judges everyone who isn't"),
        10: ("takes independent, unconventional action", "does things on their own terms — doesn't follow the expected path", "rebellious for the sake of it — rejects structure even when it helps"),
        11: ("puts energy toward ideals and bigger causes", "puts energy into ideals — can sacrifice personal needs for a bigger picture", "martyr energy — sacrifices themselves and resents that nobody asked"),
    },
    "Venus": {
        0: ("drawn to excitement and novelty in connection", "bonds through excitement — needs things to stay interesting", "bored easily — chases novelty and mistakes it for love"),
        1: ("shows care through being reliably present", "shows love through consistency and being there", "possessive — confuses loyalty with ownership"),
        2: ("connects through conversation and mental spark", "connects through conversation — needs mental stimulation to feel close", "talks about intimacy more than actually being intimate"),
        3: ("nurtures naturally and creates emotional safety", "bonds by taking care of people — nurtures instinctively", "smothers — can't love without controlling the environment"),
        4: ("warm, generous, and affectionate in relationships", "loves warmly and wants warmth back — needs to feel appreciated", "attention-hungry in love — the appreciation is never enough"),
        5: ("shows love through doing useful, practical things", "shows care through doing things — acts of service, not grand gestures", "shows love by fixing you — whether you want it or not"),
        6: ("values beautiful, balanced partnerships", "wants partnership to feel balanced and beautiful", "idealizes relationships — can't handle them being messy"),
        7: ("bonds through emotional depth and honesty", "bonds through intensity and emotional honesty — surface-level doesn't work", "all-consuming in love — boundaries disappear"),
        8: ("connects through shared adventures and meaning", "connects through shared meaning and new experiences", "commitment-phobic — always looking at the next horizon"),
        9: ("takes relationships seriously and values effort", "takes relationships seriously — respects effort and ambition", "cold in love — respect isn't the same as warmth"),
        10: ("values friendship and independence in intimacy", "bonds through friendship first — needs intellectual independence even in intimacy", "emotionally distant and calls it independence"),
        11: ("loves through deep compassion and empathy", "loves through compassion — sometimes loses themselves in the other person", "no boundaries in love — gives until there's nothing left"),
    },
    "Saturn": {
        0: ("questions rules that feel imposed", "pushes back against rules that don't make sense to them", "rejects all authority and wonders why nothing sticks"),
        1: ("builds slowly and makes things endure", "builds things slowly and makes them last", "so cautious they never actually start"),
        2: ("organizes through clear systems and words", "creates structure through systems and clear communication", "talks about building more than actually building"),
        3: ("feels responsible for others' emotional wellbeing", "carries emotional responsibility — sometimes more than they should", "guilt-driven caretaker who can't set boundaries"),
        4: ("navigating a complicated relationship with being seen", "struggles with being seen — wants recognition but finds it uncomfortable", "craves attention and punishes themselves for wanting it"),
        5: ("builds with precision and patience", "builds carefully and precisely — trusts process over inspiration", "perfectionist who finishes nothing because nothing's perfect enough"),
        6: ("approaches commitment with real seriousness", "treats commitments as serious — doesn't take relationships lightly", "makes relationships feel like obligations"),
        7: ("carries something heavy and processes it privately", "carries something heavy — processes it slowly, privately", "dark interior that they won't let anyone into"),
        8: ("finds meaning through principles and beliefs", "finds structure through beliefs and principles", "rigid ideology disguised as wisdom"),
        9: ("has natural authority and discipline", "natural at building things that last — authority comes from discipline", "controlling — discipline becomes rigidity"),
        10: ("rethinks systems and conventions", "restructures things differently than expected — challenges convention", "tears things down without knowing what to replace them with"),
        11: ("feels a weight of responsibility beyond themselves", "feels responsible for things bigger than themselves", "takes on the world's suffering and collapses under it"),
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

TONE_INDEX = {"soft": 0, "direct": 1, "brutal": 2}

# Load mechanism translations
import os as _os
_MECH_TRANSLATIONS = None
def _load_mech_translations():
    global _MECH_TRANSLATIONS
    if _MECH_TRANSLATIONS is None:
        path = _os.path.join(_os.path.dirname(__file__), 'mechanism_translations.json')
        try:
            with open(path, 'r', encoding='utf-8') as f:
                import json as _json
                _MECH_TRANSLATIONS = _json.load(f)
        except Exception:
            _MECH_TRANSLATIONS = {}
    return _MECH_TRANSLATIONS

def _get_mechanism(planet, sign, tone="direct", lang="en"):
    """Get mechanism text for planet-in-sign with tone and language."""
    idx = TONE_INDEX.get(tone, 1)
    # Try translated version first
    if lang != "en":
        trans = _load_mech_translations()
        entry = trans.get(planet, {}).get(str(sign), {}).get(lang)
        if entry and isinstance(entry, list) and len(entry) > idx:
            return entry[idx]
    # Fallback to English
    entry = PLANET_SIGN_MECHANISMS.get(planet, {}).get(sign)
    if entry is None:
        # Planet-level fallback before generic
        _PLANET_FALLBACK = {
            "Rahu": "moves toward intensity — the drive to exceed what has already been done",
            "Ketu": "releases attachment to what no longer holds meaning — wisdom over noise",
        }
        if planet in _PLANET_FALLBACK:
            return _PLANET_FALLBACK[planet]
        return "operates in their own way"
    if isinstance(entry, tuple):
        return entry[min(idx, len(entry) - 1)]
    return entry


def compute_mechanism_description(chart, forces, name, tone="direct", lang="en"):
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

    moon_mech = _get_mechanism("Moon", moon_sign, tone, lang)
    mars_mech = _get_mechanism("Mars", mars_sign, tone, lang)
    saturn_mech = _get_mechanism("Saturn", saturn_sign, tone, lang)
    sun_mech = _get_mechanism("Sun", sun_sign, tone, lang)
    mercury_mech = _get_mechanism("Mercury", mercury_sign, tone, lang)
    venus_mech = _get_mechanism("Venus", d1.get("Venus", {}).get("sign", 0), tone, lang)

    # House-level precision
    sun_house_mech = PLANET_HOUSE_MECHANISMS.get("Sun", {}).get(sun_house, "")
    mercury_house_mech = PLANET_HOUSE_MECHANISMS.get("Mercury", {}).get(mercury_house, "")
    mars_house_mech = PLANET_HOUSE_MECHANISMS.get("Mars", {}).get(mars_house, "")

    # Translate house mechanisms if available
    if lang != "en":
        trans = _load_mech_translations()
        houses = trans.get("houses", {})
        t_sun = houses.get("Sun", {}).get(str(sun_house), {}).get(lang)
        if t_sun: sun_house_mech = t_sun
        t_merc = houses.get("Mercury", {}).get(str(mercury_house), {}).get(lang)
        if t_merc: mercury_house_mech = t_merc
        t_mars = houses.get("Mars", {}).get(str(mars_house), {}).get(lang)
        if t_mars: mars_house_mech = t_mars

    # Template phrases by language
    TPL = {
        "en": {"stress": "When things get hard, {name} {mech}.", "activated": "Under pressure, {mech}.", "energy_drops": "Energy drops under stress — still {mech}, but with less force.", "fallback": "Falls back on what's familiar: {mech}.", "loosens": "Structure loosens when things get heavy — {mech}, but less reliably.", "mentally": "Mentally, {mech}.", "bond": "{name} {mech}.", "core": "At their core: {mech}.", "comm": "Communicates by: {mech}.", "rising": "{lagna} rising. {sun}. When things get hard, {moon}."},
        "es": {"stress": "Cuando las cosas se ponen difíciles, {name} {mech}.", "activated": "Bajo presión, {mech}.", "energy_drops": "La energía baja bajo estrés — sigue {mech}, pero con menos fuerza.", "fallback": "Vuelve a lo familiar: {mech}.", "loosens": "La estructura se afloja cuando las cosas pesan — {mech}, pero menos confiable.", "mentally": "Mentalmente, {mech}.", "bond": "{name} {mech}.", "core": "En su esencia: {mech}.", "comm": "Comunica: {mech}.", "rising": "Ascendente {lagna}. {sun}. Cuando las cosas se ponen difíciles, {moon}."},
        "pt": {"stress": "Quando as coisas ficam difíceis, {name} {mech}.", "activated": "Sob pressão, {mech}.", "energy_drops": "A energia cai sob estresse — ainda {mech}, mas com menos força.", "fallback": "Volta ao familiar: {mech}.", "loosens": "A estrutura afrouxa quando as coisas pesam — {mech}, mas menos confiável.", "mentally": "Mentalmente, {mech}.", "bond": "{name} {mech}.", "core": "Na essência: {mech}.", "comm": "Comunica: {mech}.", "rising": "Ascendente {lagna}. {sun}. Quando as coisas ficam difíceis, {moon}."},
        "ar": {"stress": "عندما تصعب الأمور، {name} {mech}.", "activated": "تحت الضغط، {mech}.", "energy_drops": "الطاقة تنخفض تحت الضغط — لا يزال {mech}، لكن بقوة أقل.", "fallback": "يعود لما هو مألوف: {mech}.", "loosens": "البنية ترتخي عندما تثقل الأمور — {mech}، لكن بأقل موثوقية.", "mentally": "ذهنياً، {mech}.", "bond": "{name} {mech}.", "core": "في جوهره: {mech}.", "comm": "يتواصل بـ: {mech}.", "rising": "طالع {lagna}. {sun}. عندما تصعب الأمور، {moon}."},
    }
    tpl = TPL.get(lang, TPL["en"])

    # Build stress description
    stress_lines = []
    stress_lines.append(tpl["stress"].format(name=name, mech=moon_mech))
    if pf.get("Mars", 50) > 55:
        stress_lines.append(tpl["activated"].format(mech=mars_mech))
    elif pf.get("Mars", 50) < 35:
        stress_lines.append(tpl["energy_drops"].format(mech=mars_mech))
    if pf.get("Saturn", 50) > 55:
        stress_lines.append(tpl["fallback"].format(mech=saturn_mech))
    elif pf.get("Saturn", 50) < 35:
        stress_lines.append(tpl["loosens"].format(mech=saturn_mech))
    if mercury_house_mech:
        stress_lines.append(tpl["mentally"].format(mech=mercury_house_mech))
    descriptions["stress_lines"] = stress_lines[:3]

    # Bonding description
    bonding_lines = []
    bonding_lines.append(tpl["bond"].format(name=name, mech=venus_mech))
    if sun_house_mech:
        bonding_lines.append(tpl["core"].format(mech=sun_house_mech))
    bonding_lines.append(tpl["comm"].format(mech=mercury_mech))
    descriptions["bonding_lines"] = bonding_lines[:3]

    # Core mechanism
    lagna_name = SIGN_NAMES[lagna]
    descriptions["core_mechanism"] = tpl["rising"].format(lagna=lagna_name, sun=sun_mech, moon=moon_mech)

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


def _build_stress_lines(attachment, seed_base, user_id, chart=None, forces=None, name="", tone="direct", lang="en") -> list:
    """Build stress lines — chart-aware if data available, else fall back to templates."""
    if chart and forces and name:
        mechs = compute_mechanism_description(chart, forces, name, tone=tone, lang=lang)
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


def _build_bonding_lines(chart=None, forces=None, name="", seed_base="", user_id="", tone="direct", lang="en") -> list:
    """Build bonding lines — chart-aware if data available."""
    if chart and forces and name:
        mechs = compute_mechanism_description(chart, forces, name, tone=tone, lang=lang)
        return mechs.get("bonding_lines", [])
    # Fallback - bonding_lines is a dict with trait keys
    bonding_dict = _LIB.get("persona", {}).get("bonding_lines", {})
    if not bonding_dict:
        return []
    # Collect all lines from all trait buckets
    all_lines = []
    for trait_lines in bonding_dict.values():
        if isinstance(trait_lines, list):
            all_lines.extend(trait_lines)
    if not all_lines:
        return []
    lines = []
    for i in range(min(3, len(all_lines))):
        seed = _make_seed(seed_base, user_id, "bond", str(i))
        lines.append(_pick_one(all_lines, seed))
    return lines[:3]


def _build_attachment_line(attachment: str, seed_base: str, user_id: str, lang: str = "en") -> str:
    """Pick 1 attachment line, using language-specific library if available."""
    lib = _get_lib(lang)
    options = lib.get("persona", {}).get("attachment_line", {}).get(attachment, [])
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
    pair_indices: dict,
    match_type: str,
    tone: str = "direct",
    lang: str = "en",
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
    LIB = _get_lib(lang)  # language-specific library

    # --- 1. Core Polarity ---
    pol_lines = LIB["core_polarity"]["lines"].get(polarity, [])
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
    capstone_opts = LIB["core_polarity"]["capstone"].get(capstone_key, [])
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
    bonding_a = _build_bonding_lines(chart=chart_a, forces=pf_a, name=nameA, seed_base=seed_base, user_id=person_a["user_id"], tone=tone, lang=lang)
    bonding_b = _build_bonding_lines(chart=chart_b, forces=pf_b, name=nameB, seed_base=seed_base, user_id=person_b["user_id"], tone=tone, lang=lang)
    stress_a = _build_stress_lines(attach_a, seed_base, person_a["user_id"], chart=chart_a, forces=pf_a, name=nameA, tone=tone, lang=lang)
    stress_b = _build_stress_lines(attach_b, seed_base, person_b["user_id"], chart=chart_b, forces=pf_b, name=nameB, tone=tone, lang=lang)
    attach_line_a = _build_attachment_line(attach_a, seed_base, person_a["user_id"], lang=lang)
    attach_line_b = _build_attachment_line(attach_b, seed_base, person_b["user_id"], lang=lang)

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
    mech_a = compute_mechanism_description(chart_a, pf_a, nameA, tone=tone, lang=lang) if chart_a else None
    mech_b = compute_mechanism_description(chart_b, pf_b, nameB, tone=tone, lang=lang) if chart_b else None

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
    cr_trans = _lib_translations.get(lang, {}).get("charge_resilience", {})
    cr_labels = cr_trans.get("labels", {})
    cr_descs = cr_trans.get("descriptions", {})
    cr_moves = cr_trans.get("best_moves", {})

    if charge_val >= 60 and resilience_val >= 60:
        _cr_key = "high_high"
        cr_label = cr_labels.get(_cr_key, "High Charge, High Resilience")
        cr_desc = cr_descs.get(_cr_key, f"There's real energy between {nameA} and {nameB} — and enough structure to hold it. That's not common. The risk isn't the fire. It's assuming the container never needs maintenance.").replace("{A}", nameA).replace("{B}", nameB)
        cr_move = cr_moves.get(_cr_key, "Test the limits on purpose, not by accident. Controlled intensity beats accidental escalation.")
    elif charge_val >= 60 and resilience_val < 45:
        _cr_key = "high_low"
        cr_label = cr_labels.get(_cr_key, "High Charge, Low Resilience")
        cr_desc = cr_descs.get(_cr_key, f"The chemistry between {nameA} and {nameB} is obvious. What's less clear is whether it can survive a real test. The energy is there. The structure isn't — yet.").replace("{A}", nameA).replace("{B}", nameB)
        cr_move = cr_moves.get(_cr_key, "Build trust before testing intensity. Ground rules first.")
    elif charge_val < 35 and resilience_val >= 60:
        _cr_key = "low_high"
        cr_label = cr_labels.get(_cr_key, "Low Charge, High Resilience")
        cr_desc = cr_descs.get(_cr_key, f"The foundation between {nameA} and {nameB} is solid — but it's quiet. There's room for more than this. Comfort is good. But comfort without spark becomes routine.").replace("{A}", nameA).replace("{B}", nameB)
        cr_move = cr_moves.get(_cr_key, "Do something neither of you would normally do. Disruption isn't always bad.")
    elif charge_val < 35 and resilience_val < 45:
        _cr_key = "low_low"
        cr_label = cr_labels.get(_cr_key, "Low Charge, Low Resilience")
        cr_desc = cr_descs.get(_cr_key, f"This doesn't have a lot of energy, and it doesn't have a lot of structure either. That doesn't mean it's wrong — it means both people need to decide if they want to build this.").replace("{A}", nameA).replace("{B}", nameB)
        cr_move = cr_moves.get(_cr_key, "Honest conversation: is this something you both want to invest in?")
    else:
        _cr_key = "moderate"
        cr_label = cr_labels.get(_cr_key, "Moderate Charge, Moderate Resilience")
        cr_desc = cr_descs.get(_cr_key, f"Not explosive, not fragile. The dynamic between {nameA} and {nameB} could go either way. Small choices compound here — what you do in the next few months matters more than the numbers.").replace("{A}", nameA).replace("{B}", nameB)
        cr_move = cr_moves.get(_cr_key, "Stay attentive. Don't coast.")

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
    fp_intro_opts = LIB["friction_pattern"]["intro"]
    fp_intro = _pick_one(fp_intro_opts, _make_seed(seed_base, "friction_intro"))
    loop_steps = LIB["loops"]["steps"].get(loop_type, [])
    loop_tagline = LIB["loops"]["taglines"].get(loop_type, "")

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
    at_intro = _pick_one(LIB["attraction"]["intro"], _make_seed(seed_base, "attraction_intro"))
    at_bullet_keys = _attraction_bullet_keys(loop_type, I["structural_similarity"])
    at_bullets = []
    for bk in at_bullet_keys:
        bl = LIB["attraction"]["bullets"].get(bk, [])
        at_bullets.extend(bl)
    at_capstone = _pick_one(LIB["attraction"].get("capstone", [""]), _make_seed(seed_base, "attraction_capstone"))
    mag_bucket = "high" if I["attraction"] >= 70 else ("medium" if I["attraction"] >= 55 else "low")
    mag_bullets = LIB["attraction"]["magnetism_bullets"].get(mag_bucket, [])
    at_warning = _pick_one(LIB["attraction"]["warning"], _make_seed(seed_base, "attraction_warning"))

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
    _scores_trans = _lib_translations.get(lang, {}).get("scores", {})
    def _t_score(val):
        return _scores_trans.get(val, val)
    section_scores = {
        "id": "scores",
        "title": "Quick read",
        "security": _t_score(_label_security(security)),
        "tension": _t_score(_label_tension(I["attraction"])),
        "long_term": _t_score(_label_long_term(lt_score)),
        "recovery": _t_score(_label_recovery(I["repair"])),
        "charge": _t_score("High" if charge_val >= 65 else "Moderate" if charge_val >= 40 else "Low"),
        "resilience": _t_score("High" if resilience_val >= 65 else "Moderate" if resilience_val >= 40 else "Low"),
        "raw": {
            "security": round(security, 1),
            "long_term": round(lt_score, 1),
            "charge": round(charge_val, 1),
            "resilience": round(resilience_val, 1),
        }
    }
    sections.append(section_scores)

    # --- 6. Make It Work ---
    miw_intro = _pick_one(LIB["make_it_work"]["intro"], _make_seed(seed_base, "miw_intro"))
    miw_bullets = LIB["make_it_work"]["bullets"].get(loop_type, LIB["make_it_work"]["bullets"].get("low_signal", []))
    miw_capstone = _pick_one(LIB["make_it_work"]["capstone"], _make_seed(seed_base, "miw_capstone"))

    section_work = {
        "id": "make_it_work",
        "title": "If you want it to work, do this",
        "intro": miw_intro.replace("{A}", nameA).replace("{B}", nameB),
        "bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in miw_bullets],
        "capstone": miw_capstone.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_work)

    # --- 7. Breaks It ---
    bi_intro = _pick_one(LIB["breaks_it"]["intro"], _make_seed(seed_base, "bi_intro"))
    bi_bullets = LIB["breaks_it"]["bullets"].get(loop_type, LIB["breaks_it"]["bullets"].get("low_signal", []))
    bi_capstone_opts = LIB["breaks_it"]["capstone"].get(loop_type, LIB["breaks_it"]["capstone"].get("low_signal", [""]))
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

    pd_lines = LIB.get("power_dynamic", {}).get("lines", {}).get(pd_key, [])
    pd_unstruct_intro_opts = LIB.get("power_dynamic", {}).get("if_unstructured_intro", [])
    pd_unstruct_intro = _pick_one(pd_unstruct_intro_opts, _make_seed(seed_base, "pd_intro")) if pd_unstruct_intro_opts else ""

    # Pick unstructured bullets key
    pd_ub_keys = list(LIB.get("power_dynamic", {}).get("if_unstructured_bullets", {}).keys())
    pd_ub_key = pd_ub_keys[0] if pd_ub_keys else ""
    if pd_key in ("structure_vs_space", "control_vs_escape"):
        pd_ub_key = "control_escape"
    elif pd_key == "direct_vs_avoidant":
        pd_ub_key = "structure_flow"
    elif pd_key == "mutual_drift":
        pd_ub_key = "drift"
    elif I["structural_similarity"] >= 70:
        pd_ub_key = "mirror"
    pd_unstruct_bullets = LIB.get("power_dynamic", {}).get("if_unstructured_bullets", {}).get(pd_ub_key, [])

    section_power = {
        "id": "power_dynamic",
        "title": "Who ends up carrying it",
        "lines": [l.replace("{A}", nameA).replace("{B}", nameB) for l in pd_lines] if isinstance(pd_lines, list) else [],
        "if_unstructured_intro": pd_unstruct_intro.replace("{A}", nameA).replace("{B}", nameB) if pd_unstruct_intro else "",
        "if_unstructured_bullets": [b.replace("{A}", nameA).replace("{B}", nameB) for b in pd_unstruct_bullets] if isinstance(pd_unstruct_bullets, list) else [],
    }
    sections.append(section_power)

    # --- 9. Honest Read (enriched with Charge × Resilience) ---
    hr_intro_opts = LIB.get("honest_read", {}).get("intro", [])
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

    hr_bullets = LIB.get("honest_read", {}).get("bullets", {}).get(hr_bullet_key, [])
    hr_closer_opts = LIB.get("honest_read", {}).get("closer", [])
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
    olt_lines = LIB.get("one_line_truth", {}).get("lines", {}).get(olt_key, [])
    olt = _pick_one(olt_lines, _make_seed(seed_base, "one_line_truth")) if olt_lines else ""

    section_truth = {
        "id": "one_line_truth",
        "title": "One-line truth",
        "line": olt.replace("{A}", nameA).replace("{B}", nameB),
    }
    sections.append(section_truth)

    # ═══ ENHANCEMENTS v1.1 — INTEGRATED ═══
    
    # 1. Confidence Qualifiers
    confidence_section = {
        "id": "confidence_qualifiers",
        "title": "How confident is this reading",
        "indices": {
            "attraction": {
                "score": round(I["attraction"], 1),
                "confidence": _get_confidence_qualifier(I["attraction"])
            },
            "friction": {
                "score": round(I["friction"], 1),
                "confidence": _get_confidence_qualifier(I["friction"])
            },
            "stability": {
                "score": round(I["stability"], 1),
                "confidence": _get_confidence_qualifier(I["stability"])
            },
            "repair": {
                "score": round(I["repair"], 1),
                "confidence": _get_confidence_qualifier(I["repair"])
            }
        }
    }
    sections.append(confidence_section)
    
    # 2. Catch It Early Moment
    catch_pattern = "withdrawal" if "withdraw" in loop_type else "escalation" if "volatility" in loop_type or "hot" in loop_type else "avoidance"
    catch_early = _get_catch_it_early_moment(loop_type, catch_pattern)
    if catch_early:
        sections.append({
            "id": "catch_it_early",
            "title": "Catch it early",
            "moment": catch_early.replace("{A}", nameA).replace("{B}", nameB)
        })
    
    # 3. You Both Comparison
    you_both = _get_you_both_comparison(pf_a, pf_b)
    if you_both:
        sections.append({
            "id": "you_both",
            "title": "What you share",
            "comparison": you_both.replace("{A}", nameA).replace("{B}", nameB).replace("{person_a}", nameA).replace("{person_b}", nameB)
        })
    
    # 4. Temporal Framing
    temporal = _get_temporal_framing("current")
    sections.append({
        "id": "temporal_framing",
        "title": "Right now",
        "prefix": temporal
    })
    
    # 5. Expanded Capstone
    expanded = _get_expanded_capstone(match_type, seed_base)
    if expanded:
        sections.append({
            "id": "expanded_capstone",
            "title": "The deeper pattern",
            "capstone": expanded.replace("{A}", nameA).replace("{B}", nameB)
        })
    
    # 6. Combo-Aware Traits
    combo_a = _get_combo_aware_trait(
        traits_a.get("BondingDepth", 50),
        traits_a.get("ExclusivityNeed", 50),
        pf_a.get("Moon"),
        pf_a.get("Saturn")
    )
    combo_b = _get_combo_aware_trait(
        traits_b.get("BondingDepth", 50),
        traits_b.get("ExclusivityNeed", 50),
        pf_b.get("Moon"),
        pf_b.get("Saturn")
    )
    if combo_a or combo_b:
        sections.append({
            "id": "combo_traits",
            "title": "Your unique pattern",
            "persona_a": {"name": nameA, "trait": combo_a} if combo_a else {},
            "persona_b": {"name": nameB, "trait": combo_b} if combo_b else {}
        })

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
        
        # ═══ ENHANCEMENT SECTIONS v1.1 ═══
        elif sec["id"] == "confidence_qualifiers":
            md_lines.append("Key scores and how much to trust them:")
            md_lines.append("")
            for idx_name, idx_data in sec.get("indices", {}).items():
                md_lines.append(f"- **{idx_name.capitalize()}**: {idx_data['score']} — *{idx_data['confidence']}*")
            md_lines.append("")
        
        elif sec["id"] == "catch_it_early":
            if sec.get("moment"):
                md_lines.append(f"**{sec['moment']}**")
                md_lines.append("")
        
        elif sec["id"] == "you_both":
            if sec.get("comparison"):
                md_lines.append(f"**{sec['comparison']}**")
                md_lines.append("")
        
        elif sec["id"] == "temporal_framing":
            if sec.get("prefix"):
                md_lines.append(f"*{sec['prefix']}*")
                md_lines.append("")
        
        elif sec["id"] == "expanded_capstone":
            if sec.get("capstone"):
                md_lines.append(f"*{sec['capstone']}*")
                md_lines.append("")
        
        elif sec["id"] == "combo_traits":
            for who_key in ["persona_a", "persona_b"]:
                p = sec.get(who_key, {})
                if p.get("trait"):
                    md_lines.append(f"**{p.get('name', who_key)}**: {p['trait']}")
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

    # ═══ ADD V2 INTERPRETATION LAYER ═══
    v2_interpretation = {}
    if INTERPRETATION_V2_AVAILABLE:
        try:
            # Get behavioral forces from profile if available
            behavioral_a = person_a.get('behavioral_forces', {})
            behavioral_b = person_b.get('behavioral_forces', {})
            
            # Compute ratios from forces if not provided
            ratios_a = person_a.get('behavioral_ratios', {})
            ratios_b = person_b.get('behavioral_ratios', {})
            
            # Fallback: compute ratios from forces
            if not ratios_a and behavioral_a:
                ratios_a = {
                    'drive_vs_structure': behavioral_a.get('drive', 50) / max(behavioral_a.get('structure', 50), 0.1),
                    'drive_vs_bonding': behavioral_a.get('drive', 50) / max(behavioral_a.get('bonding', 50), 0.1),
                    'bonding_vs_identity': behavioral_a.get('bonding', 50) / max(behavioral_a.get('identity', 50), 0.1),
                    'structure_vs_expansion': behavioral_a.get('structure', 50) / max(behavioral_a.get('expansion', 50), 0.1),
                    'cognition_vs_drive': behavioral_a.get('cognition', 50) / max(behavioral_a.get('drive', 50), 0.1),
                }
            if not ratios_b and behavioral_b:
                ratios_b = {
                    'drive_vs_structure': behavioral_b.get('drive', 50) / max(behavioral_b.get('structure', 50), 0.1),
                    'drive_vs_bonding': behavioral_b.get('drive', 50) / max(behavioral_b.get('bonding', 50), 0.1),
                    'bonding_vs_identity': behavioral_b.get('bonding', 50) / max(behavioral_b.get('identity', 50), 0.1),
                    'structure_vs_expansion': behavioral_b.get('structure', 50) / max(behavioral_b.get('expansion', 50), 0.1),
                    'cognition_vs_drive': behavioral_b.get('cognition', 50) / max(behavioral_b.get('drive', 50), 0.1),
                }
            
            v2_a = generate_interpretation_v2(
                pf_a, behavioral_a, ratios_a, 'intimacy'
            )
            v2_b = generate_interpretation_v2(
                pf_b, behavioral_b, ratios_b, 'intimacy'
            )
            
            # Generate pair comparison
            pair_comparison = generate_pair_comparison(
                {'behavioral_ratios': ratios_a},
                {'behavioral_ratios': ratios_b}
            )
            
            v2_interpretation = {
                "enabled": True,
                "version": "2.0",
                "person_a": {
                    "dominant_planets": get_dominant_forces(pf_a, 3),
                    "dominant_behavioral": v2_a.get('dominant_behavioral', []),
                    "ratio_language": v2_a.get('ratio_language', {}),
                    "warnings": v2_a.get('warnings', [])
                },
                "person_b": {
                    "dominant_planets": get_dominant_forces(pf_b, 3),
                    "dominant_behavioral": v2_b.get('dominant_behavioral', []),
                    "ratio_language": v2_b.get('ratio_language', {}),
                    "warnings": v2_b.get('warnings', [])
                },
                "pair_comparison": pair_comparison
            }
        except Exception as e:
            v2_interpretation = {"enabled": False, "error": str(e)}
    else:
        v2_interpretation = {"enabled": False, "reason": "v2_not_available"}

    report_json["interpretation_v2"] = v2_interpretation

    return {
        "report_markdown": report_md,
        "report_json": report_json,
    }
