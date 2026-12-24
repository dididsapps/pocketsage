#!/usr/bin/env python3
"""Fiches PDF des tours de magie : magie/fiches/<LG>/MG-xxx.pdf, en 11 langues.
Sources : js/magie-data.js, docs/magie/fiches_extra.json, data/i18n/<lg>.json, docs/magie/fiches_trad/<lg>.json."""
import json, re, html, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
T = json.loads(subprocess.run(['node', '-e', 'global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.MAGIE_TOURS))', str(R/'js/magie-data.js')], capture_output=True, text=True, check=True).stdout)
X = json.loads((R/'docs/magie/fiches_extra.json').read_text())
LABELS = ["Fiche de magicien", "Ce que le public voit", "Il te faut", "Je prépare", "Le secret, pas à pas", "Ce que je dis", "Mon entraînement", "Si ça rate", "Défi bonus", "Conseil du magicien", "Avec l'aide d'un adulte", "Difficulté", "Entraînement (minutes)", "Chut ! Ne montre pas cette fiche à ton public.", "Mon spectacle", "Je l'ai présenté à :", "Date :", "Dessine la tête de ton public"]
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
CSS = '''body{font-family:'DejaVu Sans','Noto Sans CJK SC',sans-serif;color:#24213d;font-size:11.5pt;line-height:1.45;margin:0}
header{background:linear-gradient(135deg,#5B3FD9,#8B5CF6);color:#fff;border-radius:16px;padding:12px 16px;display:flex;gap:14px;align-items:center}
header .e{font-size:40pt;line-height:1}h1{font-size:19pt;margin:0}small{font-size:9.5pt;font-weight:bold;opacity:.9}
.meta{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;font-size:10pt;font-weight:bold}.meta span{background:#F1EDFF;border-radius:20px;padding:4px 10px}.meta .ad{background:#FFE3DC}
section{border:2px solid var(--c);border-radius:14px;padding:6px 12px 8px;margin:8px 0;break-inside:avoid}
h2{font-size:12.5pt;margin:2px 0 4px;color:var(--c);break-after:avoid}ul{list-style:none;padding:0;margin:0}ul li{margin:3px 0;break-inside:avoid}ul li::before{content:"\\2610  ";font-size:13pt}
ol{list-style:none;padding:0;margin:0;counter-reset:n}ol li{counter-increment:n;display:flex;gap:9px;margin:5px 0;break-inside:avoid}
ol li::before{content:counter(n);background:#5B3FD9;color:#fff;border-radius:50%;min-width:20px;height:20px;text-align:center;font-size:10pt;font-weight:bold;line-height:20px}
.say{font-size:13pt;font-weight:bold;margin:2px 0}.duo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.duo section{margin:0}
.draw{height:130px;border:2px dashed #b9b2e0;border-radius:12px;margin-top:6px}.hush{text-align:center;font-size:9.5pt;font-weight:bold;color:#5B3FD9;margin-top:6px}
.line{border-bottom:1px solid #999;margin:14px 0 4px}'''
def page(t, lg, ui, tr):
    e = lambda s: html.escape(tr(s))
    L = lambda s: html.escape(ui[s])
    x = X[t['id']]
    li = lambda l: ''.join(f'<li>{e(a)}</li>' for a in l)
    sec = lambda c, ico, titre, corps: f'<section style="--c:{c}"><h2>{ico} {L(titre)}</h2>{corps}</section>'
    return (f'<html lang="{lg}" dir="{"rtl" if lg=="ar" else "ltr"}"><meta charset="utf-8"><style>{CSS}</style>'
        f'<header><div class="e">{t["emoji"]}</div><div><small>🎩 {L("Fiche de magicien")} · PocketSage Academy</small><h1>{e(t["titre"])}</h1></div></header>'
        f'<div class="meta"><span>{L("Difficulté")} : {"⭐"*max(1,min(3,int(t.get("niveau",1))))}</span><span>⏱️ {L("Entraînement (minutes)")} : {int(x["duree"])}</span>'
        + (f'<span class="ad">👨‍👩‍👧 {L("Avec l" + chr(39) + "aide d" + chr(39) + "un adulte")}</span>' if t.get('adulte') else '') + '</div>'
        + sec('#0EA5E9', '👀', 'Ce que le public voit', f'<div>{e(t["effet"])}</div>')
        + '<div class="duo">' + sec('#F59E0B', '🎒', 'Il te faut', f'<ul>{li(t["materiel"])}</ul>') + sec('#10B981', '🧰', 'Je prépare', f'<ul>{li(x["preparer"])}</ul>') + '</div>'
        + sec('#5B3FD9', '🤫', 'Le secret, pas à pas', '<ol>' + ''.join(f'<li><span>{e(a)}</span></li>' for a in t['etapes']) + '</ol>')
        + sec('#EC4899', '💬', 'Ce que je dis', f'<div class="say">{e(t["boniment"])}</div>')
        + sec('#B45309', '💡', 'Conseil du magicien', f'<div>{e(t["astuce"])}</div>')
        + sec('#10B981', '🏋️', 'Mon entraînement', f'<ul>{li(x["entrainement"])}</ul>')
        + '<div class="duo">' + sec('#EF4444', '🛟', 'Si ça rate', ''.join(f'<div>• {e(a)}</div>' for a in x['si_rate'])) + sec('#8B5CF6', '🚀', 'Défi bonus', f'<div>{e(x["defi"])}</div>') + '</div>'
        + sec('#5B3FD9', '🎭', 'Mon spectacle', f'<div>{L("Je l" + chr(39) + "ai présenté à :")}</div><div class="line"></div><div>{L("Date :")}</div><div class="line"></div><div>{L("Dessine la tête de ton public")}</div><div class="draw"></div>')
        + f'<div class="hush">🤫 {L("Chut ! Ne montre pas cette fiche à ton public.")}</div>')
def main():
    manque = []
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page()
        for lg in ['fr', 'en', 'de', 'es', 'it', 'pt', 'nl', 'ru', 'uk', 'ar', 'zh']:
            if lg == 'fr':
                ui, tr = {k: k for k in LABELS}, lambda s: s
            else:
                d = {norm(k): v for k, v in json.loads((R/f'data/i18n/{lg}.json').read_text())['textes'].items()}
                f = json.loads((R/f'docs/magie/fiches_trad/{lg}.json').read_text())
                ui = f['labels']; d.update({norm(k): v for k, v in f['extra'].items()})
                def tr(s, d=d, lg=lg):
                    if norm(s) not in d: manque.append((lg, s))
                    return d.get(norm(s), s)
            out = R/'magie/fiches'/lg.upper(); out.mkdir(parents=True, exist_ok=True)
            for t in T:
                g.set_content(page(t, lg, ui, tr))
                g.pdf(path=str(out/f'{t["id"]}.pdf'), format='A4', print_background=True, margin={k: '11mm' for k in ('top','bottom','left','right')})
        b.close()
    print(len(T), 'tours ; textes non traduits :', len(manque), manque[:8])
if __name__ == '__main__': main()
