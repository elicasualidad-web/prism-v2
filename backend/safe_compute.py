#!/usr/bin/env python3
"""
PRISM Safe Compute Wrapper
Input validation and error handling for the math engine.
Add this to server.py or as a separate module.
"""

import re
from datetime import datetime
import pytz
from typing import Tuple, Optional

# Valid timezone check
def validate_timezone(tz_str: str) -> bool:
    """Check if timezone string is valid."""
    if not tz_str or not isinstance(tz_str, str):
        return False
    try:
        pytz.timezone(tz_str)
        return True
    except (pytz.exceptions.UnknownTimeZoneError, AttributeError):
        return False

# Date validation
def validate_date(date_str: str) -> bool:
    """Check if date string is valid YYYY-MM-DD."""
    if not date_str or not isinstance(date_str, str):
        return False
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except (ValueError, TypeError):
        return False

# Time validation  
def validate_time(time_str: str) -> bool:
    """Check if time string is valid HH:MM."""
    if not time_str or not isinstance(time_str, str):
        return False
    try:
        datetime.strptime(time_str, "%H:%M")
        return True
    except (ValueError, TypeError):
        return False

# Coordinate validation
def validate_coordinates(lat: float, lon: float) -> Tuple[bool, Optional[str]]:
    """Check if coordinates are valid."""
    if not isinstance(lat, (int, float)):
        return False, "Latitude must be a number"
    if not isinstance(lon, (int, float)):
        return False, "Longitude must be a number"
    if lat < -90 or lat > 90:
        return False, "Latitude must be between -90 and 90"
    if lon < -180 or lon > 180:
        return False, "Longitude must be between -180 and 180"
    return True, None

# Main validation function
def validate_birth_data(birth_date: str, birth_time: str, timezone_str: str, 
                        latitude: float, longitude: float) -> Tuple[bool, Optional[str]]:
    """
    Validate all birth data inputs before passing to engine.
    
    Returns:
        (is_valid, error_message)
    """
    if not birth_date or not validate_date(birth_date):
        return False, "Birth date must be in YYYY-MM-DD format"
    
    if not birth_time or not validate_time(birth_time):
        return False, "Birth time must be in HH:MM format (24-hour)"
    
    if not timezone_str or not validate_timezone(timezone_str):
        return False, f"Invalid timezone: {timezone_str}"
    
    valid, error = validate_coordinates(latitude, longitude)
    if not valid:
        return False, error
    
    return True, None


# Safe wrapper for compute_full_profile
def safe_compute_full_profile(birth_date: str, birth_time: str, timezone_str: str,
                               latitude: float, longitude: float):
    """
    Safely compute full profile with input validation and error handling.
    
    Raises:
        ValueError: If inputs are invalid or computation fails
    """
    # Validate inputs
    is_valid, error = validate_birth_data(birth_date, birth_time, timezone_str, 
                                          latitude, longitude)
    if not is_valid:
        raise ValueError(error)
    
    # Import here to avoid circular imports
    from prism_engine import compute_full_profile
    
    try:
        return compute_full_profile(birth_date, birth_time, timezone_str, 
                                    latitude, longitude)
    except Exception as e:
        # Log the actual error, raise user-friendly message
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Profile computation failed: {e}", exc_info=True)
        raise ValueError(f"Failed to compute astrological profile: {str(e)}")


# Example usage and tests
if __name__ == "__main__":
    print("=== Testing Input Validation ===\n")
    
    test_cases = [
        ("1990-06-15", "14:30", "America/New_York", 40.7128, -74.0060, True, "Valid NYC"),
        ("invalid", "14:30", "America/New_York", 40.7128, -74.0060, False, "Invalid date"),
        ("1990-06-15", "25:00", "America/New_York", 40.7128, -74.0060, False, "Invalid time"),
        ("1990-06-15", "14:30", "Mars/Phobos", 40.7128, -74.0060, False, "Invalid timezone"),
        ("1990-06-15", "14:30", "America/New_York", 999, -74.0060, False, "Invalid latitude"),
        ("1990-06-15", "14:30", "America/New_York", 40.7128, -999, False, "Invalid longitude"),
    ]
    
    for date, time, tz, lat, lon, should_pass, desc in test_cases:
        is_valid, error = validate_birth_data(date, time, tz, lat, lon)
        status = "✓ PASS" if (is_valid == should_pass) else "✗ FAIL"
        print(f"{status}: {desc}")
        if error:
            print(f"       Error: {error}")
    
    print("\n=== Testing Safe Compute ===\n")
    
    # Test valid case
    try:
        result = safe_compute_full_profile("1990-06-15", "14:30", "America/New_York", 40.7128, -74.0060)
        print(f"✓ Valid case: Sun force = {result['forces']['forces']['Sun']}")
    except Exception as e:
        print(f"✗ Valid case failed: {e}")
    
    # Test invalid case
    try:
        result = safe_compute_full_profile("invalid", "14:30", "America/New_York", 40.7128, -74.0060)
        print(f"✗ Invalid case should have raised error")
    except ValueError as e:
        print(f"✓ Invalid case correctly raised: {e}")
