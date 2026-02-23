"""
Engine Translation Layer — translates engine output labels to user's language.
Falls back to English for untranslated strings.
"""
import json
import os

_TRANSLATIONS = None

def _load():
    global _TRANSLATIONS
    if _TRANSLATIONS is None:
        path = os.path.join(os.path.dirname(__file__), 'engine_translations.json')
        with open(path, 'r', encoding='utf-8') as f:
            _TRANSLATIONS = json.load(f)
    return _TRANSLATIONS

def t_match_type(name, lang='en'):
    """Translate a match type name."""
    data = _load()
    entry = data.get('match_types', {}).get(name, {})
    return entry.get(lang, entry.get('en', name))

def t_vibe(key, lang='en'):
    """Translate a vibe label."""
    data = _load()
    entry = data.get('vibes', {}).get(key, {})
    return entry.get(lang, entry.get('en', key))

def t_attachment(key, lang='en'):
    """Translate an attachment label."""
    data = _load()
    entry = data.get('attachment', {}).get(key, {})
    return entry.get(lang, entry.get('en', key))

def t_loop(key, lang='en'):
    """Translate a conflict loop name."""
    data = _load()
    entry = data.get('loops', {}).get(key, {})
    return entry.get(lang, entry.get('en', key))

def t_wave(key, lang='en'):
    """Translate a wave state."""
    data = _load()
    entry = data.get('wave', {}).get(key, {})
    return entry.get(lang, entry.get('en', key))
