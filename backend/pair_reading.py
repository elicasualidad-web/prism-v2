"""
Prism Pair Reading Engine v1
Generates a 9-section narrative about how two people's systems interact.
Deterministic, template-based, no AI.
"""
import random

PLANET_LABELS = {
    "Sun": "Direction & Authority", "Moon": "Emotional Processing",
    "Mars": "Activation & Desire", "Mercury": "Articulation & Analysis",
    "Jupiter": "Expansion & Meaning", "Venus": "Bonding & Attraction",
    "Saturn": "Structure & Discipline", "Rahu": "Intensity & Obsession",
    "Ketu": "Detachment & Release",
}

# How each planet stabilizes / operates
STABILIZES_THROUGH = {
    "Sun": [
        "Knows where things should go — and says so",
        "Takes the lead without waiting for permission",
        "Sees past the immediate problem",
        "Grounds decisions in purpose, not just instinct",
    ],
    "Moon": [
        "Reads the room before anyone speaks",
        "Senses what people actually feel, not just what they say",
        "Catches the shift in emotional temperature early",
        "Holds emotional weight without flooding",
    ],
    "Mars": [
        "Moves toward problems instead of around them",
        "Names the real issue out loud",
        "Creates momentum when things stall",
        "Addresses what's happening, not just how it feels",
    ],
    "Mercury": [
        "Finds the exact word for the exact thing",
        "Cuts through ambiguity and names what's there",
        "Says the thing others are still circling",
        "Organizes complexity into something workable",
    ],
    "Jupiter": [
        "Anchors decisions in a larger why",
        "Sees further ahead than the current pressure",
        "Connects what's happening to what it means",
        "Keeps people pointed at something real",
    ],
    "Venus": [
        "Keeps the emotional temperature steady",
        "Makes others feel genuinely welcomed",
        "Softens the edge in tense moments",
        "Holds the thread between people without making it obvious",
    ],
    "Saturn": [
        "Builds structure where others work intuitively",
        "Shows up even when it's uncomfortable",
        "Thinks in years, not just right now",
        "Slow to promise — but always follows through",
    ],
    "Rahu": [
        "Goes further than most people are willing to go",
        "Can't stop until it's done — or something bigger arrives",
        "Disrupts what's comfortable to reach what's next",
        "Converts appetite into motion",
    ],
    "Ketu": [
        "Can let go when others hold on",
        "Doesn't need the room to validate them",
        "Stays clear-eyed without getting pulled in",
        "Knows what actually matters and what doesn't",
    ],
}

# What each attachment pairing looks like under stress
ATTACHMENT_PAIR_DYNAMIC = {
    ("secure_leaning", "secure_leaning"): {
        "headline": "Two secure systems. High baseline stability.",
        "person_a": ["Processes internally before externalizing", "Returns to baseline after conflict", "Does not escalate without reason"],
        "person_b": ["Same — regulation holds", "Can hold space for conflict without collapsing", "Repair comes naturally to both"],
        "friction": "Conflict exists — but it does not spiral. The risk here is complacency, not explosion.",
        "direction": "Neither chases. Neither withdraws hard. Resolution is usually possible.",
    },
    ("secure_leaning", "anxious_leaning"): {
        "headline": "Stable meets sensitive. Grounding meets monitoring.",
        "person_a": ["Processes without urgency", "May feel crowded by emotional pressure", "Holds steady when other escalates"],
        "person_b": ["Seeks reassurance faster than A can provide it", "Tracks distance as a signal", "Moves toward when unsure"],
        "friction": "A's internal processing reads as withdrawal to B. B's emotional monitoring reads as pressure to A.",
        "direction": "A moves back. B moves toward. The loop tightens if neither names it.",
    },
    ("secure_leaning", "avoidant_leaning"): {
        "headline": "Stable meets contained. Both manage internally — but differently.",
        "person_a": ["Can hold the relationship without chasing", "Does not require constant contact", "Patient but not indefinitely"],
        "person_b": ["Needs space as genuine regulation — not punishment", "May go quiet before returning", "Bonds slowly but deeply when safe"],
        "friction": "Both contain. Neither may initiate repair explicitly. Distance can grow without either fully noticing.",
        "direction": "The relationship requires at least one to name the gap. Neither will do it automatically.",
    },
    ("anxious_leaning", "anxious_leaning"): {
        "headline": "Two monitoring systems. High emotional intensity.",
        "person_a": ["Seeks reassurance", "Tracks signals carefully", "Moves toward when uncertain"],
        "person_b": ["Same — mirror dynamic", "Both read each other's movements closely", "Both want certainty before it arrives"],
        "friction": "Both looking for security. Neither fully able to provide it because both need it.",
        "direction": "The loop can self-sustain. Without an anchor, escalation cycles.",
    },
    ("anxious_leaning", "avoidant_leaning"): {
        "headline": "The classic pursuer-withdrawer dynamic.",
        "person_a": ["Moves toward when uncertain", "Reads distance as signal to close", "Needs explicit reassurance"],
        "person_b": ["Withdraws when pressured", "Reads approach as encroachment", "Needs space before returning"],
        "friction": "A's pursuit triggers B's withdrawal. B's withdrawal triggers A's pursuit. The loop is automatic.",
        "direction": "A moves toward. B moves back. Until someone names the pattern, it runs itself.",
    },
    ("avoidant_leaning", "avoidant_leaning"): {
        "headline": "Two contained systems. High independence, low repair initiation.",
        "person_a": ["Withdraws to regulate", "Does not pursue", "Returns on own timeline"],
        "person_b": ["Same — both retreat", "Neither initiates repair", "Both functional but emotionally distant under stress"],
        "friction": "Distance compounds quietly. Both manage alone so well that together becomes optional.",
        "direction": "Neither chases. Neither pursues repair. The relationship can drift without conflict.",
    },
    ("fearful_avoidant", "secure_leaning"): {
        "headline": "Complex system meets stable ground.",
        "person_a": ["Approach-avoidance cycles activate under stress", "Wants closeness but distrusts it", "May test before trusting"],
        "person_b": ["Steady without requiring performance", "Does not punish the withdrawal", "Patient — but patience has a limit"],
        "friction": "A's complexity requires consistent presence from B. B may eventually interpret A's cycles as instability.",
        "direction": "If B remains steady and A can tolerate security — this stabilizes. If B tires of the cycles, it unravels.",
    },
    ("fearful_avoidant", "anxious_leaning"): {
        "headline": "Two volatile systems. High intensity, unpredictable cycles.",
        "person_a": ["Approach-avoidance at core", "Wants connection, fears it"],
        "person_b": ["Seeks reassurance urgently", "Reads A's withdrawal as rejection"],
        "friction": "A's ambivalence meets B's urgency. Neither provides the stability the other needs.",
        "direction": "This requires external structure or both developing internal regulation first.",
    },
    ("fearful_avoidant", "avoidant_leaning"): {
        "headline": "Complex system meets contained system.",
        "person_a": ["Cycles through closeness and distance", "Needs steady presence"],
        "person_b": ["Withdraws when pressured", "Does not pursue"],
        "friction": "A's approach phase is met with B's containment. A's withdrawal phase aligns with B's — distance doubles.",
        "direction": "The windows for connection are small and require both to show up at the same moment.",
    },
}

# What each loop type means for the pair
LOOP_PAIR_MECHANICS = {
    "hot_cold": {
        "where_works": ["When intensity is channeled into shared ambition", "Short-term projects with clear endpoints", "Situations where the chemistry itself is the output"],
        "biggest_risk": "The intensity becomes addictive. Without realizing it, you may recreate the tension just to feel the spark again.",
        "emotional_undercurrent": "The chemistry is strong. The question is whether the foundation is strong enough to hold it.",
    },
    "pursuer_withdrawer": {
        "where_works": ["When the pursuer learns to self-source security", "When the withdrawer learns to communicate retreat in advance", "When distance is explicitly agreed as regulation — not punishment"],
        "biggest_risk": "The gap between reach and retreat becomes the dominant story. Neither ends up getting what they actually need.",
        "emotional_undercurrent": "One of you reaches. The other retreats. If that pattern never gets named, it becomes the relationship.",
    },
    "volatility": {
        "where_works": ["Short-cycle collaboration with clear ownership", "Environments where directness is shared and expected", "Work relationships more than intimate ones"],
        "biggest_risk": "Escalation becomes the default communication style. Repair gets harder with each cycle.",
        "emotional_undercurrent": "There is genuine care beneath the heat. The risk is that the heat eventually outweighs it.",
    },
    "high_harmony": {
        "where_works": ["Any context requiring consistent warmth and collaboration", "Long-term relationships where stability compounds", "Environments where neither needs to dominate"],
        "biggest_risk": "The ease becomes evasion. Topics that need confrontation stay beneath the surface until they surface badly.",
        "emotional_undercurrent": "This feels stable. The real question is whether you've been confusing safety with aliveness.",
    },
    "power_strain": {
        "where_works": ["When authority lines are explicit and respected", "Short engagements with defined scope", "When one leads and the other executes without resentment"],
        "biggest_risk": "The adaptation becomes invisible. Resentment builds in the person who adjusts consistently.",
        "emotional_undercurrent": "One person is carrying more of the structural weight. That only holds until it doesn't.",
    },
    "mirror_amplification": {
        "where_works": ["Creative collaboration where shared intensity is the fuel", "When both are regulated — the output is remarkable", "Innovation environments that reward divergence from norm"],
        "biggest_risk": "The same blind spots align. Both avoid the same thing — and it grows unchecked.",
        "emotional_undercurrent": "They recognize themselves in each other. That's both the draw and the trap.",
    },
    "over_structured": {
        "where_works": ["Operational partnerships with clear deliverables", "Any context requiring reliability over spontaneity", "Institutional or long-term professional engagements"],
        "biggest_risk": "The structure becomes the relationship. When the project ends, so does the connection.",
        "emotional_undercurrent": "The safety here is real. The question is whether there's enough aliveness inside it.",
    },
    "low_signal": {
        "where_works": ["Contexts that require minimal interpersonal friction", "Parallel work rather than integrated collaboration", "Relationships that are functional rather than deep"],
        "biggest_risk": "Neither notices the drift until they are already gone. There is no explosion. Just absence.",
        "emotional_undercurrent": "Something could be here. Neither has taken the step to find out.",
    },
}

# Power dynamic templates
POWER_DYNAMIC_TEXT = {
    "even": {
        "setup": "Neither system dominates. Decisions feel mutual. Authority is not contested.",
        "works_when": "Roles are differentiated even within equality. If both try to hold the same space, even balance can create friction.",
        "breaks_when": "Both defer simultaneously. Without someone willing to drive, the pairing loses momentum.",
    },
    "slight": {
        "setup": "One person consistently frames more than the other. It is subtle — rarely named.",
        "works_when": "The framing person holds vision. The other holds execution. The asymmetry serves the output.",
        "breaks_when": "The person who adapts more begins to track the asymmetry. Once they name it — aloud or internally — the dynamic shifts.",
    },
    "uneven": {
        "setup": "One person carries the structural weight. The other follows. This is stable only if both accept it explicitly.",
        "works_when": "The follower genuinely defers and finds meaning in execution. The leader acknowledges the contribution.",
        "breaks_when": "The follower realizes their deference is being assumed rather than earned. Withdrawal or resistance follows.",
    },
}

# Psychological perception under stress
STRESS_PERCEPTION = {
    "Mercury": ["Analyzes when you needed to be felt", "The precision reads as coldness", "Structures the problem when you wanted someone to sit inside it"],
    "Sun": ["Takes charge when you needed to be consulted", "The certainty leaves no room for your read of the situation", "When he leads, it can feel handled instead of heard"],
    "Mars": ["Pushes before you're ready", "Direct — but without space for how things actually landed", "Moves through the problem when you needed to stay in it longer"],
    "Saturn": ["Structure without warmth", "The rules feel more important than what you're going through", "Comfort with discipline can read as comfort with distance"],
    "Venus": ["Softens the tone when you needed the issue named", "Manages how things feel before addressing what's actually happening", "The conflict gets smoothed over before it gets resolved"],
    "Moon": ["Brings feeling into spaces that needed structure", "The relational priority can delay the practical one", "Makes the emotional register the lens even when the situation needed a clearer read"],
    "Jupiter": ["Vision without grounding in the immediate", "The big picture can leave the actual problem unaddressed", "Meaning-making that bypasses the concrete situation"],
    "Rahu": ["The intensity becomes pressure", "Moves faster than you can track or process", "What was stable gets disrupted in the forward push"],
    "Ketu": ["Goes quiet when you needed them present", "The stillness reads as checked-out, not regulated", "Turns inward when the situation needed outward investment"],
}


def _dominant(forces: dict, n: int = 2) -> list:
    if not forces:
        return ["Mercury", "Venus"]
    sorted_f = sorted([(k, v) for k, v in forces.items() if isinstance(v, (int, float))], key=lambda x: x[1], reverse=True)
    return [p for p, _ in sorted_f[:n]]


def _att_pair_key(a: str, b: str) -> tuple:
    order = ["secure_leaning", "anxious_leaning", "avoidant_leaning", "fearful_avoidant"]
    ai = order.index(a) if a in order else 0
    bi = order.index(b) if b in order else 0
    # Sort so we always look up in same order
    if ai <= bi:
        return (a, b)
    return (b, a)


def _att_label(att: str) -> str:
    return {"secure_leaning": "Secure", "anxious_leaning": "Anxious", "avoidant_leaning": "Avoidant", "fearful_avoidant": "Mixed / Fearful"}.get(att, att)


def _power_tier(pi: float) -> str:
    if pi < 20:
        return "even"
    if pi < 40:
        return "slight"
    return "uneven"


def render_pair_reading(
    name_a: str, name_b: str,
    forces_a: dict, forces_b: dict,
    attachment_a: str, attachment_b: str,
    loop_type: str,
    what_strengthens: list,
    what_weakens: list,
    honest_truth: str,
    power_balance: float,
    match_tagline: str,
    variation: int = 0,
) -> dict:
    """Generate 9-section pair reading from compatibility data."""
    v = variation % 3

    dom_a = _dominant(forces_a, 3)
    dom_b = _dominant(forces_b, 3)

    def _score(forces, planet):
        return round(forces.get(planet, 0), 1)

    # ── 1. Pure Mechanics ──
    stab_a = STABILIZES_THROUGH.get(dom_a[0], ["Structural clarity", "Direction", "Containment"])
    stab_b = STABILIZES_THROUGH.get(dom_b[0], ["Harmony", "Connection", "Adaptation"])
    diff_note = _pure_mechanics_diff(dom_a[0], dom_b[0])

    section1 = {
        "id": "pure_mechanics",
        "title": "Pure Mechanics",
        "subtitle": "How their systems interact",
        "person_a": {"name": name_a, "dominant": PLANET_LABELS.get(dom_a[0], dom_a[0]), "stabilizes": stab_a},
        "person_b": {"name": name_b, "dominant": PLANET_LABELS.get(dom_b[0], dom_b[0]), "stabilizes": stab_b},
        "difference_note": diff_note,
        "calc": [
            f"{name_a}'s dominant planet: {PLANET_LABELS.get(dom_a[0], dom_a[0])} — force score {_score(forces_a, dom_a[0])}/100.",
            f"{name_b}'s dominant planet: {PLANET_LABELS.get(dom_b[0], dom_b[0])} — force score {_score(forces_b, dom_b[0])}/100.",
            f"The dominant planet is simply whichever of the 9 planets scored highest. That score determines the person's primary operating mode.",
            f"{name_a} top forces: " + ", ".join(f"{PLANET_LABELS.get(p,p).split(' ')[0]} {_score(forces_a, p)}" for p in dom_a[:3]) + ".",
            f"{name_b} top forces: " + ", ".join(f"{PLANET_LABELS.get(p,p).split(' ')[0]} {_score(forces_b, p)}" for p in dom_b[:3]) + ".",
        ],
    }

    # ── 2. Core Mechanics ──
    core_a = _core_mechanics(dom_a[0], attachment_a)
    core_b = _core_mechanics(dom_b[0], attachment_b)
    resolution_conflict = _resolution_conflict(dom_a[0], dom_b[0], attachment_a, attachment_b)

    section2 = {
        "id": "core_mechanics",
        "title": "Core Mechanics",
        "person_a": {"name": name_a, "traits": core_a},
        "person_b": {"name": name_b, "traits": core_b},
        "dynamic": resolution_conflict,
        "calc": [
            f"{name_a}: dominant {PLANET_LABELS.get(dom_a[0], dom_a[0])} ({_score(forces_a, dom_a[0])}) + attachment '{attachment_a.replace('_', ' ')}'.",
            f"{name_b}: dominant {PLANET_LABELS.get(dom_b[0], dom_b[0])} ({_score(forces_b, dom_b[0])}) + attachment '{attachment_b.replace('_', ' ')}'.",
            f"Resolution orientation: planets in (Sun, Mars, Mercury, Saturn) = direct. Planets in (Venus, Moon, Jupiter, Ketu) = smooth.",
            f"{name_a} → {'Direct' if dom_a[0] in ('Sun','Mars','Mercury','Saturn') else 'Smooth'}. {name_b} → {'Direct' if dom_b[0] in ('Sun','Mars','Mercury','Saturn') else 'Smooth'}.",
        ],
    }

    # ── 3. Psychological Dynamic ──
    def _observer_lens(observer_dom: str, observer_attachment: str):
        dom_lens = {
            "Mercury": "through an analytical lens",
            "Sun": "through an authority/signal lens",
            "Mars": "through an urgency/action lens",
            "Saturn": "through a structure/reliability lens",
            "Venus": "through harmony and tone",
            "Moon": "through emotional safety",
            "Jupiter": "through meaning and future orientation",
            "Rahu": "through intensity and acceleration",
            "Ketu": "through distance and boundary",
        }
        att_lens = {
            "secure_leaning": "and usually assumes goodwill first",
            "anxious_leaning": "and is more sensitive to ambiguity",
            "avoidant_leaning": "and is more sensitive to pressure",
            "fearful_avoidant": "and can switch between pull and distance",
        }
        return dom_lens.get(observer_dom, "through a mixed lens"), att_lens.get(observer_attachment, "")

    def _apply_lens(base_items: list, observer_dom: str, observer_attachment: str):
        dom_text, att_text = _observer_lens(observer_dom, observer_attachment)
        out = []
        for i, item in enumerate(base_items[:3]):
            if i == 0:
                out.append(f"{item} — read {dom_text} {att_text}".strip())
            elif i == 1:
                out.append(f"{item} — interpreted {dom_text}".strip())
            else:
                out.append(item)
        return out[:3]

    base_a_sees_b = STRESS_PERCEPTION.get(dom_b[0], STRESS_PERCEPTION["Venus"])[:3]
    base_b_sees_a = STRESS_PERCEPTION.get(dom_a[0], STRESS_PERCEPTION["Mercury"])[:3]

    perc_a_sees_b = _apply_lens(base_a_sees_b, dom_a[0], attachment_a)
    perc_b_sees_a = _apply_lens(base_b_sees_a, dom_b[0], attachment_b)

    def _norm_line(x: str) -> str:
        return (x or '').split('—')[0].lower().strip()

    def _dedupe_with_fallback(items: list, fallback_pool: list, lens_text: str):
        out = []
        seen = set()
        for it in items:
            key = _norm_line(it)
            if key and key not in seen:
                out.append(it)
                seen.add(key)
        for cand in fallback_pool:
            ckey = _norm_line(cand)
            if ckey and ckey not in seen:
                out.append(f"{cand} — filtered through {lens_text}")
                seen.add(ckey)
            if len(out) >= 3:
                break
        return out[:3]

    # ensure each side has 3 UNIQUE lines before cross-side dedupe
    perc_a_sees_b = _dedupe_with_fallback(
        perc_a_sees_b,
        STRESS_PERCEPTION.get(dom_b[0], []) + STRESS_PERCEPTION.get('Mercury', []),
        _observer_lens(dom_a[0], attachment_a)[0],
    )
    perc_b_sees_a = _dedupe_with_fallback(
        perc_b_sees_a,
        STRESS_PERCEPTION.get(dom_a[0], []) + STRESS_PERCEPTION.get('Ketu', []),
        _observer_lens(dom_b[0], attachment_b)[0],
    )

    # enforce directional uniqueness (avoid mirrored wording)
    normalized_a = {_norm_line(x) for x in perc_a_sees_b}
    fallback_for_b = STRESS_PERCEPTION.get(dom_b[0], STRESS_PERCEPTION["Mercury"]) + STRESS_PERCEPTION.get("Ketu", [])
    for i, txt in enumerate(list(perc_b_sees_a)):
        if _norm_line(txt) in normalized_a:
            alt = None
            for cand in fallback_for_b:
                if _norm_line(cand) not in normalized_a and _norm_line(cand) not in {_norm_line(y) for y in perc_b_sees_a}:
                    alt = cand
                    break
            if alt:
                perc_b_sees_a[i] = f"{alt} — filtered through { _observer_lens(dom_b[0], attachment_b)[0] }"

    psych_note = "Neither perception is wrong. They're each seeing through the other person's stress pattern, filtered by their own lens."

    section3 = {
        "id": "psychological",
        "title": "Psychological Dynamic",
        "a_perceives_b": {"label": f"How {name_a} perceives {name_b} under stress", "items": perc_a_sees_b},
        "b_perceives_a": {"label": f"How {name_b} perceives {name_a} under stress", "items": perc_b_sees_a},
        "note": psych_note,
        "calc": [
            f"Each side starts from the OTHER person's dominant-planet stress signature, then applies the OBSERVER's lens (dominant + attachment).",
            f"{name_a} lens: {PLANET_LABELS.get(dom_a[0], dom_a[0])} + {attachment_a.replace('_', ' ')}. Target signature: {PLANET_LABELS.get(dom_b[0], dom_b[0])} ({_score(forces_b, dom_b[0])}).",
            f"{name_b} lens: {PLANET_LABELS.get(dom_b[0], dom_b[0])} + {attachment_b.replace('_', ' ')}. Target signature: {PLANET_LABELS.get(dom_a[0], dom_a[0])} ({_score(forces_a, dom_a[0])}).",
            "A non-duplication pass enforces directional wording, so A→B and B→A do not collapse into mirrored reads.",
        ],
    }

    # ── 4. Attachment Dynamic ──
    att_key = _att_pair_key(attachment_a, attachment_b)
    att_data = ATTACHMENT_PAIR_DYNAMIC.get(att_key, ATTACHMENT_PAIR_DYNAMIC.get(("secure_leaning", "secure_leaning")))

    # Ensure person_a always maps to name_a
    if att_key[0] == attachment_a:
        pa_traits = att_data.get("person_a", [])
        pb_traits = att_data.get("person_b", [])
    else:
        pa_traits = att_data.get("person_b", [])
        pb_traits = att_data.get("person_a", [])

    section4 = {
        "id": "attachment",
        "title": "Attachment Dynamic",
        "headline": att_data.get("headline", ""),
        "person_a": {"name": name_a, "style": _att_label(attachment_a), "traits": pa_traits},
        "person_b": {"name": name_b, "style": _att_label(attachment_b), "traits": pb_traits},
        "friction": att_data.get("friction", ""),
        "direction": att_data.get("direction", ""),
        "calc": [
            f"Attachment is computed from planetary force scores: Anxiety Index = Moon×0.55 + Rahu×0.25 + (100−Saturn)×0.20. Avoidance Index = Saturn×0.45 + Ketu×0.35.",
            f"{name_a}: Moon={_score(forces_a,'Moon')}, Saturn={_score(forces_a,'Saturn')}, Rahu={_score(forces_a,'Rahu')}, Ketu={_score(forces_a,'Ketu')} → {attachment_a.replace('_', ' ')}.",
            f"{name_b}: Moon={_score(forces_b,'Moon')}, Saturn={_score(forces_b,'Saturn')}, Rahu={_score(forces_b,'Rahu')}, Ketu={_score(forces_b,'Ketu')} → {attachment_b.replace('_', ' ')}.",
            "Thresholds: Anxious if Anxiety ≥ 65. Avoidant if Avoidance ≥ 55. Fearful if both. Secure otherwise.",
        ],
    }

    # ── 5. Power Dynamic ──
    power_tier = _power_tier(abs(power_balance))
    power_data = POWER_DYNAMIC_TEXT.get(power_tier, POWER_DYNAMIC_TEXT["even"])
    dominant_person = name_a if power_balance >= 30 else (name_b if power_balance <= -30 else None)

    section5 = {
        "id": "power",
        "title": "Power Dynamic",
        "setup": power_data["setup"],
        "works_when": power_data["works_when"],
        "breaks_when": power_data["breaks_when"],
        "dominant_person": dominant_person,
        "power_balance": round(abs(power_balance), 1),
        "calc": [
            f"Power imbalance score: {round(abs(power_balance), 1)}/100. Threshold: 0–20 = Even, 20–40 = Slight, 40+ = Uneven. Current: {power_tier.upper()}.",
            "This measures how asymmetric the two planetary force distributions are — how much one person's total force signature outweighs the other's.",
            "A high score does not mean one person is more powerful. It means the force vectors are more different in shape and weight.",
        ],
    }

    # ── 6. Where This Pair Works ──
    loop_data = LOOP_PAIR_MECHANICS.get(loop_type, LOOP_PAIR_MECHANICS["low_signal"])
    where_works = what_strengthens[:3] if what_strengthens else loop_data["where_works"]

    section6 = {
        "id": "where_works",
        "title": "Where This Works",
        "items": where_works,
        "condition": _where_works_condition(dom_a[0], dom_b[0]),
        "calc": [
            "Strengths are derived from threshold crossings in the 9 compatibility indices.",
            f"Loop type '{loop_type.replace('_', ' ')}' — classified from Friction, Stability, and Repair scores — shapes what contexts this pair thrives in.",
            f"Dominant pairing {PLANET_LABELS.get(dom_a[0], dom_a[0]).split()[0]} × {PLANET_LABELS.get(dom_b[0], dom_b[0]).split()[0]} determines the structural where-works condition.",
        ],
    }

    # ── 7. Biggest Risk ──
    risks = what_weakens[:3] if what_weakens else [loop_data["biggest_risk"]]

    section7 = {
        "id": "biggest_risk",
        "title": "Biggest Risk",
        "risks": risks,
        "core_risk": loop_data["biggest_risk"],
        "calc": [
            f"Conflict loop '{loop_type.replace('_', ' ')}' is the primary risk driver — classified from Friction ({round(forces_a.get('Mars',50)*0.3 + forces_b.get('Mars',50)*0.3, 0):.0f} combined Mars activation), Stability, and Repair capacity.",
            "Individual risks are triggered when specific index thresholds are crossed: Friction ≥ 55, Repair < 40, Power imbalance ≥ 40, or structural similarity ≥ 75 with low friction.",
        ],
    }

    # ── 8. Emotional Undercurrent ──
    section8 = {
        "id": "emotional_undercurrent",
        "title": "Emotional Undercurrent",
        "text": honest_truth or loop_data["emotional_undercurrent"],
        "loop_undercurrent": loop_data["emotional_undercurrent"],
        "calc": [
            "The emotional undercurrent is derived from the Charge × Resilience combination.",
            "High Charge + High Resilience → 'real heat with ground beneath it'.",
            "High Charge + Low Resilience → 'obvious energy, unclear if it survives real pressure'.",
            "Low Charge + High Resilience → 'solid but quiet — comfort without spark'.",
            "Charge is computed from Mars↔Mars amplification + Venus↔Mars + Rahu↔Venus + element polarity. Resilience from Saturn depth + Moon depth + Ketu alignment.",
        ],
    }

    # ── 9. One-Line Truth ──
    section9 = {
        "id": "one_line_truth",
        "title": "One-Line Truth",
        "text": match_tagline or f"{name_a} and {name_b} — when the structure is right, the potential is real.",
    }

    return {
        "name_a": name_a,
        "name_b": name_b,
        "sections": [section1, section2, section3, section4, section5, section6, section7, section8, section9],
    }


def _pure_mechanics_diff(p1: str, p2: str) -> str:
    combos = {
        ("Mercury", "Venus"): f"One stabilizes through precision of thought. The other through warmth of connection. That difference is not opposition — but it creates distinct expectations under pressure.",
        ("Sun", "Moon"): f"One stabilizes through authority. The other through emotional attunement. Direction versus sensitivity — the tension is structural, not personal.",
        ("Saturn", "Venus"): f"One stabilizes through order and standards. The other through harmony and warmth. Discipline meets accommodation — and they do not always speak the same language.",
        ("Mars", "Moon"): f"One stabilizes through action and directness. The other through emotional sensing. Push meets attunement — and the pacing rarely aligns naturally.",
        ("Mercury", "Moon"): f"One stabilizes through analysis. The other through emotional processing. Structure meets feeling — and the translation is not automatic.",
        ("Sun", "Venus"): f"One stabilizes through direction and vision. The other through connection and relational preservation. Leadership meets harmony — and they want different things from the same interaction.",
        ("Saturn", "Moon"): f"One stabilizes through structure and discipline. The other through emotional sensing. Order meets feeling — and they process in fundamentally different registers.",
        ("Mars", "Venus"): f"One moves through force and forward action. The other through warmth and relational care. Neither is wrong — but they escalate and de-escalate differently.",
        ("Jupiter", "Saturn"): f"One stabilizes through expansion of meaning. The other through containing structure. Vision meets discipline — which is powerful in the right configuration and grinding in the wrong one.",
        ("Rahu", "Saturn"): f"One is oriented toward disruption and intensity. The other toward discipline and long-term structure. Innovation meets constraint — the friction is intrinsic.",
    }
    # Try both orders
    key = (p1, p2)
    reverse = (p2, p1)
    if key in combos:
        return combos[key]
    if reverse in combos:
        return combos[reverse]
    # Generic
    l1 = PLANET_LABELS.get(p1, p1).split(' ')[0]
    l2 = PLANET_LABELS.get(p2, p2).split(' ')[0]
    return f"One stabilizes through {l1.lower()}. The other through {l2.lower()}. That difference is not inherently destabilizing — but it requires explicit navigation under pressure."


def _core_mechanics(dominant: str, attachment: str) -> list:
    traits = {
        "Sun": [
            "Needs to know who's steering — and prefers to be that person",
            "Low tolerance for shared authority when the direction feels unclear",
            "Names what's structurally broken before addressing how people feel about it",
            "Direct when something is misaligned — even if the timing isn't ideal",
        ],
        "Moon": [
            "Reads the relational temperature before anything else",
            "Needs emotional safety to fully show up",
            "Tracks consistency as a proxy for trust — inconsistency registers before logic does",
            "Moves toward connection under stress, even when space might serve better",
        ],
        "Mars": [
            "Pushes for resolution when tension is present — sitting in it is uncomfortable",
            "Low tolerance for passive dynamics",
            "Needs forward motion to feel secure",
            "Reads inaction as passive resistance",
        ],
        "Mercury": [
            "Needs structural coherence in conversation — inconsistency registers fast",
            "Gets frustrated when the real issue is being managed around instead of named",
            "Prefers direct information over tone management",
            "Processes through analysis — not always through feeling first",
        ],
        "Jupiter": [
            "Needs work to connect to something larger than the task",
            "Low tolerance for small-minded or purely tactical environments",
            "Sees the frame before the immediate issue — can miss the immediate issue",
            "Needs meaning, not just movement",
        ],
        "Venus": [
            "When things get tense, tries to calm the room before addressing the issue",
            "May smooth the conflict before it's been fully heard",
            "Steps into mediator role naturally — even when that's not what's needed",
            "Moves toward relational repair quickly",
        ],
        "Saturn": [
            "Holds standards even when the environment softens around them",
            "Slow to trust, but loyal once committed",
            "Reads inconsistency as structural failure — not just a bad day",
            "Needs reliability as a baseline, not a bonus",
        ],
        "Rahu": [
            "Operates at a higher intensity than most environments are built for",
            "May push pace faster than others can track",
            "Gets frustrated by conventional constraints",
            "Attracted to what's next — even when what's here isn't finished",
        ],
        "Ketu": [
            "Needs depth — surface engagement doesn't register as real",
            "Long internal processing time before external commitment",
            "Can appear detached when the environment doesn't match inner state",
            "Protects the inner world carefully — access feels earned, not given",
        ],
    }
    att_addition = {
        "anxious_leaning": [
            "Tracks relational signals closely — reads distance before content",
            "Needs explicit confirmation to feel secure in the dynamic",
        ],
        "avoidant_leaning": [
            "Goes quiet before discussing — needs space before returning",
            "Re-enters on their own timeline, not when pressed",
        ],
        "fearful_avoidant": [
            "Approach-avoidance cycles activate under stress",
            "Needs consistency over intensity — urgency reads as threat",
        ],
        "secure_leaning": [],
    }
    base = traits.get(dominant, traits["Mercury"])[:4]
    addition = att_addition.get(attachment, [])
    return base + addition[:2]


def _resolution_conflict(p1: str, p2: str, att1: str, att2: str) -> dict:
    """Describe the central dynamic tension in resolution style."""
    direct_planets = {"Sun", "Mars", "Mercury", "Saturn"}
    smooth_planets = {"Venus", "Moon", "Jupiter", "Ketu"}

    p1_direct = p1 in direct_planets
    p2_direct = p2 in direct_planets

    if p1_direct and not p2_direct:
        return {
            "headline": "Their resolution styles run in opposite directions.",
            "a_wants": "Direct resolution — name the issue, address the structure.",
            "b_wants": "Emotional smoothing — preserve the tone, keep the connection intact.",
            "consequence": f"If one manages tone instead of addressing structure, the other feels undermined. If the other pushes for clarity too hard, the first may feel it's too rigid.",
        }
    if not p1_direct and p2_direct:
        return {
            "headline": "Their resolution styles are inverted.",
            "a_wants": "Harmony before confrontation.",
            "b_wants": "Structural clarity before comfort.",
            "consequence": "The one who wants harmony will feel the pace of confrontation is too fast. The one who wants clarity will feel the pace of avoidance is too slow.",
        }
    if p1_direct and p2_direct:
        return {
            "headline": "Both go direct.",
            "a_wants": "Name the issue and move.",
            "b_wants": "Name the issue and move.",
            "consequence": "When aligned — fast resolution. When misaligned on what the real issue is — direct friction that neither will back down from easily.",
        }
    return {
        "headline": "Both prefer to preserve the connection.",
        "a_wants": "Smooth, preserved connection over direct confrontation.",
        "b_wants": "Smooth, preserved connection over direct confrontation.",
        "consequence": "Neither wants direct conflict — which means the real tensions may accumulate beneath the surface before either names them.",
    }


def _where_works_condition(p1: str, p2: str) -> str:
    """What structural condition makes this pair work."""
    combos = {
        ("Sun", "Moon"): "Vision is held by one. Emotional intelligence is held by the other. Authority and attunement stay in their respective lanes.",
        ("Mercury", "Venus"): "Analysis is held by one. Relational warmth by the other. The thinking and the feeling do not compete for the same space.",
        ("Saturn", "Mars"): "Structure is held by one. Execution force by the other. What gets built holds. What gets done moves.",
        ("Sun", "Venus"): "Direction is held clearly by one. The other translates and integrates — without reframing the authority.",
        ("Jupiter", "Saturn"): "Vision expands in one direction. Discipline contains it in another. The constraint serves the potential.",
        ("Mars", "Moon"): "Action is driven by one. Emotional reading is held by the other. Neither tries to do the other's job.",
    }
    key = (p1, p2)
    rev = (p2, p1)
    if key in combos:
        return combos[key]
    if rev in combos:
        return combos[rev]
    l1 = PLANET_LABELS.get(p1, p1).split(' ')[0]
    l2 = PLANET_LABELS.get(p2, p2).split(' ')[0]
    return f"When {l1.lower()} and {l2.lower()} stay in their respective lanes — neither trying to hold what belongs to the other — the pairing stabilizes."
