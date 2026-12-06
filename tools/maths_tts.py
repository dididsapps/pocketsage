"""PocketSage — réenregistre les questions/réponses qui contiennent des symboles maths
(×, ÷, ≠, ², √…) avec les symboles dits en mots (« 2 fois 3 égale combien ? »).

- Lit les questions dans index.html (enonce + choix), garde celles avec symboles.
- Texte prononcé = tools/parle.py (même règles que _ttsParle dans l'appli).
- Google TTS (mêmes voix que les autres questions), upload R2 : audio/{fr|en|es}/m/{ID}_{partie}.mp3
- Écrit data/audio_maths.json : {langue: {empreinte_du_texte_affiché: "m/ID_partie"}}
  + data/audio_maths_etat.json (ce qui est déjà fait, pour ne refaire que le nouveau/modifié).

Clés : GOOGLE_TTS_API_KEY, R2_ACCESS_KEY, R2_SECRET_KEY (env, .env ou secrets GitHub).
  python3 tools/maths_tts.py [--dry-run] [--no-upload]
"""
import argparse, base64, json, os, re, sys, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from parle import parle, empreinte, REDIRE as SYMB  # noqa: E402
from qparse import texte_questions  # noqa: E402
from langue_texte import langue, segments  # noqa: E402

_env = ROOT / '.env'
if _env.exists():
    for line in _env.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if line and not line.startswith('#') and '=' in line:
            k, v = line.split('=', 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

GOOGLE_KEY = os.environ.get('GOOGLE_TTS_API_KEY', '')
R2_BUCKET = os.environ.get('R2_BUCKET', 'pocketsage-audio')
R2_ENDPOINT = os.environ.get('R2_ENDPOINT', 'https://8ea67fd06083effd6f76efdefb92092f.r2.cloudflarestorage.com')
VOIX = {'fr': ('fr-FR', 'fr-FR-Neural2-D'), 'en': ('en-GB', 'en-GB-Neural2-B'), 'es': ('es-ES', 'es-ES-Neural2-B')}
MAN = ROOT / 'data' / 'audio_maths.json'
ETAT = ROOT / 'data' / 'audio_maths_etat.json'


def js_str(x):
    return json.loads('"' + x.replace('\\\'', "'").replace('"', '\\"') + '"') if '\\' in x else x


def questions():
    src = texte_questions()
    deja = set()
    for f in ('audio_textes.json',):
        p = ROOT / 'data' / f
        if p.exists():
            for v in json.loads(p.read_text()).values(): deja.update(v.keys())
    vus = set()
    for m in re.finditer(r'\{id:["\']([A-Z0-9]+(?:-[A-Za-z0-9]+)+)["\'],[^\n]*', src):
        iid, line = m.group(1), m.group(0)
        if iid in vus:
            continue
        vus.add(iid)
        e = re.search(r'enonce:"((?:[^"\\]|\\.)*)"', line) or re.search(r"enonce:'((?:[^'\\]|\\.)*)'", line)
        c = re.search(r'choix:\[([^\]]*)\]', line)
        parts = []
        if e:
            parts.append(('enonce', js_str(e.group(1))))
        if c:
            from qparse import arr as _arr
            for i, t in enumerate(_arr(line, 'choix') or []):
                parts.append((f'choix_{i}', t))
        x = re.search(r'expl:"((?:[^"\\]|\\.)*)"', line)
        if x:
            parts.append(('expl', js_str(x.group(1))))
        etr = etrangere(iid)
        choix = [t for p, t in parts if p.startswith('choix_')]
        for p, t in parts:
            if not t: continue
            # langue du TEXTE (une question d'espagnol peut avoir des choix en français),
            # et mots cités dans une autre langue lus avec leur propre voix (« Que veut dire 'cake' ? »)
            segs = segments(t, etr, choix if p.startswith('choix_') else ()) if etr else [(t, 'fr')]
            lang = segs[0][1] if len(segs) == 1 else langue(t, etr)
            # à enregistrer : texte avec symboles (lu en mots) OU texte sans aucun enregistrement
            if SYMB.search(t) or empreinte(t) not in deja:
                yield iid, p, t, lang, segs


def etrangere(iid):
    # FLE- : français langue étrangère pour anglophones → consignes en anglais, réponses en français
    return 'en' if iid.startswith(('AN-', 'FLE-')) else 'es' if re.match(r'ES-(GS|CP|CE|CM|\d|LY)', iid) else None


def purge_textes():
    """Anciens MP3 (data/audio_textes.json) des questions AN-/ES- : tout y était lu avec la voix étrangère,
    y compris les textes en français. On retire ceux dont le texte est français : ils sont réenregistrés
    ci-dessous avec la voix française."""
    p = ROOT / 'data' / 'audio_textes.json'
    if not p.exists(): return 0
    d = json.loads(p.read_text())
    from qparse import arr as _arr
    txt = {}
    for m in re.finditer(r'\{id:["\']([A-Z0-9]+(?:-[A-Za-z0-9]+)+)["\'],[^\n]*', texte_questions()):
        iid, line = m.group(1), m.group(0)
        etr = etrangere(iid)
        if not etr: continue
        ch = _arr(line, 'choix') or []
        for t in ch: txt.setdefault(empreinte(t), (t, etr, ch))
        for k in ('enonce', 'expl'):
            e = re.search(k + r':"((?:[^"\\]|\\.)*)"', line)
            if e: txt.setdefault(empreinte(js_str(e.group(1))), (js_str(e.group(1)), etr, ()))
    n = 0
    for f in d:
        for h, k in list(d[f].items()):
            if re.match(r'(AN|ES)-', k) and h in txt:
                t, etr, ch = txt[h]
                if langue(t, etr, ch) == 'fr' or len(segments(t, etr, ch)) > 1:
                    del d[f][h]; n += 1
    p.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    return n


def tts(text, lang, out):
    import requests
    lc, name = VOIX[lang]
    payload = {'input': {'text': text}, 'voice': {'languageCode': lc, 'name': name},
               'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': 0.85}}
    for k in range(5):
        try:
            r = requests.post(f'https://texttospeech.googleapis.com/v1/text:synthesize?key={GOOGLE_KEY}', json=payload, timeout=60)
        except requests.RequestException:
            time.sleep(5 * 2 ** k); continue
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(5 * 2 ** k); continue
        break
    else:
        return False
    if r.status_code == 200 and r.json().get('audioContent'):
        out.write_bytes(base64.b64decode(r.json()['audioContent'])); return True
    print('  ✗', r.status_code, r.text[:120]); return False


MIX = '~mix1'


def tts_segments(segs, out, tmp):
    """Un MP3 par morceau (chacun avec la voix de sa langue), puis assemblés en un seul fichier."""
    if len(segs) == 1:
        t, l = segs[0]
        return tts(parle(t, l.upper()), l, out)
    import subprocess
    parts = []
    for j, (t, l) in enumerate(segs):
        pj = tmp / f'_seg{j}.mp3'
        if not tts(parle(t.strip(), l.upper()), l, pj): return False
        parts.append(pj)
    inputs = sum((['-i', str(x)] for x in parts), [])
    flt = ''.join(f'[{j}:a]' for j in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[a]'
    r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', flt, '-map', '[a]',
                        '-ar', '24000', '-ac', '1', '-b:a', '48k', str(out)])
    return r.returncode == 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--no-upload', action='store_true')
    ap.add_argument('--max', type=int, default=6000)
    a = ap.parse_args()
    etat = json.loads(ETAT.read_text()) if ETAT.exists() else {}
    if not a.dry_run:
        print(purge_textes(), 'anciens MP3 de textes français lus avec une voix étrangère, retirés')
    todo, man = [], {}
    for iid, part, txt, lang, segs in questions():
        key = f'm/{iid}_{part}'
        h = empreinte(txt)
        sig = h + (MIX if len(segs) > 1 else '')  # les phrases mixtes ont une signature à part → réenregistrées
        man.setdefault(lang, {})[h] = key
        if etat.get(f'{lang}/{key}') != sig:
            todo.append((iid, part, txt, lang, key, sig, segs))
    print(f'{sum(len(v) for v in man.values())} textes suivis, {len(todo)} à (ré)enregistrer (max {a.max} par passage)')
    todo = todo[:a.max]
    if a.dry_run:
        for t in todo[:20]:
            print(' ', t[0], t[1], '→', t[6])
        return
    if todo and not GOOGLE_KEY:
        sys.exit('❌ GOOGLE_TTS_API_KEY manquante')
    s3 = None
    if todo and not a.no_upload:
        import boto3
        from botocore.config import Config
        s3 = boto3.client('s3', endpoint_url=R2_ENDPOINT, aws_access_key_id=os.environ.get('R2_ACCESS_KEY', ''),
                          aws_secret_access_key=os.environ.get('R2_SECRET_KEY', ''),
                          config=Config(region_name='auto', retries={'max_attempts': 3, 'mode': 'adaptive'}))
    tmp = Path(tempfile.mkdtemp())
    ok = 0
    for i, (iid, part, txt, lang, key, h, segs) in enumerate(todo):
        out = tmp / f'{iid}_{part}.mp3'
        if not tts_segments(segs, out, tmp):
            man[lang].pop(h.split('~')[0], None); continue
        if s3:
            s3.upload_file(str(out), R2_BUCKET, f'audio/{lang}/{key}.mp3',
                           ExtraArgs={'ContentType': 'audio/mpeg', 'CacheControl': 'public, max-age=31536000'})
        etat[f'{lang}/{key}'] = h; ok += 1
        if i % 25 == 0:
            print(f'  {i + 1}/{len(todo)}')
    # ne publier dans le manifeste que ce qui est réellement enregistré
    for lang in man:
        man[lang] = {h: k for h, k in man[lang].items() if etat.get(f'{lang}/{k}', '').split('~')[0] == h}
    MAN.write_text(json.dumps(man, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    ETAT.write_text(json.dumps(etat, ensure_ascii=False, indent=0, sort_keys=True), encoding='utf-8')
    print(f'✅ {ok} enregistrés')
    print(construire_qmap(man), 'textes ambigus rattachés à leur question (data/audio_qmap.json)')


def construire_qmap(man_maths):
    """Un même texte peut avoir deux voix (« la radio » en histoire = voix française, en espagnol = voix espagnole).
    data/audio_qmap.json : {"ID|empreinte": "chemin du MP3"} pour ces textes-là : l'appli joue alors
    l'enregistrement de LA question affichée, sans deviner la langue."""
    from qparse import arr as _arr
    cand = {}  # empreinte -> {voix: chemin}
    old = json.loads((ROOT / 'data' / 'audio_textes.json').read_text())
    for f, d in old.items():
        for h, k in d.items():
            m = re.match(r'([A-Z]+-[A-Za-z0-9]+-\w+?)_(enonce|choix_\d|expl)$', k)
            v = (etrangere(m.group(1)) if m else None) or f  # anciens MP3 AN-/ES- : voix de la question
            cand.setdefault(h, {}).setdefault(v, f'{f}/{k}')
    for f, d in man_maths.items():
        for h, k in d.items():
            cand.setdefault(h, {})[f] = f'{f}/{k}'
    q = {}
    for m in re.finditer(r'\{id:["\']([A-Z0-9]+(?:-[A-Za-z0-9]+)+)["\'],[^\n]*', texte_questions()):
        iid, line = m.group(1), m.group(0)
        etr = etrangere(iid)
        ch = _arr(line, 'choix') or []
        e = re.search(r'enonce:"((?:[^"\\]|\\.)*)"', line)
        for t, ctx in ([(js_str(e.group(1)), ())] if e else []) + [(c, ch) for c in ch]:
            h = empreinte(t)
            c = cand.get(h, {})
            if len(c) < 2: continue
            segs = segments(t, etr, ctx) if etr else [(t, 'fr')]
            l = segs[0][1] if len(segs) == 1 else langue(t, etr)
            if l in c: q[f'{iid}|{h}'] = c[l]
    (ROOT / 'data' / 'audio_qmap.json').write_text(json.dumps(q, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    return len(q)


if __name__ == '__main__':
    main()
