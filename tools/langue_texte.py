"""Français ou langue étrangère ? Choix de la voix TTS pour les textes des questions d'anglais (AN-) et d'espagnol (ES-).

Les premiers enregistrements lisaient TOUS les textes d'une question AN-/ES- avec la voix étrangère,
même les choix et énoncés en français (« la télévision » lue avec la voix espagnole).

Détection : lingua (pip install lingua-language-detector), limitée au français et à la langue de la question.
Les mots étrangers cités entre apostrophes ou guillemets sont retirés avant la détection
(« Comment dit-on 'chat' en anglais ? » est une phrase française).
Un texte court ambigu (« la radio ») prend la langue de l'ensemble des choix de sa question.
"""
import os, re
from functools import lru_cache

CITE = re.compile(r"«[^»]*»|“[^”]*”|\"[^\"]*\"|(?<![A-Za-zÀ-ÿ])'[^']{1,60}'(?![A-Za-zÀ-ÿ])")
LETTRE = re.compile(r"[A-Za-zÀ-ÿñ]")


@lru_cache(None)
def _det():
    from lingua import Language, LanguageDetectorBuilder
    L = {'fr': Language.FRENCH, 'en': Language.ENGLISH, 'es': Language.SPANISH}
    return L, LanguageDetectorBuilder.from_languages(*L.values()).build()


def _conf(t, etr):
    """confiance (français, langue étrangère), ou None si rien à analyser."""
    t = CITE.sub(' ', t or '').strip()
    if len(LETTRE.findall(t)) < 2:
        return None
    try:
        L, d = _det()
    except ImportError:
        if os.environ.get('GITHUB_ACTIONS'): raise
        return None  # en local sans lingua : on garde la voix de la question
    fr = d.compute_language_confidence(t, L['fr'])
    ex = d.compute_language_confidence(t, L[etr])
    return fr, ex


def langue(t, etr, contexte=()):
    """'fr' ou etr ('en' / 'es'). contexte : les autres choix de la même question."""
    c = _conf(t, etr)
    if c is None:
        return etr
    fr, ex = c
    if abs(fr - ex) < 0.3 and contexte:
        g = _conf(' ; '.join(contexte), etr)
        if g:
            fr, ex = fr + g[0], ex + g[1]
    return 'fr' if fr > ex else etr
