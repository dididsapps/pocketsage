"""Contrôle des questions de quiz dans index.html : bonne réponse présente dans les choix, pas de choix en double.
  python3 tools/verif_questions.py   (code de sortie 1 s'il y a un problème)"""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from qparse import items, field, arr, texte_questions
s = texte_questions()
abs_, dbl, vus, dup_id, dup_k = [], [], set(), [], []
for i, l, a, b in items(s):
    if i in vus: dup_id.append(i)
    vus.add(i)
    ks = re.findall(r'[,{](enonce|rep|choix|hint|classe|periode|expl):', re.sub(r'"(?:[^"\\]|\\.)*"', '""', l))
    if len(ks) != len(set(ks)): dup_k.append(i)
    rep, ch = field(l, 'rep'), arr(l, 'choix')
    if rep is None or not ch: continue
    if rep not in ch: abs_.append(i)
    if len(set(ch)) < len(ch): dbl.append(i)
print(f'bonne réponse absente des choix : {len(abs_)} {abs_[:20]}')
print(f'choix en double : {len(dbl)} {dbl[:30]}')
print(f'identifiants en double : {len(dup_id)} {dup_id[:20]}')
print(f'champ en double dans une question : {len(dup_k)} {dup_k[:20]}')
sys.exit(1 if abs_ or dup_id or dup_k else 0)
