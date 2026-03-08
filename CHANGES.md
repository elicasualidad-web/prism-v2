# Planetary Force Engine V1 Removal - 2026-03-08

## Changes Made

### 1. Archived V1 Implementation
- Created `backend/archive/prism_engine_v1.py` containing:
  - V1 multiplicative formula (`compute_planetary_forces_v1`)
  - V1-specific tables (`DIGNITY_MULTIPLIERS_V1`, `HOUSE_WEIGHTS_V1`, etc.)
  - Original normalization bounds (`MIN_THEORETICAL_V1`, `MAX_THEORETICAL_V1`)

### 2. Removed from prism_engine.py
- Deleted `compute_planetary_forces_v1()` function (~80 lines)
- Deleted V1-specific tables:
  - `DIGNITY_MULTIPLIERS`
  - `HOUSE_WEIGHTS`  
  - `COMBUSTION_ORBS`
  - `D9_DIGNITY_MULTIPLIERS`
  - `MIN_THEORETICAL` / `MAX_THEORETICAL`
- Deleted dispatcher function `compute_planetary_forces(chart, version="v2")`
- Renamed `compute_planetary_forces_v2()` → `compute_planetary_forces()`

### 3. Version Bump
- `PLANET_FORCE_MATH_VERSION`: `"1.0.0"` → `"2.0.0"`

### 4. Updated References
- `test_determinism.py`: Updated import from `compute_planetary_forces_v2` to `compute_planetary_forces`

## Impact

### No Breaking Changes
- All existing code uses `compute_planetary_forces()` which now points to V2
- `compute_full_profile()` automatically uses the updated engine
- Database schema unchanged (still stores `planet_force_version`)

### Behavioral Changes
- All new computations use V2 additive formula exclusively
- V1 multiplicative formula is no longer available in production code
- To recover V1: reference `backend/archive/prism_engine_v1.py`

## Verification

Tested:
- ✓ Engine loads correctly
- ✓ `PLANET_FORCE_MATH_VERSION` reports "2.0.0"
- ✓ `compute_planetary_forces()` produces deterministic output
- ✓ `compute_full_profile()` works end-to-end

## Next Steps

1. Run `recompute_profiles_v2.py` to update all user profiles to version 2.0.0
2. Monitor for any compatibility shifts in match types
3. Consider removing behavioral forces v1 naming (cosmetic only)
