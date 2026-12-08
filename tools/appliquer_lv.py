"""Applique les résultats d'audit (res_*.json) à un fichier de langue data/langues/<lg>.json.
  python3 tools/appliquer_lv.py data/langues/it.json res1.json [res2.json ...]
Actions : ok | corriger (champs enonce, choix, rep, hint, expl, classe) | supprimer."""
import json, shutil, sys
from pathlib import Path
CH = ('enonce', 'choix', 'rep', 'hint', 'expl', 'classe')
f = Path(sys.argv[1]); d = json.loads(f.read_text(encoding='utf-8'))
shutil.copy(f, f.with_suffix('.avant_audit.json.bak'))
res = {}; res_enonce = {}   # deux questions au même id : l'audit les distingue par "enonce_original"
for r in sys.argv[2:]:
    for e in json.loads(Path(r).read_text(encoding='utf-8')):
        if e.get('enonce_original'): res_enonce[(e['id'], e['enonce_original'])] = e
        else: res[e['id']] = e
n = {'corriger': 0, 'supprimer': 0, 'ok': 0}; out = []; erreurs = []
for q in d:
    e = res_enonce.get((q['id'], q.get('enonce'))) or res.get(q['id'])
    if not e: out.append(q); continue
    a = e.get('action', 'ok'); n[a] = n.get(a, 0) + 1
    if a == 'supprimer': continue
    if a == 'corriger':
        for k in CH:
            if k in e and e[k] not in (None, ''): q[k] = e[k]
    if q.get('choix') and q.get('rep') not in q['choix']: erreurs.append(q['id'])
    if q.get('choix') and len(set(q['choix'])) != len(q['choix']): erreurs.append(q['id'] + ' (choix en double)')
    out.append(q)
f.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(n, 'restant', len(out), 'erreurs', erreurs)
