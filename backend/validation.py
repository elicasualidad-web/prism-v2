"""
PRISM Engine Input Validation
Validates birth data before calling compute_full_profile.
"""

import re
from datetime import datetime
import pytz


class ValidationError(Exception):
    """Raised when birth data validation fails."""
    pass


def validate_birth_data(birth_date: str, birth_time: str, timezone: str, latitude: float, longitude: float):
    """
    Validate birth data before calling compute_full_profile.
    
    Raises:
        ValidationError: If any validation fails with descriptive message
    """
    errors = []
    
    # Validate birth_date (YYYY-MM-DD)
    if not birth_date:
        errors.append("Birth date is required")
    else:
        try:
            datetime.strptime(birth_date, "%Y-%m-%d")
        except ValueError:
            errors.append(f"Invalid birth date format: {birth_date}. Use YYYY-MM-DD")
    
    # Validate birth_time (HH:MM)
    if not birth_time:
        errors.append("Birth time is required")
    else:
        try:
            datetime.strptime(birth_time, "%H:%M")
        except ValueError:
            errors.append(f"Invalid birth time format: {birth_time}. Use HH:MM")
    
    # Validate timezone
    if not timezone:
        errors.append("Timezone is required")
    else:
        try:
            pytz.timezone(timezone)
        except pytz.UnknownTimeZoneError:
            errors.append(f"Invalid timezone: {timezone}")
    
    # Validate latitude (-90 to 90)
    if latitude is None:
        errors.append("Latitude is required")
    elif not isinstance(latitude, (int, float)):
        errors.append(f"Latitude must be a number: {latitude}")
    elif latitude < -90 or latitude > 90:
        errors.append(f"Latitude must be between -90 and 90: {latitude}")
    
    # Validate longitude (-180 to 180)
    if longitude is None:
        errors.append("Longitude is required")
    elif not isinstance(longitude, (int, float)):
        errors.append(f"Longitude must be a number: {longitude}")
    elif longitude < -180 or longitude > 180:
        errors.append(f"Longitude must be between -180 and 180: {longitude}")
    
    if errors:
        raise ValidationError("; ".join(errors))
    
    return True


def safe_compute_profile(birth_date, birth_time, timezone, latitude, longitude):
    """
    Validate inputs then compute profile.
    
    Returns:
        dict: Profile data on success
        
    Raises:
        ValidationError: If inputs are invalid
        Exception: If computation fails
    """
    from prism_engine import compute_full_profile
    
    # Validate
    validate_birth_data(birth_date, birth_time, timezone, latitude, longitude)
    
    # Compute
    return compute_full_profile(birth_date, birth_time, timezone, latitude, longitude)
