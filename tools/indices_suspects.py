"""Repère les questions dont l'indice risque de désigner la réponse (langues vivantes).
  python3 tools/indices_suspects.py data/langues/pt.json [...] -> docs/contenu/indices/suspects_<lg>.json"""
import json, re, sys, os, unicodedata
FORMULES = r"mot (?:à|pour) mot|comme en français|ressemble|même (?:mot|qu'en)|presque pareil|\d+ lettres?|une lettre|au pluriel|le seul|la seule|seul choix|commence par|finit par|se termine|double|court|long|traduit|veut dire|signifie|="
def norm(s): return unicodedata.normalize('NFKD', str(s).lower()).encode('ascii','ignore').decode() if s else ''
for f in sys.argv[1:]:
    lg = os.path.basename(f).split('.')[0]
    d = json.load(open(f, encoding='utf-8')); out = []
    for q in d:
        h = q.get('hint', '') or ''; rep = str(q['rep']); ch = [str(c) for c in q['choix']]
        raisons = []
        if rep and (rep.lower() in h.lower() or (norm(rep) and norm(rep) in norm(h))): raisons.append('contient la réponse')
        mots = [w for w in re.findall(r"\w{4,}", rep.lower()) if not any(w in c.lower() for c in ch if c != rep)]
        if any(w in h.lower() for w in mots): raisons.append('reprend un mot propre à la réponse')
        for c in ch:
            if c != rep and len(c) > 2 and c.lower() in h.lower(): raisons.append('cite un distracteur'); break
        if re.search(FORMULES, h, re.I): raisons.append('formule suspecte')
        autres = [len(c) for c in ch if c != rep]
        if autres and len(rep) > 1.5 * max(autres) and len(rep) - max(autres) > 6: raisons.append('réponse nettement plus longue')
        for sig in '/()':
            if sig in rep and not any(sig in c for c in ch if c != rep): raisons.append(f'seule avec « {sig} »'); break
        if raisons: out.append({'id': q['id'], 'raisons': raisons})
    json.dump(out, open(f'docs/contenu/indices/suspects_{lg}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(lg, len(d), 'suspects', len(out))
