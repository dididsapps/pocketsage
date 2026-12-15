"""Mots et phrases allemands des questions de langue (GS → CM1) lus avec la voix ElevenLabs allemande de Sensei.

Sortie : MP3 sur R2 (audio/de/w_<empreinte>.mp3) + data/audio_de.json {"de": {hash_appli: "w_<empreinte>"}}
L'appli (_atxFind) cherche d'abord dans "de" pour un mot allemand ; sinon voix du téléphone.
Clés (secrets GitHub) : ELEVENLABS_API_KEY, R2_ACCESS_KEY, R2_SECRET_KEY.
"""
import hashlib, json, os, sys, time, unicodedata, tempfile
from pathlib import Path

VOIX = "CP1kYQLB8eBoe8TavZvQ"          # même voix que Sensei allemand (dialogues débutants)
CLASSES = ("GS", "CP", "CE1", "CE2", "CM1")
R2_BUCKET = os.environ.get('R2_BUCKET', 'pocketsage-audio')
R2_ENDPOINT = os.environ.get('R2_ENDPOINT', 'https://8ea67fd06083effd6f76efdefb92092f.r2.cloudflarestorage.com')
ROOT = Path(__file__).resolve().parent.parent
MAN = ROOT / 'data' / 'audio_de.json'


def norm(t):  # identique à _atxNorm (index.html)
    t = unicodedata.normalize('NFC', str(t or '')).lower().replace('’', "'").replace('‘', "'")
    return ' '.join(t.split())


def h_appli(t):  # identique à _atxHash (index.html) : FNV-1a 32 bits + djb2-xor 32 bits, en hexadécimal
    a, b = 0x811c9dc5, 5381
    for ch in t:
        c = ord(ch)
        a = ((a ^ c) * 0x01000193) & 0xffffffff
        b = (((b * 33) & 0xffffffff) ^ c) & 0xffffffff
    return format(a, 'x') + format(b, 'x')


def textes():
    d = json.loads((ROOT / 'data/langues/de.json').read_text(encoding='utf-8'))
    s = set()
    for q in d:
        # « Que veut dire … ? » : les choix sont en français, pas de voix allemande
        if q.get('classe') in CLASSES and not str(q.get('enonce', '')).lstrip().startswith('Que veut dire'):
            s.update(x for x in q.get('choix', []) if str(x).strip())
    return sorted(s)


def main():
    seul_compte = '--check' in sys.argv
    man = json.loads(MAN.read_text(encoding='utf-8')) if MAN.exists() else {'de': {}}
    todo = []
    for t in textes():
        k = h_appli(norm(t))
        nom = 'w_' + hashlib.sha1(f'{t}|{VOIX}'.encode()).hexdigest()[:12]
        if man['de'].get(k) != nom:
            todo.append((t, k, nom))
    print(f'{len(textes())} textes, {len(todo)} MP3 à créer, {sum(len(t) for t, _, _ in todo)} caractères')
    if seul_compte or not todo:
        return
    import requests, boto3
    from botocore.config import Config
    s3 = boto3.client('s3', endpoint_url=R2_ENDPOINT, aws_access_key_id=os.environ['R2_ACCESS_KEY'].strip(),
                      aws_secret_access_key=os.environ['R2_SECRET_KEY'].strip(), config=Config(region_name='auto'))
    key = os.environ['ELEVENLABS_API_KEY'].strip()
    tmp = Path(tempfile.mkdtemp()); ok = 0
    for i, (t, k, nom) in enumerate(todo, 1):
        out = tmp / f'{nom}.mp3'; r = None
        for a in range(4):
            r = requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{VOIX}', headers={'xi-api-key': key},
                              json={'text': t, 'model_id': 'eleven_multilingual_v2',
                                    'voice_settings': {'stability': 0.55, 'similarity_boost': 0.8, 'style': 0.2, 'use_speaker_boost': True}},
                              timeout=60)
            if r.status_code == 200: break
            if r.status_code in (429, 500, 502, 503): time.sleep(5 * 2 ** a); continue
            break
        if r is None or r.status_code != 200:
            print(f'  ✗ {t!r} : {r.status_code if r is not None else "?"} {r.text[:160] if r is not None else ""}')
            if r is not None and r.status_code in (401, 402): break   # plus de crédit : on garde ce qui est fait
            continue
        out.write_bytes(r.content)
        s3.upload_file(str(out), R2_BUCKET, f'audio/de/{nom}.mp3', ExtraArgs={'ContentType': 'audio/mpeg', 'CacheControl': 'public, max-age=31536000'})
        man['de'][k] = nom; ok += 1
        if i % 50 == 0:
            print(f'  {i}/{len(todo)}'); MAN.write_text(json.dumps(man, ensure_ascii=False, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    MAN.write_text(json.dumps(man, ensure_ascii=False, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    print(f'✅ {ok} MP3 créés')


if __name__ == '__main__':
    main()
