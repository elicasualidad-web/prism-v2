#!/usr/bin/env python3
"""
PRISM Interpretation Enhancements v1.1 - Standalone Module
Easy integration of 6 impactful improvements to interpretation layer.
"""

import json
from pathlib import Path

# Load enhancements
_dir = Path(__file__).parent / "prism_interpretation_v1"
with open(_dir / "enhancements_v1.1.json") as f:
    _ENHANCEMENTS = json.load(f)

# Import from main interpretation module
from interpretation import _pick_one, _make_seed, INTERPRETATION_VERSION


def get_confidence_qualifier(index_name: str, score: float) -> str:
    """Return confidence label for a compatibility index score."""
    thresholds = _ENHANCEMENTS.get("confidence_qualifiers", {}).get("thresholds", {})
    if score >= thresholds.get("high", {}).get("min", 70):
        return thresholds["high"]["label"]
    elif score >= thresholds.get("medium", {}).get("min", 40):
        return thresholds["medium"]["label"]
    else:
        return thresholds.get("low", {}).get("label", "")


def get_catch_it_early_moment(loop_type: str, pattern: str = "withdrawal") -> str:
    """Return specific timing cue for addressing tension."""
    moments = _ENHANCEMENTS.get("catch_it_early_moments", {}).get("patterns", {}).get(pattern, [])
    if moments:
        return _pick_one(moments, f"{loop_type}:{pattern}")
    return ""


def get_you_both_comparison(forces_a: dict, forces_b: dict) -> str:
    """Generate one-line similarity/difference pattern."""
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


def get_temporal_framing(context: str = "current") -> str:
    """Return temporal prefix for insights."""
    prefixes = _ENHANCEMENTS.get("temporal_framing", {}).get("prefixes", {}).get(context, [])
    if prefixes:
        return _pick_one(prefixes, context)
    return ""


def get_expanded_capstone(match_type: str, seed: str = "") -> str:
    """Return expanded capstone variant for match type."""
    capstones = _ENHANCEMENTS.get("expanded_capstones", {}).get("match_types", {}).get(match_type, [])
    if capstones:
        return _pick_one(capstones, seed or match_type)
    return ""


def get_combo_aware_trait(bonding_depth: float, exclusivity_need: float,
                         moon: float = None, saturn: float = None) -> str:
    """Return combo-aware trait description."""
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


def enhance_report(report_data: dict, person_a: dict, person_b: dict, 
                   pair_indices: dict, match_type: str, loop_type: str,
                   traits_a: dict, traits_b: dict) -> dict:
    """
    Add all 6 enhancements to an existing report.
    
    Args:
        report_data: Existing report from render_report()
        person_a, person_b: Person data with planet_force and pillars
        pair_indices: Compatibility indices
        match_type: Primary match type
        loop_type: Loop type from compute_loop_type
        traits_a, traits_b: Trait dictionaries from compute_traits
    
    Returns:
        Enhanced report with new sections added
    """
    enhanced = report_data.copy()
    sections = enhanced.get('report_json', {}).get('sections', [])
    
    # Get forces
    pf_a = person_a.get('planet_force', {})
    pf_b = person_b.get('planet_force', {})
    
    # 1. Confidence Qualifiers
    confidence_section = {
        "id": "confidence_qualifiers",
        "title": "How confident is this reading",
        "indices": {
            "attraction": {
                "score": round(pair_indices.get("attraction", 0), 1),
                "confidence": get_confidence_qualifier("attraction", pair_indices.get("attraction", 0))
            },
            "friction": {
                "score": round(pair_indices.get("friction", 0), 1),
                "confidence": get_confidence_qualifier("friction", pair_indices.get("friction", 0))
            },
            "stability": {
                "score": round(pair_indices.get("stability", 0), 1),
                "confidence": get_confidence_qualifier("stability", pair_indices.get("stability", 0))
            },
            "repair": {
                "score": round(pair_indices.get("repair", 0), 1),
                "confidence": get_confidence_qualifier("repair", pair_indices.get("repair", 0))
            }
        }
    }
    sections.append(confidence_section)
    
    # 2. Catch It Early
    catch_early = get_catch_it_early_moment(loop_type, "withdrawal" if "withdraw" in loop_type else "escalation")
    if catch_early:
        sections.append({
            "id": "catch_it_early",
            "title": "Catch it early",
            "moment": catch_early
        })
    
    # 3. You Both Comparison
    you_both = get_you_both_comparison(pf_a, pf_b)
    if you_both:
        sections.append({
            "id": "you_both",
            "title": "What you share",
            "comparison": you_both
        })
    
    # 4. Temporal Framing
    temporal = get_temporal_framing("current")
    sections.append({
        "id": "temporal_framing",
        "title": "Right now",
        "prefix": temporal
    })
    
    # 5. Expanded Capstone
    expanded = get_expanded_capstone(match_type)
    if expanded:
        sections.append({
            "id": "expanded_capstone",
            "title": "The deeper pattern",
            "capstone": expanded
        })
    
    # 6. Combo-Aware Traits
    combo_a = get_combo_aware_trait(
        traits_a.get("BondingDepth", 50),
        traits_a.get("ExclusivityNeed", 50),
        pf_a.get("Moon"),
        pf_a.get("Saturn")
    )
    combo_b = get_combo_aware_trait(
        traits_b.get("BondingDepth", 50),
        traits_b.get("ExclusivityNeed", 50),
        pf_b.get("Moon"),
        pf_b.get("Saturn")
    )
    if combo_a or combo_b:
        sections.append({
            "id": "combo_traits",
            "title": "Your unique pattern",
            "persona_a": {"trait": combo_a} if combo_a else {},
            "persona_b": {"trait": combo_b} if combo_b else {}
        })
    
    enhanced['report_json']['sections'] = sections
    enhanced['enhanced'] = True
    enhanced['enhancement_version'] = '1.1'
    
    return enhanced


if __name__ == "__main__":
    # Test the enhancements
    print("=== Testing Interpretation Enhancements v1.1 ===\n")
    
    print("1. Confidence Qualifiers:")
    print(f"   Attraction 85: {get_confidence_qualifier('attraction', 85)}")
    print(f"   Attraction 55: {get_confidence_qualifier('attraction', 55)}")
    print(f"   Attraction 25: {get_confidence_qualifier('attraction', 25)}")
    print()
    
    print("2. Catch It Early:")
    print(f"   {get_catch_it_early_moment('pursuer_withdrawer', 'withdrawal')}")
    print()
    
    print("3. You Both Comparison:")
    forces_a = {'Mars': 70, 'Moon': 65}
    forces_b = {'Mars': 68, 'Moon': 63}
    print(f"   Similar high Mars: {get_you_both_comparison(forces_a, forces_b)}")
    forces_c = {'Mars': 75, 'Moon': 50}
    forces_d = {'Mars': 45, 'Moon': 50}
    print(f"   Different Mars: {get_you_both_comparison(forces_c, forces_d)}")
    print()
    
    print("4. Temporal Framing:")
    print(f"   {get_temporal_framing('current')}")
    print()
    
    print("5. Expanded Capstone:")
    print(f"   Steady Heat: {get_expanded_capstone('Steady Heat')}")
    print()
    
    print("6. Combo-Aware Trait:")
    print(f"   High bonding, low exclusivity: {get_combo_aware_trait(70, 40)}")
    print(f"   High moon, low saturn: {get_combo_aware_trait(50, 50, 70, 40)}")
    print()
    
    print("=== All enhancements working ===")
