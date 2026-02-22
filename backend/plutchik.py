"""
PRISM × Plutchik Emotional Mapping v1.0

Deterministic computation of pair emotional profiles using Plutchik's Wheel.
Inputs: PairIndices + LoopType + AttachmentLabels
Outputs: good_state + stress_state emotion vectors, top emotions, dyads
"""

PLUTCHIK_VERSION = "plutchik_v1.0"

EMOTIONS = ["joy", "trust", "fear", "surprise", "sadness", "disgust", "anger", "anticipation"]

# Dyad definitions (adjacent pairs on Plutchik's wheel)
DYADS = [
    ("love", "joy", "trust"),
    ("submission", "trust", "fear"),
    ("awe", "fear", "surprise"),
    ("disapproval", "surprise", "sadness"),
    ("remorse", "sadness", "disgust"),
    ("contempt", "disgust", "anger"),
    ("aggressiveness", "anger", "anticipation"),
    ("optimism", "anticipation", "joy"),
]

# Tie-breaker order for dominant emotion selection
TIE_ORDER = ["trust", "joy", "anticipation", "fear", "anger", "sadness", "surprise", "disgust"]

# Loop-type overrides: { emotion: delta }
LOOP_OVERRIDES = {
    "pursuer_withdrawer": {"fear": 15, "anger": 10, "sadness": 10, "trust": -10},
    "volatility": {"anger": 20, "fear": 15, "surprise": 10, "trust": -15, "joy": -10},
    "hot_cold": {"surprise": 20, "anticipation": 15, "fear": 10, "trust": -10},
    "power_strain": {"anger": 15, "disgust": 15, "trust": -15, "fear": 5},
    "over_structured": {"joy": -10, "anticipation": -10, "trust": 5, "sadness": 5},
    "high_harmony": {"trust": 15, "joy": 10, "fear": -10, "anger": -10, "sadness": -5},
    "mirror_amplification": {"surprise": 10, "anger": 5, "fear": 5},  # trust handled specially
    "low_signal": {},  # neutral — no emotional push in any direction
}

# Mirror amplification special trust handling
MIRROR_TRUST_GOOD = 5
MIRROR_TRUST_STRESS = -10

# Attachment pair modifiers (stress state only)
def _attachment_modifiers(attach_a, attach_b):
    """Return stress-state emotion deltas based on attachment pair."""
    mods = {}
    a_set = {attach_a, attach_b}

    # Check specific combinations
    if "anxious_leaning" in a_set and "avoidant_leaning" in a_set:
        mods = {"fear": 10, "sadness": 10, "anger": 5, "trust": -10}
    elif attach_a == "anxious_leaning" and attach_b == "anxious_leaning":
        mods = {"fear": 10, "surprise": 5, "trust": -5}
    elif attach_a == "avoidant_leaning" and attach_b == "avoidant_leaning":
        mods = {"sadness": 10, "trust": -5, "anticipation": -5}
    elif "mixed_risk" in a_set:
        mods = {"surprise": 10, "anger": 5, "trust": -5}

    # Secure involved bonus (at least one secure)
    if "secure_leaning" in a_set:
        secure_mods = {"fear": -5, "anger": -5, "trust": 5}
        for k, v in secure_mods.items():
            mods[k] = mods.get(k, 0) + v

    return mods


def _clamp(x):
    return max(0.0, min(100.0, x))


def _bucket(x):
    if x >= 65:
        return "high"
    if x >= 40:
        return "medium"
    return "low"


def compute_plutchik_pair_emotion(indices, loop_type, attach_a=None, attach_b=None):
    """
    Compute Plutchik emotional profile for a pair.
    Returns good_state and stress_state with vectors, top emotions, and dyads.
    """
    # Normalization helpers
    A = indices.get("attraction", 50)
    F = indices.get("friction", 50)
    stab = indices.get("stability", 50)
    rep = indices.get("repair", 50)
    P = indices.get("power_imbalance", 50)
    S = indices.get("structural_similarity", 50)
    U = 100 - stab  # instability
    R = 100 - rep    # non-repair

    # ─── 3.1 Good-state base emotions ───
    good_base = {
        "joy": _clamp(0.55*A + 0.25*stab + 0.20*rep - 0.25*F),
        "trust": _clamp(0.55*stab + 0.35*rep + 0.10*S - 0.35*P),
        "anticipation": _clamp(0.60*A + 0.25*S - 0.20*F - 0.10*P),
        "surprise": _clamp(0.25*U + 0.15*F - 0.10*stab),
        "fear": _clamp(0.30*U + 0.20*R + 0.20*P + 0.10*F - 0.30*rep),
        "anger": _clamp(0.50*F + 0.20*P + 0.10*U - 0.25*rep),
        "sadness": _clamp(0.25*R + 0.20*U + 0.10*(100-A) - 0.15*stab - 0.10*rep),
        "disgust": _clamp(0.40*P + 0.25*R + 0.15*F - 0.25*rep),
    }

    # ─── 3.2 Stress-state base emotions ───
    stress_base = {
        "fear": _clamp(0.40*U + 0.25*R + 0.20*P + 0.15*F),
        "anger": _clamp(0.55*F + 0.25*P + 0.15*U - 0.15*rep),
        "sadness": _clamp(0.35*R + 0.25*U + 0.15*(100-A) - 0.10*stab),
        "disgust": _clamp(0.45*P + 0.25*R + 0.20*F),
        "surprise": _clamp(0.40*U + 0.25*F + 0.10*(100-S)),
        "trust": _clamp(good_base["trust"] - 0.40*U - 0.30*R - 0.20*P - 0.15*F),
        "joy": _clamp(good_base["joy"] - 0.35*U - 0.30*F - 0.20*R),
        "anticipation": _clamp(0.50*A + 0.15*S + 0.10*F - 0.30*U),
    }

    # ─── 4) Loop-type overrides ───
    overrides = LOOP_OVERRIDES.get(loop_type, {})

    good_final = {}
    stress_final = {}
    for e in EMOTIONS:
        delta = overrides.get(e, 0)
        good_final[e] = _clamp(good_base[e] + delta)
        stress_final[e] = _clamp(stress_base[e] + delta)

    # Mirror amplification special trust handling
    if loop_type == "mirror_amplification":
        good_final["trust"] = _clamp(good_final["trust"] + MIRROR_TRUST_GOOD)
        stress_final["trust"] = _clamp(stress_final["trust"] + MIRROR_TRUST_STRESS)

    # ─── 5) Attachment modifiers (stress only) ───
    if attach_a and attach_b:
        att_mods = _attachment_modifiers(attach_a, attach_b)
        for e, delta in att_mods.items():
            if e in stress_final:
                stress_final[e] = _clamp(stress_final[e] + delta)

    # ─── 6) Dyad computation ───
    def compute_dyads(vector):
        dyad_scores = []
        for name, e1, e2 in DYADS:
            score = min(vector[e1], vector[e2])
            if score >= 40:
                dyad_scores.append((name, round(score, 1)))
        dyad_scores.sort(key=lambda x: (-x[1], [d[0] for d in DYADS].index(x[0])))
        return dyad_scores[:2]

    # ─── 7) Dominant emotion selection ───
    def top_emotions(vector):
        sorted_emo = sorted(
            [(e, round(vector[e], 1)) for e in EMOTIONS],
            key=lambda x: (-x[1], TIE_ORDER.index(x[0]))
        )
        return sorted_emo[:2]

    # Round final vectors
    good_rounded = {e: round(v, 1) for e, v in good_final.items()}
    stress_rounded = {e: round(v, 1) for e, v in stress_final.items()}

    good_state = {
        "vector": good_rounded,
        "top": top_emotions(good_final),
        "dyads": compute_dyads(good_final),
    }
    stress_state = {
        "vector": stress_rounded,
        "top": top_emotions(stress_final),
        "dyads": compute_dyads(stress_final),
    }

    return {
        "good_state": good_state,
        "stress_state": stress_state,
        "loop_type": loop_type,
        "attachment_pair": f"{attach_a or 'unknown'}_{attach_b or 'unknown'}",
        "emotion_version": PLUTCHIK_VERSION,
    }


# ─── Emotion color mapping for UI ───
EMOTION_COLORS = {
    "joy": "#F6E6A8",
    "trust": "#BFD8C1",
    "fear": "#C9C3F5",
    "surprise": "#B7D3F2",
    "sadness": "#B7D3F2",
    "disgust": "#E2B6D5",
    "anger": "#F4B6B6",
    "anticipation": "#F6C8A8",
}

DYAD_LABELS = {
    "love": "Love (joy + trust)",
    "submission": "Submission (trust + fear)",
    "awe": "Awe (fear + surprise)",
    "disapproval": "Disapproval (surprise + sadness)",
    "remorse": "Remorse (sadness + disgust)",
    "contempt": "Contempt (disgust + anger)",
    "aggressiveness": "Aggressiveness (anger + anticipation)",
    "optimism": "Optimism (anticipation + joy)",
}

# Driver explanations for UI "why" tooltips
EMOTION_DRIVERS = {
    "joy": "Driven by attraction + stability + repair",
    "trust": "Driven by stability + repair − power imbalance",
    "fear": "Driven by instability + low repair + power imbalance",
    "surprise": "Driven by instability + friction (unpredictability)",
    "sadness": "Driven by low attraction + low similarity + low repair",
    "disgust": "Driven by power imbalance + low repair + friction",
    "anger": "Driven by friction + power imbalance + instability",
    "anticipation": "Driven by attraction + similarity − friction",
}
