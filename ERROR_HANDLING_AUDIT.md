# PRISM Error Handling Audit Report
**Date:** 2026-03-08  
**Engine Version:** PLANET_FORCE_MATH_VERSION 2.0.0

---

## Executive Summary

| Component | Error Handling Status | Risk Level |
|-----------|----------------------|------------|
| `prism_engine.py` | **NO ERROR HANDLING** | 🔴 HIGH |
| `server.py` (API) | Partial - inconsistent | 🟡 MEDIUM |
| Database operations | Wrapped in try/except | 🟢 LOW |
| External services (AI images) | Wrapped with fallback | 🟢 LOW |

---

## Critical Issues Found

### 1. PRISM Engine (`prism_engine.py`) - NO ERROR HANDLING

**Status:** 🔴 **CRITICAL**

The entire math engine has **zero error handling**. Any exception will crash the calling code.

#### Functions Without Error Handling:

| Function | Line | Risk |
|----------|------|------|
| `compute_chart()` | ~240 | High - Swiss Ephemeris calls |
| `compute_planetary_forces()` | ~344 | High - division, array access |
| `compute_pillars()` | ~500 | Medium - math operations |
| `compute_compatibility()` | ~550 | High - division, correlations |
| `classify_match()` | ~800 | Medium - threshold checks |
| `compute_behavioral_ratios_v1()` | ~159 | Low - safe_ratio helper added |
| `compute_group_coherence()` | ~1000 | Medium - division |

#### Specific Crash Scenarios:

1. **Invalid timezone string** → `pytz.timezone()` raises `UnknownTimeZoneError`
2. **Invalid date format** → `datetime.strptime()` raises `ValueError`
3. **Swiss Ephemeris failure** → `swe.calc_ut()` can return errors
4. **Missing planet in chart** → KeyError on `chart["D1"]["Sun"]`
5. **Division by zero in correlation** → `pearson = cov / (std_a * std_b)` if std=0
6. **Empty member list** → `compute_group_coherence()` with empty list

#### Example Crash Input:
```python
# This will crash the engine
compute_chart("invalid-date", "25:00", "Invalid/Timezone", 999, 999)
```

---

### 2. API Layer (`server.py`) - Inconsistent Error Handling

**Status:** 🟡 **MEDIUM RISK**

#### Good Patterns:
- Global exception handler (line 183-186)
- Rate limiting handler
- Input validation with clear error messages
- Database timeouts handled

#### Bad Patterns:

1. **Bare except clauses** (catch-all):
   ```python
   except Exception:
       pass  # Silently ignores errors
   ```
   - Line 219, 248, 1112, 1384, 1399, etc.

2. **Swallowed errors**:
   ```python
   try:
       profile = compute_full_profile(...)
   except Exception as e:
       logger.error(f"Profile computation failed: {e}")
       # User created but profile incomplete - no error to client!
   ```
   - Line 3550-3577 in invite claim

3. **Missing validation**:
   - Birth date format not validated before passing to engine
   - Timezone not validated (will crash engine)
   - Latitude/longitude bounds not checked everywhere

4. **Inconsistent error responses**:
   - Some return `{"error": "message"}`
   - Some raise `HTTPException`
   - Some return plain text

---

### 3. Invite Claim Flow - Silent Failures

**Status:** 🔴 **HIGH RISK**

In `claim_invite()` (line 3480+):

```python
# If profile computation fails:
except Exception as e:
    logger.error(f"Profile computation during claim failed: {e}")
    # User is still created, invite marked claimed
    # But user has no profile data!
```

**Result:** User sees "Something went wrong" or gets incomplete account.

---

## Recommendations

### Immediate (Before Freeze)

1. **Add input validation wrapper** around `compute_chart()`:
   ```python
   def safe_compute_chart(birth_date, birth_time, timezone_str, lat, lon):
       try:
           # Validate inputs
           validate_date(birth_date)
           validate_time(birth_time)
           validate_timezone(timezone_str)
           validate_coords(lat, lon)
           return compute_chart(...)
       except Exception as e:
           raise ValueError(f"Chart computation failed: {e}")
   ```

2. **Fix bare except clauses** - at minimum log the error:
   ```python
   except Exception as e:
       logger.error(f"Operation failed: {e}", exc_info=True)
       raise  # Re-raise or return proper error
   ```

3. **Add zero-check in correlation**:
   ```python
   if std_a == 0 or std_b == 0:
       pearson = 0.0  # No variation = no correlation
   ```

### Post-Launch

4. **Engine-level error handling** - Wrap all engine functions with try/except
5. **Structured error responses** - Consistent JSON error format
6. **Input sanitization middleware** - Validate all inputs before engine
7. **Circuit breakers** - For external services (AI image gen)

---

## Test Cases That Will Crash

```python
# 1. Invalid timezone
compute_full_profile("1990-06-15", "12:00", "Mars/Phobos", 0, 0)
# → pytz.exceptions.UnknownTimeZoneError

# 2. Invalid date
compute_full_profile("not-a-date", "12:00", "UTC", 0, 0)
# → ValueError: time data 'not-a-date 12:00' does not match format '%Y-%m-%d %H:%M'

# 3. Extreme coordinates
compute_full_profile("1990-06-15", "12:00", "UTC", 999, 999)
# → May crash Swiss Ephemeris or return invalid data

# 4. All identical forces (std=0)
# If all 9 planets have exactly 50.0 force:
# → ZeroDivisionError in pearson correlation
```

---

## Conclusion

**The math engine is a crash hazard.** It assumes perfect inputs and has no defensive coding. The API layer catches some errors but inconsistently, leading to silent failures and poor user experience.

**Recommendation:** Add input validation wrapper before freeze. Full engine error handling can wait for post-launch.
