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
from langue_texte import langue  # noqa: E402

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
            # langue du TEXTE (une question d'espagnol peut avoir des choix en français)
            lang = langue(t, etr, choix if p.startswith('choix_') else ()) if etr else 'fr'
            # à enregistrer : texte avec symboles (lu en mots) OU texte sans aucun enregistrement
            if t and (SYMB.search(t) or empreinte(t) not in deja):
                yield iid, p, t, lang


def etrangere(iid):
    return 'en' if iid.startswith('AN-') else 'es' if re.match(r'ES-(GS|CP|CE|CM|\d|LY)', iid) else None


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
                if langue(t, etr, ch) == 'fr':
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
    for iid, part, txt, lang in questions():
        key = f'm/{iid}_{part}'
        h = empreinte(txt)
        man.setdefault(lang, {})[h] = key
        if etat.get(f'{lang}/{key}') != h:
            todo.append((iid, part, txt, lang, key, h))
    print(f'{sum(len(v) for v in man.values())} textes suivis, {len(todo)} à (ré)enregistrer (max {a.max} par passage)')
    todo = todo[:a.max]
    if a.dry_run:
        for t in todo[:20]:
            print(' ', t[0], t[1], '→', parle(t[2], t[3].upper()))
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
    for i, (iid, part, txt, lang, key, h) in enumerate(todo):
        out = tmp / f'{iid}_{part}.mp3'
        if not tts(parle(txt, lang.upper()), lang, out):
            man[lang].pop(h, None); continue
        if s3:
            s3.upload_file(str(out), R2_BUCKET, f'audio/{lang}/{key}.mp3',
                           ExtraArgs={'ContentType': 'audio/mpeg', 'CacheControl': 'public, max-age=31536000'})
        etat[f'{lang}/{key}'] = h; ok += 1
        if i % 25 == 0:
            print(f'  {i + 1}/{len(todo)}')
    # ne publier dans le manifeste que ce qui est réellement enregistré
    for lang in man:
        man[lang] = {h: k for h, k in man[lang].items() if etat.get(f'{lang}/{k}') == h}
    MAN.write_text(json.dumps(man, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    ETAT.write_text(json.dumps(etat, ensure_ascii=False, indent=0, sort_keys=True), encoding='utf-8')
    print(f'✅ {ok} enregistrés')


if __name__ == '__main__':
    main()
