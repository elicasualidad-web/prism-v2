"""
City database for geolocation auto-fill.
Maps city names to coordinates and timezones.
"""

CITIES = [
    # Middle East
    {"city": "Beirut", "country": "Lebanon", "lat": 33.8938, "lng": 35.5018, "tz": "Asia/Beirut"},
    {"city": "Damascus", "country": "Syria", "lat": 33.5138, "lng": 36.2765, "tz": "Asia/Damascus"},
    {"city": "Baghdad", "country": "Iraq", "lat": 33.3152, "lng": 44.3661, "tz": "Asia/Baghdad"},
    {"city": "Al-Kut", "country": "Iraq", "lat": 32.5078, "lng": 45.8189, "tz": "Asia/Baghdad"},
    {"city": "Koy Sanjaq", "country": "Iraq", "lat": 36.0833, "lng": 44.6333, "tz": "Asia/Baghdad"},
    {"city": "Erbil", "country": "Iraq", "lat": 36.1912, "lng": 44.0119, "tz": "Asia/Baghdad"},
    {"city": "Tehran", "country": "Iran", "lat": 35.6892, "lng": 51.3890, "tz": "Asia/Tehran"},
    {"city": "Marand", "country": "Iran", "lat": 38.4333, "lng": 45.7667, "tz": "Asia/Tehran"},
    {"city": "Isfahan", "country": "Iran", "lat": 32.6546, "lng": 51.6680, "tz": "Asia/Tehran"},
    {"city": "Dubai", "country": "UAE", "lat": 25.2048, "lng": 55.2708, "tz": "Asia/Dubai"},
    {"city": "Abu Dhabi", "country": "UAE", "lat": 24.4539, "lng": 54.3773, "tz": "Asia/Dubai"},
    {"city": "Riyadh", "country": "Saudi Arabia", "lat": 24.7136, "lng": 46.6753, "tz": "Asia/Riyadh"},
    {"city": "Jeddah", "country": "Saudi Arabia", "lat": 21.4858, "lng": 39.1925, "tz": "Asia/Riyadh"},
    {"city": "Amman", "country": "Jordan", "lat": 31.9454, "lng": 35.9284, "tz": "Asia/Amman"},
    {"city": "Jerusalem", "country": "Israel", "lat": 31.7683, "lng": 35.2137, "tz": "Asia/Jerusalem"},
    {"city": "Tel Aviv", "country": "Israel", "lat": 32.0853, "lng": 34.7818, "tz": "Asia/Jerusalem"},
    {"city": "Doha", "country": "Qatar", "lat": 25.2854, "lng": 51.5310, "tz": "Asia/Qatar"},
    {"city": "Kuwait City", "country": "Kuwait", "lat": 29.3759, "lng": 47.9774, "tz": "Asia/Kuwait"},
    {"city": "Muscat", "country": "Oman", "lat": 23.5880, "lng": 58.3829, "tz": "Asia/Muscat"},
    # South America
    {"city": "São Paulo", "country": "Brazil", "lat": -23.5505, "lng": -46.6333, "tz": "America/Sao_Paulo"},
    {"city": "Rio de Janeiro", "country": "Brazil", "lat": -22.9068, "lng": -43.1729, "tz": "America/Sao_Paulo"},
    {"city": "Curitiba", "country": "Brazil", "lat": -25.4284, "lng": -49.2733, "tz": "America/Sao_Paulo"},
    {"city": "Brasilia", "country": "Brazil", "lat": -15.7975, "lng": -47.8919, "tz": "America/Sao_Paulo"},
    {"city": "Salvador", "country": "Brazil", "lat": -12.9714, "lng": -38.5124, "tz": "America/Bahia"},
    {"city": "Belo Horizonte", "country": "Brazil", "lat": -19.9167, "lng": -43.9345, "tz": "America/Sao_Paulo"},
    {"city": "Buenos Aires", "country": "Argentina", "lat": -34.6037, "lng": -58.3816, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "La Plata", "country": "Argentina", "lat": -34.9215, "lng": -57.9545, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "Bahía Blanca", "country": "Argentina", "lat": -38.7196, "lng": -62.2724, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "San Carlos de Bariloche", "country": "Argentina", "lat": -41.1335, "lng": -71.3103, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "Comodoro Rivadavia", "country": "Argentina", "lat": -45.8656, "lng": -67.4822, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "Esquel", "country": "Argentina", "lat": -42.9117, "lng": -71.3130, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "Córdoba", "country": "Argentina", "lat": -31.4201, "lng": -64.1888, "tz": "America/Argentina/Cordoba"},
    {"city": "Rosario", "country": "Argentina", "lat": -32.9468, "lng": -60.6393, "tz": "America/Argentina/Buenos_Aires"},
    {"city": "Mendoza", "country": "Argentina", "lat": -32.8895, "lng": -68.8458, "tz": "America/Argentina/Mendoza"},
    {"city": "Santiago", "country": "Chile", "lat": -33.4489, "lng": -70.6693, "tz": "America/Santiago"},
    {"city": "Lima", "country": "Peru", "lat": -12.0464, "lng": -77.0428, "tz": "America/Lima"},
    {"city": "Bogotá", "country": "Colombia", "lat": 4.7110, "lng": -74.0721, "tz": "America/Bogota"},
    {"city": "Medellín", "country": "Colombia", "lat": 6.2442, "lng": -75.5812, "tz": "America/Bogota"},
    {"city": "Caracas", "country": "Venezuela", "lat": 10.4806, "lng": -66.9036, "tz": "America/Caracas"},
    {"city": "San Felipe", "country": "Venezuela", "lat": 10.3400, "lng": -68.7367, "tz": "America/Caracas"},
    {"city": "Montevideo", "country": "Uruguay", "lat": -34.9011, "lng": -56.1645, "tz": "America/Montevideo"},
    {"city": "Quito", "country": "Ecuador", "lat": -0.1807, "lng": -78.4678, "tz": "America/Guayaquil"},
    # North America
    {"city": "New York", "country": "USA", "lat": 40.7128, "lng": -74.0060, "tz": "America/New_York"},
    {"city": "Queens", "country": "USA", "lat": 40.7282, "lng": -73.7949, "tz": "America/New_York"},
    {"city": "Brooklyn", "country": "USA", "lat": 40.6782, "lng": -73.9442, "tz": "America/New_York"},
    {"city": "Manhattan", "country": "USA", "lat": 40.7831, "lng": -73.9712, "tz": "America/New_York"},
    {"city": "Los Angeles", "country": "USA", "lat": 34.0522, "lng": -118.2437, "tz": "America/Los_Angeles"},
    {"city": "Chicago", "country": "USA", "lat": 41.8781, "lng": -87.6298, "tz": "America/Chicago"},
    {"city": "Houston", "country": "USA", "lat": 29.7604, "lng": -95.3698, "tz": "America/Chicago"},
    {"city": "Phoenix", "country": "USA", "lat": 33.4484, "lng": -112.0740, "tz": "America/Phoenix"},
    {"city": "San Francisco", "country": "USA", "lat": 37.7749, "lng": -122.4194, "tz": "America/Los_Angeles"},
    {"city": "Miami", "country": "USA", "lat": 25.7617, "lng": -80.1918, "tz": "America/New_York"},
    {"city": "Atlanta", "country": "USA", "lat": 33.7490, "lng": -84.3880, "tz": "America/New_York"},
    {"city": "Savannah", "country": "USA", "lat": 32.0809, "lng": -81.0912, "tz": "America/New_York"},
    {"city": "Denver", "country": "USA", "lat": 39.7392, "lng": -104.9903, "tz": "America/Denver"},
    {"city": "Seattle", "country": "USA", "lat": 47.6062, "lng": -122.3321, "tz": "America/Los_Angeles"},
    {"city": "Austin", "country": "USA", "lat": 30.2672, "lng": -97.7431, "tz": "America/Chicago"},
    {"city": "Boston", "country": "USA", "lat": 42.3601, "lng": -71.0589, "tz": "America/New_York"},
    {"city": "Washington DC", "country": "USA", "lat": 38.9072, "lng": -77.0369, "tz": "America/New_York"},
    {"city": "Toronto", "country": "Canada", "lat": 43.6532, "lng": -79.3832, "tz": "America/Toronto"},
    {"city": "Vancouver", "country": "Canada", "lat": 49.2827, "lng": -123.1207, "tz": "America/Vancouver"},
    {"city": "Montreal", "country": "Canada", "lat": 45.5017, "lng": -73.5673, "tz": "America/Montreal"},
    {"city": "Mexico City", "country": "Mexico", "lat": 19.4326, "lng": -99.1332, "tz": "America/Mexico_City"},
    # Europe
    {"city": "London", "country": "UK", "lat": 51.5074, "lng": -0.1278, "tz": "Europe/London"},
    {"city": "Paris", "country": "France", "lat": 48.8566, "lng": 2.3522, "tz": "Europe/Paris"},
    {"city": "Berlin", "country": "Germany", "lat": 52.5200, "lng": 13.4050, "tz": "Europe/Berlin"},
    {"city": "Munich", "country": "Germany", "lat": 48.1351, "lng": 11.5820, "tz": "Europe/Berlin"},
    {"city": "Hamburg", "country": "Germany", "lat": 53.5511, "lng": 9.9937, "tz": "Europe/Berlin"},
    {"city": "Madrid", "country": "Spain", "lat": 40.4168, "lng": -3.7038, "tz": "Europe/Madrid"},
    {"city": "Barcelona", "country": "Spain", "lat": 41.3874, "lng": 2.1686, "tz": "Europe/Madrid"},
    {"city": "Rome", "country": "Italy", "lat": 41.9028, "lng": 12.4964, "tz": "Europe/Rome"},
    {"city": "Milan", "country": "Italy", "lat": 45.4642, "lng": 9.1900, "tz": "Europe/Rome"},
    {"city": "Amsterdam", "country": "Netherlands", "lat": 52.3676, "lng": 4.9041, "tz": "Europe/Amsterdam"},
    {"city": "Brussels", "country": "Belgium", "lat": 50.8503, "lng": 4.3517, "tz": "Europe/Brussels"},
    {"city": "Vienna", "country": "Austria", "lat": 48.2082, "lng": 16.3738, "tz": "Europe/Vienna"},
    {"city": "Zurich", "country": "Switzerland", "lat": 47.3769, "lng": 8.5417, "tz": "Europe/Zurich"},
    {"city": "Stockholm", "country": "Sweden", "lat": 59.3293, "lng": 18.0686, "tz": "Europe/Stockholm"},
    {"city": "Badelunda", "country": "Sweden", "lat": 59.6167, "lng": 16.5333, "tz": "Europe/Stockholm"},
    {"city": "Gothenburg", "country": "Sweden", "lat": 57.7089, "lng": 11.9746, "tz": "Europe/Stockholm"},
    {"city": "Malmö", "country": "Sweden", "lat": 55.6050, "lng": 13.0038, "tz": "Europe/Stockholm"},
    {"city": "Oslo", "country": "Norway", "lat": 59.9139, "lng": 10.7522, "tz": "Europe/Oslo"},
    {"city": "Skjetten", "country": "Norway", "lat": 59.9667, "lng": 11.0500, "tz": "Europe/Oslo"},
    {"city": "Copenhagen", "country": "Denmark", "lat": 55.6761, "lng": 12.5683, "tz": "Europe/Copenhagen"},
    {"city": "Helsinki", "country": "Finland", "lat": 60.1699, "lng": 24.9384, "tz": "Europe/Helsinki"},
    {"city": "Dublin", "country": "Ireland", "lat": 53.3498, "lng": -6.2603, "tz": "Europe/Dublin"},
    {"city": "Lisbon", "country": "Portugal", "lat": 38.7223, "lng": -9.1393, "tz": "Europe/Lisbon"},
    {"city": "Athens", "country": "Greece", "lat": 37.9838, "lng": 23.7275, "tz": "Europe/Athens"},
    {"city": "Istanbul", "country": "Turkey", "lat": 41.0082, "lng": 28.9784, "tz": "Europe/Istanbul"},
    {"city": "Ankara", "country": "Turkey", "lat": 39.9334, "lng": 32.8597, "tz": "Europe/Istanbul"},
    {"city": "Prague", "country": "Czech Republic", "lat": 50.0755, "lng": 14.4378, "tz": "Europe/Prague"},
    {"city": "Warsaw", "country": "Poland", "lat": 52.2297, "lng": 21.0122, "tz": "Europe/Warsaw"},
    {"city": "Budapest", "country": "Hungary", "lat": 47.4979, "lng": 19.0402, "tz": "Europe/Budapest"},
    {"city": "Bucharest", "country": "Romania", "lat": 44.4268, "lng": 26.1025, "tz": "Europe/Bucharest"},
    {"city": "Moscow", "country": "Russia", "lat": 55.7558, "lng": 37.6173, "tz": "Europe/Moscow"},
    {"city": "Voronezh", "country": "Russia", "lat": 51.6720, "lng": 39.1843, "tz": "Europe/Moscow"},
    {"city": "Saint Petersburg", "country": "Russia", "lat": 59.9343, "lng": 30.3351, "tz": "Europe/Moscow"},
    # Asia
    {"city": "Mumbai", "country": "India", "lat": 19.0760, "lng": 72.8777, "tz": "Asia/Kolkata"},
    {"city": "Delhi", "country": "India", "lat": 28.7041, "lng": 77.1025, "tz": "Asia/Kolkata"},
    {"city": "Bangalore", "country": "India", "lat": 12.9716, "lng": 77.5946, "tz": "Asia/Kolkata"},
    {"city": "Chennai", "country": "India", "lat": 13.0827, "lng": 80.2707, "tz": "Asia/Kolkata"},
    {"city": "Kolkata", "country": "India", "lat": 22.5726, "lng": 88.3639, "tz": "Asia/Kolkata"},
    {"city": "Hyderabad", "country": "India", "lat": 17.3850, "lng": 78.4867, "tz": "Asia/Kolkata"},
    {"city": "Tokyo", "country": "Japan", "lat": 35.6762, "lng": 139.6503, "tz": "Asia/Tokyo"},
    {"city": "Osaka", "country": "Japan", "lat": 34.6937, "lng": 135.5023, "tz": "Asia/Tokyo"},
    {"city": "Beijing", "country": "China", "lat": 39.9042, "lng": 116.4074, "tz": "Asia/Shanghai"},
    {"city": "Shanghai", "country": "China", "lat": 31.2304, "lng": 121.4737, "tz": "Asia/Shanghai"},
    {"city": "Hong Kong", "country": "China", "lat": 22.3193, "lng": 114.1694, "tz": "Asia/Hong_Kong"},
    {"city": "Singapore", "country": "Singapore", "lat": 1.3521, "lng": 103.8198, "tz": "Asia/Singapore"},
    {"city": "Bangkok", "country": "Thailand", "lat": 13.7563, "lng": 100.5018, "tz": "Asia/Bangkok"},
    {"city": "Seoul", "country": "South Korea", "lat": 37.5665, "lng": 126.9780, "tz": "Asia/Seoul"},
    {"city": "Jakarta", "country": "Indonesia", "lat": -6.2088, "lng": 106.8456, "tz": "Asia/Jakarta"},
    {"city": "Manila", "country": "Philippines", "lat": 14.5995, "lng": 120.9842, "tz": "Asia/Manila"},
    {"city": "Kuala Lumpur", "country": "Malaysia", "lat": 3.1390, "lng": 101.6869, "tz": "Asia/Kuala_Lumpur"},
    {"city": "Taipei", "country": "Taiwan", "lat": 25.0330, "lng": 121.5654, "tz": "Asia/Taipei"},
    # Africa
    {"city": "Cairo", "country": "Egypt", "lat": 30.0444, "lng": 31.2357, "tz": "Africa/Cairo"},
    {"city": "Lagos", "country": "Nigeria", "lat": 6.5244, "lng": 3.3792, "tz": "Africa/Lagos"},
    {"city": "Nairobi", "country": "Kenya", "lat": -1.2921, "lng": 36.8219, "tz": "Africa/Nairobi"},
    {"city": "Cape Town", "country": "South Africa", "lat": -33.9249, "lng": 18.4241, "tz": "Africa/Johannesburg"},
    {"city": "Johannesburg", "country": "South Africa", "lat": -26.2041, "lng": 28.0473, "tz": "Africa/Johannesburg"},
    {"city": "Casablanca", "country": "Morocco", "lat": 33.5731, "lng": -7.5898, "tz": "Africa/Casablanca"},
    {"city": "Tunis", "country": "Tunisia", "lat": 36.8065, "lng": 10.1815, "tz": "Africa/Tunis"},
    {"city": "Algiers", "country": "Algeria", "lat": 36.7538, "lng": 3.0588, "tz": "Africa/Algiers"},
    # Oceania
    {"city": "Sydney", "country": "Australia", "lat": -33.8688, "lng": 151.2093, "tz": "Australia/Sydney"},
    {"city": "Melbourne", "country": "Australia", "lat": -37.8136, "lng": 144.9631, "tz": "Australia/Melbourne"},
    {"city": "Auckland", "country": "New Zealand", "lat": -36.8485, "lng": 174.7633, "tz": "Pacific/Auckland"},
]

def search_cities(query, limit=10):
    """Fuzzy search cities by name. Returns top matches."""
    if not query or len(query) < 2:
        return []
    q = query.lower().strip()
    exact = []
    starts = []
    contains = []
    for c in CITIES:
        name = c["city"].lower()
        full = f"{c['city']}, {c['country']}".lower()
        if name == q or full == q:
            exact.append(c)
        elif name.startswith(q):
            starts.append(c)
        elif q in name or q in full:
            contains.append(c)
    results = exact + starts + contains
    return results[:limit]
