"""Assemble les adaptations vérifiées (docs/contenu/<lg>_savoirs/tr_*.json) en data/savoirs/<lg>.json, chargé par js/savoirs-langue.js.
  python3 tools/savoirs_assembler.py en"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
lg = sys.argv[1]
out, err = {}, []
for f in sorted((ROOT / 'docs/contenu' / f'{lg}_savoirs').glob('tr_*.json')):
    for i, t in json.loads(f.read_text(encoding='utf-8')).items():
        if t.get('omettre'): continue
        if t.get('rep') not in t.get('choix', []) or len(set(t['choix'])) != len(t['choix']): err.append(i); continue
        out[i] = {k: t[k] for k in ('enonce', 'choix', 'rep', 'hint', 'expl') if t.get(k) not in (None, '')}
# questions propres à cette langue (vérifiées) : docs/contenu/<lg>_savoirs/verif_new_*.json
nouv = []
for f in sorted((ROOT / 'docs/contenu' / f'{lg}_savoirs').glob('verif_new_*.json')):
    for q in json.loads(f.read_text(encoding='utf-8')):
        if q.get('verif') == 'supprimer' or q.get('rep') not in q.get('choix', []): continue
        nouv.append({k: v for k, v in q.items() if k not in ('verif', 'note')})
if nouv: out['_nouvelles'] = nouv
(ROOT / 'data/savoirs').mkdir(parents=True, exist_ok=True)
(ROOT / 'data/savoirs' / f'{lg}.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(out) - (1 if nouv else 0), 'questions traduites,', len(nouv), 'propres à la langue, erreurs', err)
