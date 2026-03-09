"""
Prism Personal Reading Engine v1
Generates a 12-section deep behavioral profile from planetary force data.
All text is template-based — deterministic, no AI.
Each generation supports a variation index (0-2) for different phrasings.
"""
import random

# ─── PLANET LABELS ───
PLANET_LABELS = {
    "Sun": "Direction & Authority",
    "Moon": "Emotional Processing",
    "Mars": "Activation & Desire",
    "Mercury": "Articulation & Analysis",
    "Jupiter": "Expansion & Meaning",
    "Venus": "Bonding & Attraction",
    "Saturn": "Structure & Discipline",
    "Rahu": "Intensity & Obsession",
    "Ketu": "Detachment & Release",
}

# ─── SECTION 1: CORE OPERATING SYSTEM ───
CORE_OS = {
    "Sun": {
        "title": "Core Operating System",
        "headline": "Identity-driven. Vision-dominant. Authority-oriented.",
        "thrives": ["clear hierarchy", "decision-making power", "visible impact", "being the final word"],
        "struggles": ["diluted authority", "unclear leadership", "being managed by mediocrity", "executing someone else's incomplete vision"],
        "needs": ["structural sovereignty", "recognition of competence", "room to lead without justification"],
        "note": "If respect is absent, withdrawal follows quickly — and it is rarely reversed.",
    },
    "Moon": {
        "title": "Core Operating System",
        "headline": "Relational-driven. Attunement-dominant. Connection-oriented.",
        "thrives": ["emotional safety", "consistent relationships", "environments that value depth", "being truly known"],
        "struggles": ["emotional unpredictability in others", "environments that suppress feeling", "being treated as interchangeable", "surface-level interactions"],
        "needs": ["emotional reciprocity", "predictable warmth", "space to process without judgment"],
        "note": "When the relational field feels unsafe, performance deteriorates faster than it appears.",
    },
    "Mars": {
        "title": "Core Operating System",
        "headline": "Action-driven. Execution-dominant. Directness-oriented.",
        "thrives": ["clear objectives", "forward motion", "environments that reward decisiveness", "visible results"],
        "struggles": ["bureaucratic stagnation", "endless deliberation", "passive environments", "unclear ownership"],
        "needs": ["autonomy in execution", "challenges that require full effort", "direct conflict resolution"],
        "note": "Inaction is experienced as a slow pressure. Without output, irritability rises.",
    },
    "Mercury": {
        "title": "Core Operating System",
        "headline": "Pattern-driven. Analysis-dominant. Precision-oriented.",
        "thrives": ["intellectual coherence", "complex problem spaces", "environments that reward clear thinking", "structural conversations"],
        "struggles": ["surface-level thinking", "logical inconsistency", "emotional manipulation of information", "unclear communication"],
        "needs": ["intellectual stimulation", "structural clarity", "permission to name what others avoid"],
        "note": "Detects inconsistency faster than most. When something is off, silence does not mean comfort.",
    },
    "Jupiter": {
        "title": "Core Operating System",
        "headline": "Meaning-driven. Expansion-dominant. Philosophy-oriented.",
        "thrives": ["environments with a larger purpose", "growth-oriented cultures", "intellectual and ethical depth", "long-horizon thinking"],
        "struggles": ["small-minded environments", "transactional relationships", "being asked to shrink vision", "cynicism"],
        "needs": ["purpose beyond the task", "room to grow", "ethical coherence in direction"],
        "note": "When meaning is absent from work or relationship, disengagement is slow but complete.",
    },
    "Venus": {
        "title": "Core Operating System",
        "headline": "Connection-driven. Relational-dominant. Harmony-oriented.",
        "thrives": ["collaborative environments", "aesthetically coherent spaces", "relationships with mutual investment", "beauty in the process"],
        "struggles": ["conflict without resolution", "environments without warmth", "being disconnected from people", "transactional interactions"],
        "needs": ["relational depth", "reciprocity", "environments where care is mutual"],
        "note": "Productivity is deeply linked to relational quality. Disconnection affects output before it's named.",
    },
    "Saturn": {
        "title": "Core Operating System",
        "headline": "Structure-driven. Discipline-dominant. Endurance-oriented.",
        "thrives": ["clear systems", "high standards", "long-term thinking", "environments that reward precision and follow-through"],
        "struggles": ["shortcuts that compromise integrity", "environments without consequence", "unclear expectations", "chaotic leadership"],
        "needs": ["structural integrity", "clear rules that are followed equally", "recognition through results not flattery"],
        "note": "Does not tolerate repeated compromise of standards. When they are crossed enough times, the exit is permanent.",
    },
    "Rahu": {
        "title": "Core Operating System",
        "headline": "Ambition-driven. Intensity-dominant. Hunger-oriented.",
        "thrives": ["unconventional paths", "high stakes environments", "innovation and disruption", "being ahead of the curve"],
        "struggles": ["conventional boxes", "environments that reward compliance", "being told to slow down", "settling"],
        "needs": ["permission to be singular", "high-intensity challenges", "environments that match internal pace"],
        "note": "Ordinary is not a neutral state — it is experienced as a kind of erosion.",
    },
    "Ketu": {
        "title": "Core Operating System",
        "headline": "Insight-driven. Detachment-dominant. Depth-oriented.",
        "thrives": ["environments with real depth", "space to withdraw and return", "work connected to inner meaning", "freedom from unnecessary noise"],
        "struggles": ["performative environments", "social obligation without substance", "being required to perform belonging", "shallow success"],
        "needs": ["solitude as restoration", "work that matters beyond metrics", "relationships that don't require constant maintenance"],
        "note": "The detachment is not coldness — it is a self-protective intelligence built from experience.",
    },
}

# ─── SECTION 2: COGNITIVE STYLE ───
COGNITIVE_STYLE = {
    "Mercury": {
        "style": "Structural-Analytical",
        "patterns": ["sees system flaws before solutions", "processes information in long arcs", "detects inconsistency rapidly", "thinks in frameworks, not isolated facts"],
        "prefers": ["structural conversations", "precise language", "complex problem spaces"],
        "dislikes": ["vague communication", "emotional reasoning that contradicts evidence", "repetition of known information"],
    },
    "Sun": {
        "style": "Vision-Strategic",
        "patterns": ["thinks in large patterns", "prioritizes direction over detail", "identifies what matters fastest", "builds narrative around outcomes"],
        "prefers": ["strategic conversations", "clarity of outcome", "rooms where decisions are made"],
        "dislikes": ["circular discussions", "meetings without purpose", "being asked to manage what others should own"],
    },
    "Moon": {
        "style": "Relational-Intuitive",
        "patterns": ["reads room dynamics before verbal cues", "processes through emotional resonance", "tracks relational patterns across time", "integrates feeling with analysis"],
        "prefers": ["contextual conversations", "relationships with history", "environments where trust is established"],
        "dislikes": ["environments that treat intuition as weakness", "people who cannot read the room", "being asked to justify perception"],
    },
    "Mars": {
        "style": "Tactical-Decisive",
        "patterns": ["orients toward what needs to happen now", "cuts through complexity to action", "thinks in problems-to-solve rather than states-to-accept", "low tolerance for ambiguity in execution"],
        "prefers": ["clear mandates", "direct briefings", "decision rights defined upfront"],
        "dislikes": ["overthinking at the expense of momentum", "analysis that loops without resolution", "being managed by people who cannot decide"],
    },
    "Saturn": {
        "style": "Structural-Sequential",
        "patterns": ["works in careful steps", "holds long timelines in mind simultaneously", "tests ideas against reality before committing", "values proven frameworks over novel but untested ones"],
        "prefers": ["methodical environments", "clear priorities", "reliable processes"],
        "dislikes": ["shortcuts that produce fragile outcomes", "impulsive decisions without accountability", "being asked to rush quality"],
    },
    "Jupiter": {
        "style": "Philosophical-Expansive",
        "patterns": ["sees the broader context before the detail", "connects ideas across different domains", "asks 'why does this matter' before 'how do we do it'", "reads situations through a meaning lens"],
        "prefers": ["big picture conversations", "environments with intellectual ambition", "work that connects to something larger"],
        "dislikes": ["narrowness disguised as focus", "cynicism treated as sophistication", "environments with no horizon"],
    },
    "Venus": {
        "style": "Relational-Aesthetic",
        "patterns": ["integrates beauty and function naturally", "processes through values alignment", "attends to quality of interaction as much as content", "builds shared understanding before advancing"],
        "prefers": ["collaborative thinking", "environments where contribution is mutual", "work that feels harmonious in process"],
        "dislikes": ["environments where kindness is treated as weakness", "interactions that are efficient but cold", "being asked to suppress values for performance"],
    },
    "Rahu": {
        "style": "Obsessive-Innovative",
        "patterns": ["fixates deeply on chosen subjects", "finds angles others miss", "driven by novelty and disruption", "thinks at the edge of established frameworks"],
        "prefers": ["unconventional paths", "spaces where rules are questioned", "environments that reward being ahead"],
        "dislikes": ["incremental thinking applied to problems that need transformation", "being contained by convention", "ideas that mistake safety for wisdom"],
    },
    "Ketu": {
        "style": "Archetypal-Intuitive",
        "patterns": ["sees through the surface to the underlying pattern", "connects present events to deeper structures", "thinks in symbols and significance rather than data alone", "trusts internal knowing without always being able to explain it"],
        "prefers": ["conversations with depth", "environments that value wisdom over performance", "work connected to something timeless"],
        "dislikes": ["environments that mistake surface intelligence for real understanding", "noise disguised as information", "being asked to perform certainty"],
    },
}

# ─── SECTION 3: EMOTIONAL STRUCTURE ───
EMOTIONAL_STRUCTURE = {
    "secure_leaning": {
        "headline": "Emotionally stable. Internally regulated. Not shallow.",
        "capacity": ["processes internally before externalizing", "returns to baseline faster than average", "can hold others' emotional weight without losing ground"],
        "when_hurt": ["becomes quieter", "withdraws warmth while maintaining function", "sets a higher internal bar before re-engaging"],
        "note": "The stability is real — but it is not infinite. When the threshold is crossed, the shift is complete and rarely announced.",
    },
    "anxious_leaning": {
        "headline": "Emotionally sensitive. Attuned. Monitoring-dominant.",
        "capacity": ["reads emotional subtext before verbal cues", "holds deep empathy and loyalty simultaneously", "tracks relational signals across time"],
        "when_hurt": ["seeks clarity immediately", "internal monitoring intensifies", "pulls toward closeness to resolve dissonance"],
        "note": "The attunement is a gift — but the monitoring can become its own source of pain when the environment is not reliable.",
    },
    "avoidant_leaning": {
        "headline": "Emotionally contained. Independent. Withdrawal-dominant under pressure.",
        "capacity": ["functions effectively under emotional load by internalizing it", "maintains stability when others are activated", "protects internal state from external volatility"],
        "when_hurt": ["goes quiet and inward", "increases emotional distance before discussing", "needs space to process before returning"],
        "note": "The containment is not coldness — it is self-protection. What looks like detachment is often highly active internal processing.",
    },
    "fearful_avoidant": {
        "headline": "Emotionally complex. Pull-push dominant. Depth beneath the surface.",
        "capacity": ["capable of great emotional depth when safe", "highly attuned to threat in relational environments", "protective of inner vulnerability through apparent distance"],
        "when_hurt": ["approach-avoidance cycle activates", "simultaneous pull toward and push away from resolution", "needs unusual patience from others"],
        "note": "The complexity is real. It requires a particular kind of consistency to unlock — not pressure, not withdrawal, but steady presence without expectation.",
    },
}

# ─── SECTION 4: ATTACHMENT PROFILE ───
ATTACHMENT_PROFILE = {
    "secure_leaning": {
        "primary": "Secure under respect. Dismissive under disrespect.",
        "bonds_through": ["consistent follow-through", "intellectual alignment", "mutual investment", "being chosen without games"],
        "detaches_when": ["feeling managed or controlled", "sensing persistent dishonesty", "experiencing repeated disrespect for time or intelligence"],
        "does_not": "chase. If the door closes, it usually closes completely.",
    },
    "anxious_leaning": {
        "primary": "Anxious under uncertainty. Deeply loyal when safe.",
        "bonds_through": ["consistent reassurance", "predictable availability", "being chosen clearly and repeatedly", "emotional reciprocity"],
        "detaches_when": ["feeling invisible or interchangeable", "mixed signals that persist without resolution", "investment is consistently asymmetric"],
        "does_not": "detach quickly — but when the threshold is crossed, the grief is significant.",
    },
    "avoidant_leaning": {
        "primary": "Independent by default. Bonding requires rare conditions.",
        "bonds_through": ["respecting autonomy without punishment", "not requiring constant presence", "demonstrating depth rather than claiming it", "earning trust slowly"],
        "detaches_when": ["feeling encroached upon", "sensing emotional dependency becoming pressure", "autonomy is treated as a problem to solve"],
        "does_not": "explain the exit in real time. Distance appears first. Explanation, if given, comes much later.",
    },
    "fearful_avoidant": {
        "primary": "Wants connection. Distrusts it. Both are true simultaneously.",
        "bonds_through": ["consistent safety over time", "patience that is not performance", "not punishing the push-away with absence", "showing up after the retreat"],
        "detaches_when": ["sensing manipulation or inconsistency", "the environment confirms early fear", "approach is met with control rather than warmth"],
        "does_not": "have simple attachment patterns. Each relationship requires reading the specific configuration.",
    },
}

# ─── SECTION 5: CONFLICT MECHANICS ───
CONFLICT_MECHANICS = {
    "high_confrontation": {
        "escalates_when": ["truth is being distorted", "narrative is being shaped for comfort rather than accuracy", "someone avoids the real subject with emotional deflection", "authority or competence is questioned unfairly"],
        "default_response": ["expose inconsistency directly", "cut through emotional fog to the structural issue", "become highly precise under pressure"],
        "shadow": "This directness can read as harshness. The intent is clarity — but the impact is not always experienced that way.",
    },
    "high_avoidance": {
        "escalates_when": ["forced to engage before internal processing is complete", "the environment keeps pushing before space is given", "conflict is treated as performance rather than resolution"],
        "default_response": ["withdraw from the active zone", "create physical or emotional distance", "return when regulation is complete — not before"],
        "shadow": "The withdrawal reads as shutdown to others. Internally it is active. The silence is not disengagement — it is containment.",
    },
    "balanced": {
        "escalates_when": ["fundamental values are violated", "repeated disrespect without acknowledgment", "the situation requires a response and patience has run out"],
        "default_response": ["engages directly but selectively", "chooses moments to address rather than reacting in real time", "exits cleanly when engagement becomes circular"],
        "shadow": "The selectivity in conflict can appear as inconsistency. The logic is there — but it is internal and rarely explained.",
    },
    "high_structure": {
        "escalates_when": ["rules are applied inconsistently", "people bypass established process for convenience", "standards are lowered without justification"],
        "default_response": ["names the structural violation", "references what was agreed versus what is happening", "becomes firm rather than emotional"],
        "shadow": "The rigidity under structural threat can feel punishing. The intent is integrity — but the delivery requires calibration.",
    },
}

# ─── SECTION 6: SHADOW MECHANICS ───
SHADOW = {
    "high_avoidance": {
        "under_stress": ["space-seeking intensifies", "warmth retracts", "social tolerance drops", "becomes functionally present but emotionally absent"],
        "internal_narrative": "Believes it is 'just needing space.' What is actually happening: emotional overload has exceeded processing capacity.",
        "growth_edge": "Naming the withdrawal before disappearing. The gap between impact and intent is larger than it appears.",
    },
    "high_confrontation": {
        "under_stress": ["intolerance increases sharply", "empathy narrows", "logic sharpens as a weapon rather than a tool", "patience with inefficiency drops to near zero"],
        "internal_narrative": "Believes it is 'just being rational.' What is actually happening: emotional tolerance has collapsed, and logic is its substitute.",
        "growth_edge": "Softening without surrendering structure. Directness is the asset. Harshness is the liability. They are not the same thing.",
    },
    "high_structure": {
        "under_stress": ["standards applied more rigidly", "less capacity for exception", "environment must match internal order or resistance rises", "becomes harder to satisfy"],
        "internal_narrative": "Believes it is 'just holding standards.' What is actually happening: anxiety is being managed through increasing control of environment.",
        "growth_edge": "Distinguishing between structure as principle and structure as control. One builds. The other constrains.",
    },
    "high_exclusivity": {
        "under_stress": ["emotional monitoring intensifies", "pulls for more reassurance than is available", "interprets ambiguity as rejection", "becomes harder to reach as connection is sought more urgently"],
        "internal_narrative": "Believes something has shifted in the relationship. Often the shift is internal — a need state projected outward.",
        "growth_edge": "Sourcing security from within before seeking it externally. The loop only stabilizes when the internal base strengthens.",
    },
}

# ─── SECTION 7: POWER & IDENTITY ───
POWER_IDENTITY = {
    "Sun": {
        "tied_to": ["being the architect of decisions", "being correct in analysis", "being principled under pressure", "standing alone when necessary"],
        "would_rather": "be isolated and right than included and diluted.",
        "risk": "Identity so fused with being right that feedback becomes a structural threat rather than useful data.",
    },
    "Saturn": {
        "tied_to": ["being the person who delivers", "maintaining standards when others compromise", "earning through effort rather than positioning", "building something that lasts"],
        "would_rather": "be overlooked and solid than celebrated and shallow.",
        "risk": "Identity so fused with output and endurance that rest becomes associated with failure.",
    },
    "Mars": {
        "tied_to": ["being effective", "being direct", "being the one who acts when others deliberate", "physical and mental competence"],
        "would_rather": "be in motion toward a difficult goal than comfortable in an easy one.",
        "risk": "Identity fused with being in action — stillness experienced as a kind of death.",
    },
    "Mercury": {
        "tied_to": ["being the clearest thinker in the room", "being the one who names what others can't articulate", "precision in communication", "structural coherence"],
        "would_rather": "be misunderstood by many than imprecise with few.",
        "risk": "Identity fused with intellectual correctness — being wrong becomes disproportionately destabilizing.",
    },
    "Jupiter": {
        "tied_to": ["living in alignment with a larger purpose", "expanding what is possible", "being a source of wisdom for others", "being on the right side of history"],
        "would_rather": "fail while aiming at something meaningful than succeed at something small.",
        "risk": "Identity fused with meaning — periods of ordinary life experienced as spiritual crisis.",
    },
    "Moon": {
        "tied_to": ["being deeply known", "being a reliable presence for others", "emotional authenticity", "connection as the primary measure of a life well-lived"],
        "would_rather": "be loved imperfectly than respected distantly.",
        "risk": "Identity fused with being needed — boundaries become structurally difficult.",
    },
    "Venus": {
        "tied_to": ["being in harmonious relationship", "contributing to beauty in any form", "being valued for depth not just function", "love as a core operating principle"],
        "would_rather": "create something beautiful and unrecognized than efficient and empty.",
        "risk": "Identity fused with relational harmony — conflict that is necessary becomes existentially threatening.",
    },
    "Rahu": {
        "tied_to": ["being singular", "being ahead", "reaching beyond what was assigned", "being known for something unprecedented"],
        "would_rather": "be controversial and significant than agreeable and ordinary.",
        "risk": "Identity fused with exceptionalism — ordinary periods experienced as evidence of failure.",
    },
    "Ketu": {
        "tied_to": ["inner knowing over outer validation", "depth over surface", "meaning over recognition", "being at peace with what others cannot understand"],
        "would_rather": "be invisible and whole than visible and hollow.",
        "risk": "Identity fused with non-attachment to the point that genuine desire becomes confused with weakness.",
    },
}

# ─── SECTION 8: RELATIONSHIP PATTERN ───
RELATIONSHIP_PATTERN = {
    "high_closeness_high_confrontation": {
        "attracted_to": ["depth that matches intensity", "people who can hold their ground", "partners who combine warmth with clarity", "those who do not require managing"],
        "repelled_by": ["emotional chaos", "testing behavior disguised as intimacy", "dependency games", "people who need to be convinced to stay"],
        "pattern": "If partner becomes over-demanding → withdrawal. Emotionally volatile → detachment. Manipulative → complete exit.",
    },
    "high_closeness_high_avoidance": {
        "attracted_to": ["depth that does not demand performance", "partners who are secure without requiring constant contact", "emotional intelligence in quiet forms", "those who understand the retreat is not rejection"],
        "repelled_by": ["clingy dynamics", "partners who interpret distance as abandonment", "environments that punish introversion", "pressure to be more available than feels natural"],
        "pattern": "Connection is deep but requires space. The partner who respects the rhythm gets the real version. Those who push get less.",
    },
    "high_closeness_secure": {
        "attracted_to": ["emotional consistency", "intellectual alignment", "partners who are building something", "those who are direct about what they want"],
        "repelled_by": ["ambiguity as strategy", "testing behavior", "relationships that require constant interpretation", "people who are fundamentally unclear about what they want"],
        "pattern": "Bonds deeply and maintains. Does not require games to feel desired. Will not play them either.",
    },
    "low_closeness_high_build": {
        "attracted_to": ["shared ambition", "partners who are equal in capacity", "those building something real", "intellectual and functional compatibility"],
        "repelled_by": ["dependency as connection", "relationships that slow rather than amplify", "partners who require more management than they contribute", "emotional labor without reciprocity"],
        "pattern": "Partnership is experienced as collaboration. The relationship needs to work as a unit. When it does — deep loyalty. When it doesn't — clean exits.",
    },
}

# ─── SECTION 9: BUSINESS MECHANICS ───
BUSINESS_MECHANICS = {
    "Sun_Mars": {
        "best_as": ["Vision holder and decision-maker", "Strategic authority", "Leader of teams that need direction not consensus"],
        "struggles_when": ["co-leadership is ambiguous", "decision rights are unclear", "forced to execute someone else's unclear vision indefinitely"],
        "needs": "Clear authority map with genuine ownership.",
    },
    "Mercury_Saturn": {
        "best_as": ["System architect", "Structural designer", "The person who builds what others sketch", "Operational excellence lead"],
        "struggles_when": ["required to compromise core logic repeatedly", "environment changes direction faster than systems can be built", "standards are not upheld after being established"],
        "needs": "Stability of direction long enough to build something solid.",
    },
    "Jupiter_Sun": {
        "best_as": ["Strategic visionary", "Culture architect", "Long-horizon thinker", "The person who sees around corners"],
        "struggles_when": ["forced into short-termism", "vision is consistently diluted by committee", "asked to produce without being given room to think"],
        "needs": "A mandate to think big and time to think properly.",
    },
    "Mars_Mercury": {
        "best_as": ["Execution lead with analytical depth", "The person who both diagnoses and acts", "High-tempo problem solver"],
        "struggles_when": ["pace is artificially slowed", "bureaucracy blocks obvious solutions", "asked to analyze without being allowed to implement"],
        "needs": "Problems that require both speed and precision — where one without the other produces failure.",
    },
    "Venus_Moon": {
        "best_as": ["Culture builder", "Relational architect", "Leader who creates environments where people do their best work", "The person others bring real problems to"],
        "struggles_when": ["environment rewards performance over genuine contribution", "culture is corrosive and cannot be changed", "values are consistently subordinated to metrics"],
        "needs": "Environments where the quality of relationships is treated as a real output, not a byproduct.",
    },
    "Saturn_Ketu": {
        "best_as": ["Deep specialist", "Long-game architect", "The person who builds things that outlast their involvement", "Strategic advisor who is consulted rather than managed"],
        "struggles_when": ["environment requires constant visibility and performance of busyness", "forced to participate in noise that serves no structural purpose", "asked to justify value in terms that miss the point"],
        "needs": "Environments that trust the work without requiring constant proof of the process.",
    },
}

# ─── SECTION 10: NERVOUS SYSTEM PATTERN ───
NERVOUS_SYSTEM = {
    "high_structure_high_avoidance": {
        "threat_response": "control through structure",
        "chaos_response": "increase order, reduce tolerance for ambiguity",
        "pressure_response": "isolate and regulate before returning",
        "calm_requires": ["autonomy", "environmental predictability", "intellectual engagement that absorbs rather than activates", "quiet with purpose"],
    },
    "high_confrontation_high_fire": {
        "threat_response": "direct confrontation — name the issue immediately",
        "chaos_response": "heightened activation, seeks resolution not calm",
        "pressure_response": "becomes sharper, more direct, less patient",
        "calm_requires": ["outlet for physical or intellectual energy", "resolution of active tensions", "environments where directness is accepted rather than managed"],
    },
    "high_exclusivity_high_water": {
        "threat_response": "monitoring intensifies — reads every signal for confirmation or threat",
        "chaos_response": "seeks relational stability as anchor",
        "pressure_response": "pulls toward connection while becoming harder to reach",
        "calm_requires": ["relational security established in advance", "consistent presence of trusted people", "reduction of ambiguity in key relationships"],
    },
    "high_avoidance_low_confrontation": {
        "threat_response": "quiet withdrawal — internal processing accelerates while external presentation holds",
        "chaos_response": "physical or psychological removal from source",
        "pressure_response": "becomes selectively present — fully engaged in chosen areas, absent from the rest",
        "calm_requires": ["genuine solitude — not social pressure to appear okay", "time to complete internal processing", "return on own terms, not external timeline"],
    },
    "balanced_secure": {
        "threat_response": "assess before acting — threat evaluation runs before activation",
        "chaos_response": "applies structure — identifies what can be controlled, accepts what cannot",
        "pressure_response": "increases precision, maintains emotional baseline",
        "calm_requires": ["clear purpose", "sufficient autonomy", "relationships that hold without requiring management"],
    },
}

# ─── SECTION 11: CORE FEAR ───
CORE_FEAR = {
    "Sun_Saturn": ["Loss of authority over own direction", "Structural integrity being compromised by others' agendas", "Being seen as incompetent after being respected", "Being controlled by someone with less capability"],
    "Moon_anxious": ["Abandonment without explanation", "Being emotionally invisible to those they care for", "Love that was real being withdrawn as punishment", "Intimacy used as a leverage point"],
    "Saturn_avoidant": ["Loss of autonomy", "Being emotionally trapped", "Dependency that cannot be exited cleanly", "Being responsible for someone's emotional survival"],
    "Mercury_Sun": ["Being wrong in a way that damages credibility", "Intellectual inconsistency being exposed", "Losing the thread of one's own reasoning", "Environments that reward performance over actual thinking"],
    "Mars_Rahu": ["Becoming ordinary", "Losing momentum without reason", "Being contained by someone else's fear", "Living within a ceiling that should have been broken"],
    "Venus_Moon": ["Being unloved after being fully known", "Investing deeply in a connection that was not mutual", "Relational rejection after genuine vulnerability", "Environments where warmth is treated as weakness"],
    "Ketu_Saturn": ["Being trapped in a life that has lost its meaning", "Accumulated obligation that cannot be released", "Serving a structure that no longer serves a purpose", "Being reduced to function at the expense of depth"],
    "Jupiter": ["Being small when the mandate was always larger", "Dying with potential unrealized", "Living below the level of one's actual capacity", "Meaning being permanently absent"],
}

# ─── SECTION 12: CORE STRENGTH ───
CORE_STRENGTH = {
    "Sun": {"strength": "Clarity of direction under pressure.", "detail": "When others lose the thread, this person finds it. The capacity to see what matters — and cut to it — does not degrade under stress. It sharpens."},
    "Moon": {"strength": "Relational intelligence that cannot be faked.", "detail": "Reads what is not said. Holds what others can't carry. Creates environments of safety through presence alone. This is rare and it compounds."},
    "Mars": {"strength": "Execution under conditions that stop others.", "detail": "The capacity to move when movement is hard. To act when others are paralyzed. To maintain forward momentum when environment resists. That is irreplaceable."},
    "Mercury": {"strength": "Articulation of what others sense but cannot name.", "detail": "The translation function between complexity and clarity is not common. It is a structural advantage in any environment that requires communication."},
    "Jupiter": {"strength": "Long-horizon orientation in a short-horizon world.", "detail": "Sees consequences and connections others miss. The capacity to hold the larger frame without losing grip on the immediate detail. This becomes more valuable over time."},
    "Venus": {"strength": "The ability to create belonging without performance.", "detail": "Genuine warmth that builds over time. Creates the conditions for others to function at their best. This is a form of infrastructure that is rarely visible and consistently undervalued."},
    "Saturn": {"strength": "Structural integrity under sustained pressure.", "detail": "Holds when others fracture. Delivers when conditions are unfavorable. Maintains standards when the environment no longer enforces them. That is a rare and foundational quality."},
    "Rahu": {"strength": "The capacity to see what comes next.", "detail": "Orientated toward the edge of what is known. Finds the angle before others have framed the question. In environments that reward that — exceptional. In environments that punish it — underutilized."},
    "Ketu": {"strength": "Wisdom that does not require external validation.", "detail": "Knows things that cannot be fully explained. Operates from a level of understanding that is deeper than resume or credential. This is the foundation of real discernment."},
}

# ─── ONE-LINE TRUTH ───
ONE_LINE_TRUTH = {
    "Sun": "Built to lead structure, not negotiate identity. When respected — exceptional. When not — unmovable.",
    "Moon": "Built for depth, not breadth. When safe — a rare kind of loyal. When unsafe — a quiet and complete departure.",
    "Mars": "Built to move. Stagnation is not neutral — it is a slow harm. What others call resting, this person calls losing.",
    "Mercury": "Built to clarify. The sharpest tool in the room — and the most frustrated when others mistake noise for signal.",
    "Jupiter": "Built for the long game. Every environment that tries to make them small pays a price — usually in losing them.",
    "Venus": "Built to connect deeply. The person who makes the room warmer without performing it. Underestimated until absent.",
    "Saturn": "Built to outlast. Slow to begin, difficult to stop. The real output is always measured on a longer timeline than the environment allows.",
    "Rahu": "Built to exceed expectations — including their own. The ceiling is not fixed. It moves when they move.",
    "Ketu": "Built for inner authority. When the world aligns with the inner knowing — masterful. When it doesn't — patient in a way that reads as mysterious.",
}

# ─── VARIATION TABLES (3 phrasings per key) ───

CORE_OS_NOTES_V = {
    "Sun": ["If respect is absent, withdrawal follows quickly — and it is rarely reversed.", "Authority is not a preference. It is the condition under which this person functions at full capacity.", "When direction is unclear or compromised, the response is fast and rarely visible until complete."],
    "Moon": ["When the relational field feels unsafe, performance deteriorates faster than it appears.", "Security is not just comfort — it is a structural requirement for full function.", "The external composure can mask how much the relational environment is being tracked internally."],
    "Mars": ["Inaction is experienced as slow pressure. Without output, irritability rises.", "The need for movement is not impatience — it is the operational requirement.", "When blocked from execution, the energy redirects inward, and not cleanly."],
    "Mercury": ["Detects inconsistency faster than most. Silence does not mean comfort.", "Logical incoherence is a structural violation that demands correction.", "The precision is how this person stays oriented in complex environments."],
    "Jupiter": ["When meaning is absent, disengagement is slow but complete.", "Purpose is the fuel. Without it, capacity stops being directed outward.", "The question 'why does this matter' is the first load-bearing check — not philosophical delay."],
    "Venus": ["Productivity is deeply linked to relational quality. Disconnection affects output before it's named.", "Warmth is not a soft requirement — it is the operating condition.", "Cold environments produce cold function, even when the competence remains."],
    "Saturn": ["Does not tolerate repeated compromise of standards. When crossed enough, the exit is permanent.", "The standards are the architecture of a deliberately built life. They are not negotiable.", "When the environment stops requiring integrity, this person raises their own bar or leaves."],
    "Rahu": ["Ordinary is experienced as erosion, not rest.", "The hunger is the engine. Environments that manage it lose what it builds.", "When external pace falls below internal momentum, friction follows — and it is rarely quiet."],
    "Ketu": ["The detachment is not coldness — it is intelligence built from experience.", "What looks like distance is often discernment. Not everything offered deserves full engagement.", "The inner knowing is older than the environment can account for. Trust in it is calibration."],
}

SHADOW_GROWTH_V = {
    "high_avoidance": ["Naming the withdrawal before disappearing. The gap between impact and intent is larger than it appears.", "Saying 'I need space' before taking it. The other person's experience matters even when contact is not possible.", "Communicating the retreat instead of executing it silently. Silence is not neutral to those who cannot see the internal process."],
    "high_confrontation": ["Softening without surrendering structure. Directness is the asset. Harshness is the liability. They are not the same.", "Calibrating tone to the relationship, not just to the truth. Accuracy delivered badly is still a delivery failure.", "Distinguishing between clarity that serves and edge that damages. The message can land without the sharpness."],
    "high_structure": ["Distinguishing between structure as principle and structure as control. One builds. The other constrains.", "Allowing for process variation without reading it as integrity failure. Not all deviation is dangerous.", "Recognizing when rigidity is managing anxiety rather than protecting against real structural threat."],
    "high_exclusivity": ["Sourcing security from within before seeking it externally. The loop stabilizes only when the internal base strengthens.", "Naming the need directly rather than testing whether it will be met. Testing creates the distance it fears.", "Distinguishing between genuine relational feedback and stress-state interpretation. Not all distance is rejection."],
}

ONE_LINE_V = {
    "Sun": ["Built to lead structure, not negotiate identity. When respected — exceptional. When not — unmovable.", "Functions at full power only when authority is real. Anything less is a managed reduction.", "The ceiling rises with the quality of the environment. The wrong room does not reveal what the right room would."],
    "Moon": ["Built for depth, not breadth. When safe — a rare kind of loyal. When unsafe — a quiet and complete departure.", "The relational intelligence is the core operating advantage. Environments that waste it lose more than they realize.", "Thrives where the quality of connection is understood as infrastructure, not decoration."],
    "Mars": ["Built to move. Stagnation is not neutral — it is a slow harm.", "The drive is structural necessity, not ambition performance. Removing it removes the engine.", "Most effective when obstacles are real and the path to clearing them is clear. Everything else is underutilization."],
    "Mercury": ["Built to clarify. The sharpest tool in the room — and the most frustrated when others mistake noise for signal.", "The precision is a gift and a demand. Environments that cannot use it will lose access to it.", "Functions at full capacity when the problem actually requires thinking."],
    "Jupiter": ["Built for the long game. Every environment that tries to make them small pays a price — usually in losing them.", "The vision is not optional — it is the source. Without it, capacity exists but direction does not.", "Works hardest when the work connects to something larger. The ceiling is the size of the meaning."],
    "Venus": ["Built to connect deeply. The person who makes the room warmer without performing it. Underestimated until absent.", "The relational capacity is the core asset. Treating it as secondary makes the whole system underperform.", "Functions at full capacity in environments where quality of relationship is a real output, not a byproduct."],
    "Saturn": ["Built to outlast. Slow to begin, difficult to stop. The real output is measured on longer timelines than most environments allow.", "The endurance is the advantage — but only in environments with enough horizon to see it.", "Delivers on what others abandon. The condition: standards cannot be compromised during delivery."],
    "Rahu": ["Built to exceed expectations — including their own. The ceiling moves when they move.", "The intensity is the output multiplier. Environments that manage it lose what it would have built.", "Most effective when the goal is genuinely ambitious. Ordinary targets produce ordinary engagement."],
    "Ketu": ["Built for inner authority. When the world aligns with the inner knowing — masterful.", "The wisdom is real and not easily replaced. Environments that use it retain something rare.", "Operates from a depth most environments cannot fully see — and functions best when that depth is trusted."],
}

# ─── SELECTION LOGIC ───

def _get_dominant(forces: dict) -> tuple:
    sorted_f = sorted([(k, v) for k, v in forces.items() if isinstance(v, (int, float))], key=lambda x: x[1], reverse=True)
    return (
        sorted_f[0][0] if len(sorted_f) > 0 else "Sun",
        sorted_f[1][0] if len(sorted_f) > 1 else "Moon",
        sorted_f[2][0] if len(sorted_f) > 2 else "Mars",
        sorted_f,
    )

def _behavioral_flags(behavioral: dict) -> dict:
    return {
        "high_avoidance": behavioral.get("AvoidanceDrive", 0) >= 52,
        "high_confrontation": behavioral.get("ConfrontationDrive", 0) >= 52,
        "high_structure": behavioral.get("StructureNeed", 0) >= 52,
        "high_exclusivity": behavioral.get("ExclusivityNeed", 0) >= 52,
        "raw": behavioral,
    }

def _get_ns_key(flags: dict, signature: dict) -> str:
    fire = signature.get("fire", 0)
    water = signature.get("water", 0)
    if flags["high_structure"] and flags["high_avoidance"]:
        return "high_structure_high_avoidance"
    if flags["high_confrontation"] and fire >= 32:
        return "high_confrontation_high_fire"
    if flags["high_exclusivity"] and water >= 28:
        return "high_exclusivity_high_water"
    if flags["high_avoidance"] and not flags["high_confrontation"]:
        return "high_avoidance_low_confrontation"
    return "balanced_secure"

def _get_biz_key(d1: str, d2: str) -> str:
    combo = f"{d1}_{d2}"
    if combo in BUSINESS_MECHANICS:
        return combo
    combo_rev = f"{d2}_{d1}"
    if combo_rev in BUSINESS_MECHANICS:
        return combo_rev
    # Fallbacks
    if d1 in ("Sun", "Mars") or d2 in ("Sun", "Mars"):
        return "Sun_Mars"
    if d1 in ("Mercury", "Saturn") or d2 in ("Mercury", "Saturn"):
        return "Mercury_Saturn"
    if d1 in ("Jupiter",) or d2 in ("Jupiter",):
        return "Jupiter_Sun"
    return "Mercury_Saturn"

def _get_fear_key(d1: str, d2: str, attachment: str) -> str:
    if attachment == "anxious_leaning":
        return "Moon_anxious"
    combo = f"{d1}_{attachment}"
    if d1 == "Saturn" and "avoidant" in attachment:
        return "Saturn_avoidant"
    if d1 in ("Sun", "Saturn"):
        return "Sun_Saturn"
    if d1 in ("Mercury", "Sun"):
        return "Mercury_Sun"
    if d1 in ("Mars", "Rahu") or d2 in ("Mars", "Rahu"):
        return "Mars_Rahu"
    if d1 in ("Venus", "Moon") or d2 in ("Venus", "Moon"):
        return "Venus_Moon"
    if d1 in ("Ketu", "Saturn"):
        return "Ketu_Saturn"
    if d1 == "Jupiter":
        return "Jupiter"
    return "Sun_Saturn"

def _get_rel_key(pillars: dict, flags: dict) -> str:
    closeness = pillars.get("intimacy_index", 50)
    if closeness >= 60 and flags["high_confrontation"]:
        return "high_closeness_high_confrontation"
    if closeness >= 60 and flags["high_avoidance"]:
        return "high_closeness_high_avoidance"
    if closeness >= 55:
        return "high_closeness_secure"
    return "low_closeness_high_build"

def _get_conflict_key(flags: dict) -> str:
    if flags["high_confrontation"]:
        return "high_confrontation"
    if flags["high_avoidance"]:
        return "high_avoidance"
    if flags["high_structure"]:
        return "high_structure"
    return "balanced"

def _get_shadow_key(flags: dict) -> str:
    if flags["high_avoidance"] and not flags["high_exclusivity"]:
        return "high_avoidance"
    if flags["high_confrontation"]:
        return "high_confrontation"
    if flags["high_structure"]:
        return "high_structure"
    if flags["high_exclusivity"]:
        return "high_exclusivity"
    return "high_confrontation"


# ─── MAIN RENDER FUNCTION ───

def render_personal_reading(forces: dict, pillars: dict, behavioral: dict, attachment: str, signature: dict, name: str, variation: int = 0) -> dict:
    """
    Generate a full 12-section personal reading.
    variation (0-2): picks different phrasings for notes, growth edges, one-line truth.
    """
    d1, d2, d3, sorted_forces = _get_dominant(forces)
    flags = _behavioral_flags(behavioral)
    v = variation % 3  # ensure 0-2

    sections = []

    # ── 1. Core Operating System ──
    os_data = CORE_OS.get(d1, CORE_OS["Sun"])
    os_notes = CORE_OS_NOTES_V.get(d1, CORE_OS_NOTES_V["Sun"])
    sections.append({
        "id": "core_os",
        "title": "Core Operating System",
        "headline": os_data["headline"],
        "thrives": os_data["thrives"],
        "struggles": os_data["struggles"],
        "needs": os_data["needs"],
        "note": os_notes[v],
    })

    # ── 2. Cognitive Style ──
    cog = COGNITIVE_STYLE.get(d1, COGNITIVE_STYLE.get(d2, COGNITIVE_STYLE["Mercury"]))
    sections.append({
        "id": "cognitive",
        "title": "Cognitive Style",
        "style": cog["style"],
        "patterns": cog["patterns"],
        "prefers": cog["prefers"],
        "dislikes": cog["dislikes"],
    })

    # ── 3. Emotional Structure ──
    emo = EMOTIONAL_STRUCTURE.get(attachment, EMOTIONAL_STRUCTURE["secure_leaning"])
    sections.append({
        "id": "emotional",
        "title": "Emotional Structure",
        "headline": emo["headline"],
        "capacity": emo["capacity"],
        "when_hurt": emo["when_hurt"],
        "note": emo["note"],
    })

    # ── 4. Attachment Profile ──
    att = ATTACHMENT_PROFILE.get(attachment, ATTACHMENT_PROFILE["secure_leaning"])
    sections.append({
        "id": "attachment",
        "title": "Attachment Profile",
        "primary": att["primary"],
        "bonds_through": att["bonds_through"],
        "detaches_when": att["detaches_when"],
        "does_not": att["does_not"],
    })

    # ── 5. Conflict Mechanics ──
    conf = CONFLICT_MECHANICS.get(_get_conflict_key(flags), CONFLICT_MECHANICS["balanced"])
    sections.append({
        "id": "conflict",
        "title": "Conflict Mechanics",
        "escalates_when": conf["escalates_when"],
        "default_response": conf["default_response"],
        "shadow": conf["shadow"],
    })

    # ── 6. Shadow Mechanics ──
    shadow_key = _get_shadow_key(flags)
    shadow = SHADOW.get(shadow_key, SHADOW["high_confrontation"])
    shadow_growth_v = SHADOW_GROWTH_V.get(shadow_key, SHADOW_GROWTH_V["high_confrontation"])
    sections.append({
        "id": "shadow",
        "title": "Shadow Mechanics",
        "under_stress": shadow["under_stress"],
        "internal_narrative": shadow["internal_narrative"],
        "growth_edge": shadow_growth_v[v],
    })

    # ── 7. Power & Identity ──
    power = POWER_IDENTITY.get(d1, POWER_IDENTITY["Sun"])
    sections.append({
        "id": "power",
        "title": "Power & Identity",
        "tied_to": power["tied_to"],
        "would_rather": power["would_rather"],
        "risk": power["risk"],
    })

    # ── 8. Relationship Pattern ──
    rel = RELATIONSHIP_PATTERN.get(_get_rel_key(pillars, flags), RELATIONSHIP_PATTERN["high_closeness_secure"])
    sections.append({
        "id": "relationship",
        "title": "Relationship Pattern",
        "attracted_to": rel["attracted_to"],
        "repelled_by": rel["repelled_by"],
        "pattern": rel["pattern"],
    })

    # ── 9. Business Mechanics ──
    biz = BUSINESS_MECHANICS.get(_get_biz_key(d1, d2), BUSINESS_MECHANICS["Mercury_Saturn"])
    sections.append({
        "id": "business",
        "title": "Business & Work Mechanics",
        "best_as": biz["best_as"],
        "struggles_when": biz["struggles_when"],
        "needs": biz["needs"],
    })

    # ── 10. Nervous System Pattern ──
    ns = NERVOUS_SYSTEM.get(_get_ns_key(flags, signature), NERVOUS_SYSTEM["balanced_secure"])
    sections.append({
        "id": "nervous_system",
        "title": "Nervous System Pattern",
        "threat": ns["threat_response"],
        "chaos": ns["chaos_response"],
        "pressure": ns["pressure_response"],
        "calm_requires": ns["calm_requires"],
    })

    # ── 11. Core Fear ──
    fear_key = _get_fear_key(d1, d2, attachment)
    fears = CORE_FEAR.get(fear_key, CORE_FEAR["Sun_Saturn"])
    sections.append({
        "id": "core_fear",
        "title": "Core Fear",
        "fears": fears,
    })

    # ── 12. Core Strength ──
    strength = CORE_STRENGTH.get(d1, CORE_STRENGTH["Sun"])
    sections.append({
        "id": "core_strength",
        "title": "Core Strength",
        "strength": strength["strength"],
        "detail": strength["detail"],
    })

    one_line_options = ONE_LINE_V.get(d1, ONE_LINE_V["Sun"])
    one_line = one_line_options[v]

    # ── ADD V2 INTERPRETATION LAYER ──
    v2_data = {}
    try:
        from interpretation_v2 import generate_interpretation_v2, get_dominant_forces
        
        # Generate v2 interpretation
        v2_interp = generate_interpretation_v2(
            forces,
            behavioral,
            {},  # ratios not directly passed, will compute from behavioral
            'intimacy'
        )
        
        v2_data = {
            "enabled": True,
            "version": "2.0",
            "dominant_planets": get_dominant_forces(forces, 3),
            "dominant_behavioral": v2_interp.get('dominant_behavioral', []),
            "ratio_language": v2_interp.get('ratio_language', {}),
            "warnings": v2_interp.get('warnings', []),
        }
    except Exception as e:
        v2_data = {"enabled": False, "error": str(e)}

    return {
        "name": name,
        "dominant_planet": d1,
        "dominant_label": PLANET_LABELS.get(d1, d1),
        "attachment": attachment,
        "sections": sections,
        "one_line_truth": one_line,
        "interpretation_v2": v2_data,
    }
