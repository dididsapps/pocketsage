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
(ROOT / 'data/savoirs').mkdir(parents=True, exist_ok=True)
(ROOT / 'data/savoirs' / f'{lg}.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(out), 'questions', 'erreurs', err)
