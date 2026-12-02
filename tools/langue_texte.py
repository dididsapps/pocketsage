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


# ── Phrases mixtes : « Que veut dire 'cake' ? » → « Que veut dire » (voix française) + « cake » (voix anglaise) ──
# Convention de rédaction : un mot à prononcer dans une autre langue que la phrase est ENTRE GUILLEMETS
# ('…', « … », "…" ou “…”). Le reste est automatique.
CITE_G = re.compile(r"«\s*([^»]+?)\s*»|“([^”]+)”|\"([^\"]+)\"|(?<![A-Za-zÀ-ÿ])'([^']{1,60})'(?![A-Za-zÀ-ÿ])")
# le mot cité est FRANÇAIS (on demande sa traduction) …
AVANT_FR = re.compile(r"(comment dit-on|comment on dit|comment se dit|traduis(?:-le| en \w+)?\s*:?|traduire|pour dire|le mot|"
                      r"what is|what's|how do you say|how do we say|translate|the english for|"
                      r"cómo se dice|qué es|cómo se llama|traduce)\s*$", re.I)
APRES_FR = re.compile(r"^\s*(en anglais|en espagnol|in english|en español|en inglés)", re.I)
# … ou ÉTRANGER (on demande son sens)
AVANT_ETR = re.compile(r"(que veut dire|que signifie|qu'est-ce que|traduis\s*:|traduction de|le mot anglais|le mot espagnol|"
                       r"what does|qué significa|qué quiere decir)\s*$", re.I)
APRES_ETR = re.compile(r"^\s*(veut dire|signifie|en français|in french|en francés|se traduit)", re.I)


def _lang_cite(q, avant, apres, phrase, etr):
    if AVANT_FR.search(avant) or APRES_FR.search(apres): return 'fr'
    if AVANT_ETR.search(avant) or APRES_ETR.search(apres): return etr
    if not re.search(r"[A-Za-zÀ-ÿ]{2}", q) or '_' in q: return phrase  # chiffres, trous « ___ » : voix de la phrase
    return langue(q, etr)


def segments(t, etr, contexte=()):
    """[(texte, langue)] ; un seul morceau si la phrase n'a pas de mot cité dans une autre langue."""
    phrase = langue(t, etr, contexte)
    out, pos = [], 0
    for m in CITE_G.finditer(t):
        q = next(g for g in m.groups() if g is not None).strip()
        lq = _lang_cite(q, t[:m.start()], t[m.end():], phrase, etr)
        if lq == phrase: continue
        if t[pos:m.start()].strip(): out.append((t[pos:m.start()], phrase))
        out.append((q, lq)); pos = m.end()
    if not out: return [(t, phrase)]
    if t[pos:].strip(" ?.!…:;,") or t[pos:].strip(): out.append((t[pos:], phrase))
    # fusionne les morceaux voisins de même langue, retire les morceaux sans lettres ni chiffres
    seg = []
    for x, l in out:
        if not re.search(r"[\wÀ-ÿ]", x):
            if seg: seg[-1] = (seg[-1][0] + x, seg[-1][1])
            continue
        if seg and seg[-1][1] == l: seg[-1] = (seg[-1][0] + ' ' + x, l)
        else: seg.append((x, l))
    return seg
