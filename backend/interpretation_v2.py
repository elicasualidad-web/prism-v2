"""
PRISM Interpretation Layer v2.0
Easy, impactful improvements for ratio-to-language translation.
"""

from typing import Dict, Tuple, List

# 1. RATIO-TO-LANGUAGE MAPPING
DRIVE_STRUCTURE_LANGUAGE = [
    ((0, 0.5), "measured_initiator", "You plan extensively before acting — careful preparation over quick starts"),
    ((0.5, 0.9), "thoughtful_momentum", "You balance planning with action — deliberate but not slow"),
    ((0.9, 1.1), "balanced_execution", "Your drive and structure are well-matched — act with foresight"),
    ((1.1, 2.0), "quick_starter", "You jump in and figure it out — learn by doing"),
    ((2.0, float('inf')), "impulsive_pioneer", "You act first, consequences later — fast starts, messy finishes")
]

DRIVE_BONDING_LANGUAGE = [
    ((0, 0.6), "independent_pursuer", "You chase goals harder than people — relationships support your mission"),
    ((0.6, 0.9), "balanced_autonomy", "You balance independence with connection — neither dominates"),
    ((0.9, 1.1), "synced_relating", "Your drive and bonding are matched — pursue goals with people"),
    ((1.1, 2.0), "people_first", "You prioritize relationships over goals — achievements serve connections"),
    ((2.0, float('inf')), "relational_anchor", "People come first, always — you build around relationships")
]

BONDING_IDENTITY_LANGUAGE = [
    ((0, 0.7), "self_defined", "You know who you are apart from others — clear boundaries"),
    ((0.7, 0.95), "adaptable_self", "You adjust to others while keeping core identity — flexible but grounded"),
    ((0.95, 1.05), "balanced_merge", "You merge with others at the right depth — neither lost nor distant"),
    ((1.05, 1.5), "people_pleaser", "You adapt to keep harmony — sometimes lose yourself in relationships"),
    ((1.5, float('inf')), "relational_merger", "You become the relationship — self defined by connection")
]

STRUCTURE_EXPANSION_LANGUAGE = [
    ((0, 0.6), "growth_oriented", "You expand faster than you stabilize — growth over security"),
    ((0.6, 0.9), "balanced_growth", "You grow with some structure — controlled expansion"),
    ((0.9, 1.1), "stable_expansion", "Structure and growth are balanced — solid progress"),
    ((1.1, 2.0), "conservative_builder", "You stabilize before expanding — security over risk"),
    ((2.0, float('inf')), "rigid_controller", "You hold ground at all costs — resistant to change")
]

COGNITION_DRIVE_LANGUAGE = [
    ((0, 0.7), "doer", "You act more than you analyze — trust gut over thought"),
    ((0.7, 0.95), "pragmatic", "You think enough then act — practical balance"),
    ((0.95, 1.05), "thought_action_sync", "Thinking and doing are matched — decide and execute"),
    ((1.05, 1.5), "analytical", "You analyze before acting — thought over impulse"),
    ((1.5, float('inf')), "overthinker", "You think circles around action — paralysis by analysis")
]

def get_ratio_language(ratio: float, language_map: List) -> Tuple[str, str]:
    """Get language tag and description for a ratio value."""
    for (low, high), tag, description in language_map:
        if low <= ratio < high:
            return tag, description
    return "unknown", "Pattern unclear"


# 2. DOMINANT FORCE HIGHLIGHT
def get_dominant_forces(planetary_forces: Dict, top_n: int = 3) -> List[Tuple[str, float]]:
    """Return top N strongest planets."""
    return sorted(planetary_forces.items(), key=lambda x: x[1], reverse=True)[:top_n]


def get_dominant_behavioral(behavioral_forces: Dict, top_n: int = 3) -> List[Tuple[str, float]]:
    """Return top N strongest behavioral dimensions."""
    return sorted(behavioral_forces.items(), key=lambda x: x[1], reverse=True)[:top_n]


# 3. "WATCH FOR" WARNINGS
def generate_warnings(behavioral_ratios: Dict, behavioral_forces: Dict) -> List[str]:
    """Generate warning flags for extreme patterns."""
    warnings = []
    
    # Extreme drive/structure imbalance
    ds = behavioral_ratios.get('drive_vs_structure', 1.0)
    if ds < 0.5:
        warnings.append("Very low drive vs structure — may over-plan and never start")
    elif ds > 2.5:
        warnings.append("Very high drive vs structure — may start many things, finish few")
    
    # Extreme bonding/identity imbalance
    bi = behavioral_ratios.get('bonding_vs_identity', 1.0)
    if bi > 2.0:
        warnings.append("Very high bonding vs identity — may lose yourself in relationships")
    elif bi < 0.4:
        warnings.append("Very low bonding vs identity — may struggle to connect deeply")
    
    # Extreme cognition/drive imbalance
    cd = behavioral_ratios.get('cognition_vs_drive', 1.0)
    if cd > 2.0:
        warnings.append("Very high cognition vs drive — may think endlessly, act rarely")
    elif cd < 0.5:
        warnings.append("Very low cognition vs drive — may act without thinking")
    
    # Extreme behavioral forces
    for force, value in behavioral_forces.items():
        if value > 85:
            warnings.append(f"Very high {force} — may dominate your behavioral pattern")
        elif value < 25:
            warnings.append(f"Very low {force} — may be underdeveloped in your pattern")
    
    return warnings


# 4. COMPARATIVE FRAMING (for pairs)
def generate_comparative_frame(ratio_a: float, ratio_b: float, dimension: str) -> str:
    """Generate comparative language between two people's ratios."""
    # Handle missing or zero data
    if ratio_a == 0 and ratio_b == 0:
        return f"Insufficient data to compare {dimension}"
    if ratio_a == 0:
        return f"They have more {dimension} — you show little in this area"
    if ratio_b == 0:
        return f"You have {dimension} while they show little"
    
    ratio = ratio_a / ratio_b
    
    if ratio > 3.0:
        return f"You have {ratio:.1f}x more {dimension} — you may feel they don't match your pace"
    elif ratio > 1.5:
        return f"You have {ratio:.1f}x more {dimension} — you lead, they follow"
    elif ratio > 1.1:
        return f"You have slightly more {dimension} — small but noticeable difference"
    elif ratio > 0.9:
        return f"Your {dimension} is well-matched — similar approaches"
    elif ratio > 0.67:
        return f"They have slightly more {dimension} — they lead this dimension"
    elif ratio > 0.33:
        return f"They have {1/ratio:.1f}x more {dimension} — they set the pace here"
    else:
        return f"They have far more {dimension} — you may feel pushed or rushed"


# 5. MODE-SPECIFIC LANGUAGE
MODE_LANGUAGE = {
    'intimacy': {
        'drive': 'pursuit',
        'bonding': 'closeness',
        'identity': 'autonomy_in_relationship',
        'structure': 'relationship_stability',
        'cognition': 'processing_together'
    },
    'collaboration': {
        'drive': 'initiative',
        'bonding': 'team_cohesion',
        'identity': 'role_clarity',
        'structure': 'project_organization',
        'cognition': 'problem_solving'
    },
    'friendship': {
        'drive': 'activity_level',
        'bonding': 'emotional_closeness',
        'identity': 'individuality_in_friendship',
        'structure': 'reliability',
        'cognition': 'shared_interests'
    }
}


def translate_for_mode(behavioral_forces: Dict, mode: str = 'intimacy') -> Dict[str, str]:
    """Translate behavioral forces into mode-specific language."""
    translation = MODE_LANGUAGE.get(mode, MODE_LANGUAGE['intimacy'])
    return {
        translation.get(k, k): v 
        for k, v in behavioral_forces.items()
    }


# MAIN INTERPRETATION FUNCTION
def generate_interpretation_v2(
    planetary_forces: Dict,
    behavioral_forces: Dict,
    behavioral_ratios: Dict,
    mode: str = 'intimacy'
) -> Dict:
    """
    Generate all interpretation improvements.
    
    Returns dict with:
    - dominant_planets
    - dominant_behavioral
    - ratio_language (all 5 ratios)
    - warnings
    - mode_translation
    """
    return {
        'dominant_planets': get_dominant_forces(planetary_forces, 3),
        'dominant_behavioral': get_dominant_behavioral(behavioral_forces, 3),
        'ratio_language': {
            'drive_vs_structure': get_ratio_language(
                behavioral_ratios.get('drive_vs_structure', 1.0), 
                DRIVE_STRUCTURE_LANGUAGE
            ),
            'drive_vs_bonding': get_ratio_language(
                behavioral_ratios.get('drive_vs_bonding', 1.0),
                DRIVE_BONDING_LANGUAGE
            ),
            'bonding_vs_identity': get_ratio_language(
                behavioral_ratios.get('bonding_vs_identity', 1.0),
                BONDING_IDENTITY_LANGUAGE
            ),
            'structure_vs_expansion': get_ratio_language(
                behavioral_ratios.get('structure_vs_expansion', 1.0),
                STRUCTURE_EXPANSION_LANGUAGE
            ),
            'cognition_vs_drive': get_ratio_language(
                behavioral_ratios.get('cognition_vs_drive', 1.0),
                COGNITION_DRIVE_LANGUAGE
            )
        },
        'warnings': generate_warnings(behavioral_ratios, behavioral_forces),
        'mode_translation': translate_for_mode(behavioral_forces, mode)
    }


def generate_pair_comparison(
    profile_a: Dict,
    profile_b: Dict
) -> Dict:
    """
    Generate comparative framing between two profiles.
    
    Returns dict with comparative language for each ratio.
    """
    ratios_a = profile_a.get('behavioral_ratios', {})
    ratios_b = profile_b.get('behavioral_ratios', {})
    
    return {
        'drive_vs_structure': generate_comparative_frame(
            ratios_a.get('drive_vs_structure', 1.0),
            ratios_b.get('drive_vs_structure', 1.0),
            'drive vs structure'
        ),
        'drive_vs_bonding': generate_comparative_frame(
            ratios_a.get('drive_vs_bonding', 1.0),
            ratios_b.get('drive_vs_bonding', 1.0),
            'drive vs bonding'
        ),
        'bonding_vs_identity': generate_comparative_frame(
            ratios_a.get('bonding_vs_identity', 1.0),
            ratios_b.get('bonding_vs_identity', 1.0),
            'bonding vs identity'
        ),
        'structure_vs_expansion': generate_comparative_frame(
            ratios_a.get('structure_vs_expansion', 1.0),
            ratios_b.get('structure_vs_expansion', 1.0),
            'structure vs expansion'
        ),
        'cognition_vs_drive': generate_comparative_frame(
            ratios_a.get('cognition_vs_drive', 1.0),
            ratios_b.get('cognition_vs_drive', 1.0),
            'cognition vs drive'
        )
    }
