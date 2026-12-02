"""Rapport : comment seront lus les textes des questions AN-/ES- (voix française, étrangère, ou phrase découpée).
  python3 tools/langue_rapport.py  → langue_rapport.txt"""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from qparse import texte_questions, arr
from langue_texte import segments
out = {'fr': [], 'etr': [], 'mix': []}
vus = set()
for m in re.finditer(r'\{id:["\']([A-Z0-9]+(?:-[A-Za-z0-9]+)+)["\'],[^\n]*', texte_questions()):
    iid, line = m.group(1), m.group(0)
    etr = 'en' if iid.startswith('AN-') else 'es' if re.match(r'ES-(GS|CP|CE|CM|\d|LY)', iid) else None
    if not etr: continue
    ch = arr(line, 'choix') or []
    e = re.search(r'enonce:"((?:[^"\\]|\\.)*)"', line)
    for t, ctx in ([(e.group(1), ())] if e else []) + [(c, ch) for c in ch]:
        if (t, etr) in vus: continue
        vus.add((t, etr))
        s = segments(t, etr, ctx)
        if len(s) > 1: out['mix'].append(f'{etr}\t{iid}\t' + ' | '.join(f'[{l}] {x.strip()}' for x, l in s))
        else: out['fr' if s[0][1] == 'fr' else 'etr'].append(f'{etr}\t{iid}\t{t}')
Path('langue_rapport.txt').write_text('== PHRASES DÉCOUPÉES ==\n' + '\n'.join(out['mix']) + '\n\n== VOIX FRANÇAISE ==\n' + '\n'.join(out['fr'])
                                      + '\n\n== VOIX ÉTRANGÈRE ==\n' + '\n'.join(out['etr']), encoding='utf-8')
print(len(out['mix']), 'découpées,', len(out['fr']), 'français,', len(out['etr']), 'étrangers')
