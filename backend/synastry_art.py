"""
Synastry Sigil Prompt Compiler
Generates controlled AI image prompts from pair compatibility data.
Stays on-brand: abstract, editorial, no faces, no text artifacts.
"""

# ── Theme Presets ──────────────────────────────────────────────────────────────
# Dark mode: deep space, black backgrounds, glowing luminous elements
# Light mode: airy cosmic, soft cream and warm light backgrounds, delicate forms

THEME_PRESETS = {
    "dark": {
        "base": "deep space cosmic aesthetic, nebula interference waves, bioluminescent orbital forces, dark field with luminous glowing elements, rich dark background, high contrast light emission",
        "bg_color": "deep black and midnight navy background",
        "quality": "glowing luminous forms against darkness, fine radiant detail",
    },
    "light": {
        "base": "soft luminous cosmic aesthetic, gentle nebula diffusion, delicate interference waves, warm cream and ivory field with ethereal floating forms, airy atmospheric depth",
        "bg_color": "warm cream and pale ivory background, soft natural light",
        "quality": "delicate translucent forms on light ground, soft diffused edges, watercolor-like cosmic washes",
    },
}

# ── Color palette map (from 9-index system) ────────────────────────────────────
FORCE_COLORS = {
    "high_attraction":  "deep crimson and violet",
    "high_friction":    "amber and burnt orange",
    "high_stability":   "deep teal and gold",
    "high_charge":      "electric violet and indigo",
    "high_resilience":  "magenta and deep rose",
    "balanced":         "deep navy and warm ivory",
    "low_signal":       "cool grey and muted silver",
}

# ── Match type aesthetics ──────────────────────────────────────────────────────
MATCH_TYPE_AESTHETIC = {
    "Curious Together":      "two asymmetric orbits intersecting at an angle, curiosity and tension, unresolved motion",
    "Steady Heat":           "slow-burning fusion, concentric heat rings, controlled intensity, deep amber glow",
    "Mirror Dynamic":        "reflective interference, two identical wave forms colliding, doubled energy",
    "Catalyst Pair":         "explosive contact point, diverging energy trails, transformation geometry",
    "Stable Foundation":     "interlocking geometric forms, crystalline structure, deep roots visual",
    "Electric Pull":         "charged particle streams, magnetic field lines, polarized attraction",
    "Deep Current":          "oceanic depth, slow undercurrents, vast dark blue with thermal vents",
    "Complementary Force":   "yin-yang abstraction, complementary curves, harmonic opposition",
    "Intellectual Bond":     "neural network aesthetics, interconnected nodes, clean precise lines",
    "Karmic Tension":        "ancient geometry, Sanskrit-inspired abstract forms, gold on deep ochre",
}

# ── Loop type visual ────────────────────────────────────────────────────────────
LOOP_VISUALS = {
    "hot_cold":             "alternating thermal zones, fire-ice interference, volatile contact",
    "pursuer_withdrawer":   "chasing spiral, one form reaching, one receding, centrifugal tension",
    "high_harmony":         "resonant wave forms in sync, peaceful interference pattern",
    "volatility":           "unstable plasma field, fractal edge patterns, contained chaos",
    "power_strain":         "asymmetric force vectors, unequal mass gravity field",
    "mirror_amplification": "doubled reflection, amplified wave peaks, echo chamber visual",
    "over_structured":      "rigid crystalline lattice, ordered geometry, controlled precision",
    "low_signal":           "two distant points in vast negative space, faint connecting thread",
}

# ── Mode atmosphere ─────────────────────────────────────────────────────────────
MODE_ATMOSPHERE = {
    "closeness":  "warm intimate field, soft amber and deep rose, velvet texture, close orbital distance",
    "friendship": "expansive social field, bright blue and warm white, open space, multiple intersecting orbits",
    "build":      "structured blueprint aesthetic, golden architectural lines, precision grid, amber on deep navy",
}


def compile_synastry_prompt(
    match_type: str,
    loop_type: str,
    indices: dict,
    mode: str = "closeness",
    style: str = "cosmic",
    name_a: str = "",
    name_b: str = "",
    theme: str = "dark",
) -> str:
    """
    Compile a controlled image generation prompt from pair compatibility data.
    Returns a prompt string optimized for GPT Image 1.
    theme: "dark" = deep space / black bg, "light" = airy cream / light bg
    """
    at  = indices.get("attraction", 50)
    fr  = indices.get("friction",   50)
    st  = indices.get("stability",  50)
    ch  = indices.get("charge",     40)
    re  = indices.get("resilience", 50)

    # Determine dominant force color
    if at > 70:   color_key = "high_attraction"
    elif fr > 60: color_key = "high_friction"
    elif st > 65: color_key = "high_stability"
    elif ch > 60: color_key = "high_charge"
    elif re > 65: color_key = "high_resilience"
    elif abs(at - fr) < 10 and abs(at - st) < 10: color_key = "balanced"
    else:          color_key = "balanced"

    colors = FORCE_COLORS.get(color_key, FORCE_COLORS["balanced"])
    match_aesthetic = MATCH_TYPE_AESTHETIC.get(match_type, "two abstract forces meeting at a central collision point")
    loop_visual = LOOP_VISUALS.get(loop_type or "", "")
    mode_atm = MODE_ATMOSPHERE.get(mode, MODE_ATMOSPHERE["closeness"])

    # Theme-driven base style
    t = THEME_PRESETS.get(theme, THEME_PRESETS["dark"])
    style_base = t["base"]
    bg_color = t["bg_color"]
    quality = t["quality"]

    # Force descriptors
    force_desc = []
    if at > 70: force_desc.append("high magnetic pull")
    elif at < 35: force_desc.append("low pull, distant orbit")
    if fr > 60: force_desc.append("visible tension lines")
    elif fr < 30: force_desc.append("smooth frictionless flow")
    if st > 65: force_desc.append("stable gravitational anchor")
    if ch > 60: force_desc.append("high charge intensity")
    if re > 65: force_desc.append("resilient recovery arc")
    forces_str = ", ".join(force_desc) if force_desc else "balanced forces"

    # Build prompt
    prompt_parts = [
        # Core subject
        f"Abstract synastry art: {match_aesthetic}",

        # Loop visual if available
        loop_visual if loop_visual else "",

        # Mode atmosphere
        mode_atm,

        # Force qualities
        f"Energy qualities: {forces_str}",

        # Colors + background
        f"Color palette: {colors}, {bg_color}",

        # Style and quality
        style_base,
        quality,

        # Hard constraints — always included
        "IMPORTANT: no human faces, no readable text, no random letters or numbers, no clutter, no logos, no photorealistic people",
        "Abstract forms only: orbital paths, interference waves, geometric collision, plasma fields, light diffraction",
        "Square format 1:1, centered composition, cinematic depth of field",
    ]

    return " — ".join(p for p in prompt_parts if p)


def get_cache_key(user_id_a: str, user_id_b: str, mode: str, theme: str = "dark", variant: str = "primary", match_type: str = "") -> str:
    """Generate a stable cache key for a pair+mode+theme+variant combination."""
    # Sort IDs for consistency regardless of who opens the page
    ids = sorted([user_id_a, user_id_b])
    mt = (match_type or "").strip().lower().replace(' ', '_')
    var = (variant or "primary").strip().lower().replace(' ', '_')
    return f"synastry_sigil_{ids[0]}_{ids[1]}_{mode}_{theme}_{var}_{mt}"
