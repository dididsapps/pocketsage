#!/usr/bin/env python3
"""Ateliers « Bricolage manuel » : intègre docs/contenu/bricolage.json (français) et bricolage_trad/<lg>.json
dans l'appli, et génère les fiches PDF bricolage/<LG>/BM-xxx.pdf (fournitures + mode d'emploi)."""
import json, re, html, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
C = R / 'docs' / 'contenu'
FR = json.loads((C / 'bricolage.json').read_text())
UI = {k: k for k in ["Bricolage manuel", "Liste des fournitures", "Mode d'emploi", "Astuce :", "environ", "ans"]}
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
langues = {'fr': {'ui': UI, 'fiches': FR}}
for f in sorted((C / 'bricolage_trad').glob('*.json')):
    d = json.loads(f.read_text()); langues[f.stem] = d
    assert [x['id'] for x in d['fiches']] == [x['id'] for x in FR], f.stem
    dest = R / 'data' / 'i18n' / f'{f.stem}.json'
    brut = dest.read_text(); j = json.loads(brut); t = j.setdefault('textes', {})
    for a, b in zip(FR, d['fiches']):
        for k in ('nom', 'desc', 'astuce'): t[norm(a[k])] = b[k]
        for k in ('materiel', 'etapes'):
            assert len(a[k]) == len(b[k]), (f.stem, a['id'], k)
            t.update({norm(x): y for x, y in zip(a[k], b[k])})
    for k, v in d['ui'].items():
        if k not in ('environ', 'ans'): t.setdefault(k, v)
    ind = re.match(r'\{\n( *)', brut)
    dest.write_text(json.dumps(j, ensure_ascii=False, indent=len(ind[1]) if ind else None,
                               separators=None if ind else (',', ':')))
# ateliers dans index.html (après AT-010)
s = (R / 'index.html').read_text()
s = re.sub(r'^,\{"id": "BM-.*\}\n', '', s, flags=re.M)
a = 'beaux effets de texture."}\n'; assert s.count(a) == 1
s = s.replace(a, a + ''.join(',' + json.dumps({**x, 'pdf': f'bricolage/{{LANG}}/{x["id"]}.pdf'}, ensure_ascii=False) + '\n' for x in FR))
(R / 'index.html').write_text(s)
e = html.escape
CSS = '''body{font-family:'DejaVu Sans','Noto Sans CJK SC',sans-serif;color:#222;font-size:11pt;line-height:1.45;margin:0}
h1{color:#A0673C;font-size:17pt;margin:0 0 2px}h2{font-size:13pt;border-bottom:2px solid #A0673C;margin:14px 0 6px;break-after:avoid}
li{margin:3px 0;break-inside:avoid}ul{list-style:none;padding:0}ul li::before{content:"\\2610  "}
.a{background:#FFF3D6;padding:8px 10px;border-radius:8px;break-inside:avoid}'''
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page()
    for lg, d in langues.items():
        u = d['ui']; out = R / 'bricolage' / lg.upper(); out.mkdir(parents=True, exist_ok=True)
        for fr, x in zip(FR, d['fiches']):
            g.set_content(f'<html lang="{lg}" dir="{"rtl" if lg == "ar" else "ltr"}"><meta charset="utf-8"><style>{CSS}</style>'
                f'<h1>{e(x["nom"])}</h1><div>{e(fr["age"])} {e(u["ans"])} · {e(u["environ"])} {fr["dur"]} min<br>{e(x["desc"])}</div>'
                f'<h2>{e(u["Liste des fournitures"])}</h2><ul>' + ''.join(f'<li>{e(m)}</li>' for m in x['materiel']) + '</ul>'
                f'<h2>{e(u["Mode d" + chr(39) + "emploi"])}</h2><ol>' + ''.join(f'<li>{e(m)}</li>' for m in x['etapes']) + '</ol>'
                f'<p class="a"><b>{e(u["Astuce :"])}</b> {e(x["astuce"])}</p>')
            g.pdf(path=str(out / f'{fr["id"]}.pdf'), format='A4', margin={k: '14mm' for k in ('top', 'bottom', 'left', 'right')})
    b.close()
print(len(FR), 'fiches,', len(langues), 'langues')
