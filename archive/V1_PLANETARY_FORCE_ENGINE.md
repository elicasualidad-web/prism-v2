# PRISM Planetary Force Engine V1 (Archived)

This is the archived V1 implementation of the planetary force engine.

## Version
PLANET_FORCE_MATH_VERSION = "1.0.0" (original)

## Formula (Multiplicative)

```
strength = (house_weight × dignity_multiplier) + aspects + functional
normalized = 100 × (strength - 0.45) / (2.0 - 0.45)
```

## Components

1. **House Weight** (multiplicative, 0.85-1.25)
   - Kendra: 1.25
   - Trikona: 1.20
   - Upachaya: 1.10
   - Dusthana: 0.85

2. **Dignity Multiplier** (multiplicative, 0.65-1.40)
   - Exalted: 1.40
   - Moolatrikona: 1.30
   - Own: 1.25
   - Friendly: 1.10
   - Neutral: 1.00
   - Enemy: 0.85
   - Debilitated: 0.65

3. **Aspects** (additive, based on aspect strength)

4. **Functional Weight** (additive, based on rulership)

## Known Issues

- House placement could override sign dignity
- Exalted planets in dusthanas could score lower than enemy-sign planets in kendras
- Multiplicative formula compressed differences

## Replacement

V2 uses additive formula with dignity-primary weighting:
- 35% house
- 30% aspect
- 20% dignity
- 10% role
- 5% angular proximity

## Archived

Date: 2026-03-08
Reason: Superseded by V2 additive formula
