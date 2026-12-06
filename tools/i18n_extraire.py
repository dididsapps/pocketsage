"""Extrait les textes français affichés par l'interface (index.html + js/*.js, hors données de contenu).
Sortie : data/i18n/fr_ui.json = {"textes": [...], "modeles": [...]}
  - textes  : phrases fixes, telles qu'affichées (une entrée = un nœud de texte)
  - modeles : phrases avec une partie variable, notées {0}, {1}… (ex. « Bravo {0} ! »)
Les traductions vont dans data/i18n/<lg>.json = {"textes": {fr: trad}, "modeles": {fr: trad}} ; js/i18n-ui.js les applique.
  python3 tools/i18n_extraire.py
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = [ROOT / 'index.html'] + sorted(p for p in (ROOT / 'js').glob('*.js') if not p.name.endswith('-data.js'))
FR = re.compile(r"[a-zàâäçéèêëîïôöûùüÿœ]{2}", re.I)
MOTS_FR = re.compile(r"[éèêàâçùûôîœ]|\b(le|la|les|un|une|des|du|de|et|tu|ton|ta|tes|ta|pour|avec|pas|plus|est|sont|ici|ou|mon|ma|mes|ce|cette|ici|vous|votre|nous|en|au|aux|sur|dans|par|qui|que)\b", re.I)
CODE = re.compile(r"[{};=]|=>|\(\)|^\s*[.#]?[a-z-]+\s*:|https?:|\.(js|json|mp3|png|webp|gif|svg|css)\b|^[a-z_]+\(|^[a-z]+[A-Z]\w*$|^\w+-\w+$|\\u|&&|\|\|")
VAR = re.compile(r"\$\{(?:[^{}]|\{[^{}]*\})*\}")


def propre(t):
    t = html.unescape(re.sub(r"<[^>]+>", " ", t))
    return re.sub(r"\s+", " ", t).strip()


def garder(t):
    return (3 <= len(t) <= 300 and FR.search(t) and MOTS_FR.search(t) and not CODE.search(t)
            and not re.fullmatch(r"[\W\d_]+", t))


def segments(src):
    """morceaux de texte visibles : contenus de chaînes JS + texte entre balises."""
    src = re.sub(r"^\s*\{id:[\"'][^\n]*$", "", src, flags=re.M)              # questions et données
    src = re.sub(r"<style[\s\S]*?</style>", "", src)
    out = []
    for m in re.finditer(r"`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|>([^<>{}`]+)<", src):
        s = next(g for g in m.groups() if g is not None)
        # le texte HTML d'une chaîne/template : on découpe aux balises
        for part in re.split(r"<[^>]*>", s):
            out.append(part)
    return out


def main():
    textes, modeles = set(), set()
    for f in SOURCES:
        for s in segments(f.read_text(encoding='utf-8')):
            if VAR.search(s):
                n = [0]
                def rep(_):
                    n[0] += 1; return '{%d}' % (n[0] - 1)
                t = propre(VAR.sub(rep, s))
                fixe = re.sub(r"\{\d+\}", "", t)
                if garder(fixe) and len(fixe.strip()) >= 3 and t.count('{') <= 4:
                    modeles.add(t)
            else:
                t = propre(s.replace('\\n', ' ').replace("\\'", "'").replace('\\"', '"'))
                if garder(t):
                    textes.add(t)
    out = ROOT / 'data' / 'i18n'; out.mkdir(parents=True, exist_ok=True)
    (out / 'fr_ui.json').write_text(json.dumps({'textes': sorted(textes), 'modeles': sorted(modeles)}, ensure_ascii=False, indent=0), encoding='utf-8')
    print(len(textes), 'textes,', len(modeles), 'modèles')


if __name__ == '__main__':
    main()
